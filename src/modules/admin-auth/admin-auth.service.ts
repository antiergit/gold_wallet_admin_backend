import { forwardRef, Inject, Injectable } from '@nestjs/common';
import Admin from 'src/common/databases/mysql/entities/admin.entity';
import * as argon from 'argon2';
import {
  ADMIN_REPOSITORY,
  ADMIN_ACTIVITY_LOGS_REPOSITORY,
  MESSAGES,
  TIME,
  ADMIN_PERMISSIONS_REPOSITORY,
  EM,
} from 'src/constants';
import {
  AdminAuthLoginDto,
  ChangeForgotPasswordDto,
  ForgotPasswordDto,
  ICreateAdmin,
  VerifyOtpDto,
} from './admin-auth.dto';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import { TokensService } from 'src/common/tokens/token.service';
import { throwError } from 'src/helpers/responseHandler';
import smtpService from 'src/helpers/smtp.service';
import * as UtiliesService from '../../helpers/utilies.service';
import { S3Service } from 'src/common/s3/s3.service';
import AdminPermissions from 'src/common/databases/mysql/entities/admin_permissions.entity';
import * as commonDtos from '../../common/common.dto';
import Roles from 'src/common/databases/mysql/entities/roles.entity';
import { Request } from 'express';

export interface IAdminActivityLog {
  id: number;
  admin_id: number;
  module: string;
  action?: string;
  message?: string;
  reference_id?: string;
  login_ip?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface ILoginResponse {
  role: string;
  google2fa_status: number;
  token: string;
  adminDetail: Admin;
}

@Injectable()
export class AdminAuthService {
  constructor(
    @Inject(ADMIN_REPOSITORY) private readonly admins: typeof Admin,
    private s3Service: S3Service,
    @Inject(ADMIN_ACTIVITY_LOGS_REPOSITORY)
    private readonly adminActivityLogsRepository: typeof AdminActivityLog,
    @Inject(forwardRef(() => TokensService))
    private readonly tokenService: TokensService,
    @Inject(ADMIN_PERMISSIONS_REPOSITORY)
    private readonly adminPermissions: typeof AdminPermissions,
  ) { }

  async adminLogin(
    data: AdminAuthLoginDto,
    req: Request,
  ): Promise<ILoginResponse> {
    const { email, password } = data;
    const checkIfEmailExists = await this.findAdmin({ email });
    console.log("checkIfEmailExists", checkIfEmailExists);
    // const loginIp =
    //   (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    //   req.socket.remoteAddress ||
    //   null;
    if (!checkIfEmailExists) {
      // await this.logAdminActivity(
      //   0,
      //   'auth',
      //   'login',
      //   `Invalid login attempt by <b>${email}</b>.`,
      //   String(0),
      //   loginIp,
      // );
      throwError(MESSAGES.ERROR.INVALID_CREDENTIALS_PROVIDED);
    }
    // const adminId = checkIfEmailExists.id;
    const isPasswordValid = await argon.verify(
      checkIfEmailExists.password as string,
      password,
    );
    console.log("isPasswordValid", isPasswordValid);

    if (!isPasswordValid) {
      // await this.logAdminActivity(
      //   adminId,
      //   'auth',
      //   'login',
      //   `Invalid password attempt by <b>${email}</b>.`,
      //   String(adminId),
      //   loginIp,
      // );
      throwError(MESSAGES.ERROR.INVALID_CREDENTIALS_PROVIDED);
    }

    const tokens = await this.getJwtTokens(
      { userId: checkIfEmailExists.id },
      true,
    );

    await this.updateAdmin(
      { email },
      {
        last_login_time: new Date()
          .toISOString()
          .slice(0, 19)
          .replace('T', ' '),
      },
    );

    let adminDetail: any = await this.admins.findOne({
      attributes: ['id', 'email', 'role', 'name'],
      where: {
        id: checkIfEmailExists.id,
      },
      include: [
        {
          model: AdminPermissions,
          attributes: ['module', 'access'],
          required: false,
        },
        {
          model: Roles,
          attributes: ['name', 'role', 'permission_ids'],
          required: false,
        },
      ],
      // raw: true,
      // nest: true,
    });

    // await this.logAdminActivity(
    //   adminId,
    //   'auth',
    //   'login',
    //   `<b>${email}</b> successfully logged in.`,
    //   String(adminId),
    //   loginIp,
    // );

    return {
      role: checkIfEmailExists.role,
      google2fa_status: checkIfEmailExists.google2fa_status,
      token: tokens.accessToken,
      adminDetail,
    };
  }

  async getAdmin(id: number): Promise<any> {
    try {
      return await this.admins.findOne({
        attributes: ['id', 'email', 'role', 'name'],
        where: { id },
        include: [
          {
            model: AdminPermissions,
            attributes: ['module', 'access'],
            where: {
              status: 1,
            },
            required: false,
          },
        ],
      });
    } catch (error) {
      throw error;
    }
  }

  private async logAdminActivity(
    adminId: number,
    module: string,
    action: string,
    message: string,
    referenceId: string,
    loginIp: string | null = null,
  ): Promise<void> {
    await this.adminActivityLogsRepository.create({
      admin_id: adminId,
      module,
      action,
      message,
      reference_id: referenceId,
      login_ip: loginIp,
    });
  }

  async forgotPassword(data: ForgotPasswordDto): Promise<void> {
    const { email } = data;
    const isAdminExists = await this.findAdmin({ email });
    if (!isAdminExists) throwError(MESSAGES.ERROR.EMAIL_NOT_EXISTS);
    const otp = await UtiliesService.generateOtp();
    await smtpService.sendForgotPasswordMail(email, otp.toString());
    await this.updateAdmin(
      { email },
      { otp: otp, otp_expiry: Date.now().toString() },
    );
  }

  async verifyOtp(data: VerifyOtpDto): Promise<object> {
    const { email, otp } = data;
    const checkOtp = await this.findAdmin({ email });
    if (checkOtp.otp !== otp) throwError(MESSAGES.ERROR.OTP_NOT_MATCHED);
    const expiryTime = Number(checkOtp.otp_expiry) + TIME.OTP.OTP_EXPIRES;
    if (Date.now() > expiryTime) {
      throwError(MESSAGES.ERROR.OTP_EXPIRED);
    }
    const token = await UtiliesService.encryptCipher({ email });
    return { token: token };
  }

  async changeForgotPassword(
    data: ChangeForgotPasswordDto,
    req: Request,
  ): Promise<void> {
    const { token, email, newPassword, confirmPassword } = data;
    const decryptedToken = await UtiliesService.decryptCipher(token);
    const loginIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      null;
    if (decryptedToken.email !== email) {
      throwError(MESSAGES.ERROR.TOKEN_NOT_MATCHED);
    }
    const admin = await this.findAdmin({ email });
    if (newPassword !== confirmPassword)
      throwError(MESSAGES.ERROR.PASSWORD_NOT_MATCHED);

    await this.updateAdmin(
      { email: email },
      { password: await argon.hash(newPassword), created_at: new Date() },
    );

    await this.logAdminActivity(
      admin.id,
      'security',
      'reset_password',
      `<b>${admin.email}</b> reset their password.`,
      String(admin.id),
      loginIp,
    );
  }

  async findAdmin(match: object): Promise<Admin> {
    const admin = await this.admins.findOne({
      where: { ...match },
      raw: true
    });
    return admin;
  }

  async updateAdmin(match: object, data: object): Promise<void> {
    await this.admins.update({ ...data }, { where: { ...match } });
  }

  async getJwtTokens(
    data: any,
    isAccessNeeded: boolean,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    resetPassToken: string;
  }> {
    const tokens = await this.tokenService.getTokens(data);
    if (isAccessNeeded)
      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        resetPassToken: tokens.resetPassToken,
      };
    return tokens;
  }

  async uploadFiles(data: any): Promise<any> {
    const { files } = data;

    const images = Object.create({});
    const front = await this.s3Service.uploadFileToS3Bucket(
      files.image[0],
      'banner',
    );
    images.image = front.Location;
    return front.Location;
  }

  async onlyFileUpload(data: any): Promise<any> {
    const { files } = data;
    const newDate = new Date();
    const timestamp = newDate.getTime();
    const images = Object.create({});

    const front = await this.s3Service.onlyFileToS3Bucket(
      files.image[0],
      timestamp,
      'banners',
    );
    return (images.front = front.Location);
  }

  async createAdmin(data: ICreateAdmin, req: Request): Promise<void> {
    try {
      const { email, roleId, permissions, name } = data;
      const hash = await argon.hash(EM.DEFAULT_ADMIN_PASSWORD);
      // const password = await UtiliesService.generateStrongPassword(16);
      // const hash = await argon.hash(password);
      const isSubAdmin = await this.findAdmin({ email });
      if (isSubAdmin) throwError(MESSAGES.ERROR.EMAIL_ALREADY_EXISTS);
      // const loginIp =
      //   (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      //   req.socket.remoteAddress ||
      //   null;
      const admin = await this.admins.create({
        email,
        password: hash,
        role_id: roleId,
        role: 'sub_admin',
        name: name,
      });
      for (const permission of permissions) {
        permission.permission_id = permission.permissionId;
        delete permission.permissionId;
        permission.admin_id = admin.id;
      }

      await this.adminPermissions.bulkCreate(permissions);

      // const subAdmin = admin;
      // await this.logAdminActivity(
      //   subAdmin.id,
      //   'sub_admin',
      //   'added_admin_user',
      //   `<b>${subAdmin.email}</b> has been deleted.`,
      //   String(subAdmin.role_id),
      //   loginIp,
      // );
    } catch (error) {
      throw error;
    }
  }

  async getAdmins(params: commonDtos.ParamsRequestDtoForGet): Promise<any> {
    try {
      const { page, limit } = params;
      const { rows: admins, count } = await this.admins.findAndCountAll({
        limit: +limit,
        offset: (+page - 1) * +limit,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: Roles,
            as: 'roles',
            required: true,
          },
          {
            model: AdminPermissions,
            as: 'permissions',
            required: true,
          },
        ],
      });

      return { list: admins, count };
    } catch (error) {
      throw error;
    }
  }
}
