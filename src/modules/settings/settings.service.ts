import { Inject } from '@nestjs/common';
import { ChangePasswordDto, PageEditDto, Update2faDto, UpdateMaintenanceModeDto, Verify2faDto } from './settings.dto';
import * as CM from 'src/constants';
import { throwError } from 'src/helpers/responseHandler';
import Page from 'src/common/databases/mysql/entities/page.entity';
import Admin from 'src/common/databases/mysql/entities/admin.entity';
import * as argon from 'argon2';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { EM } from 'src/constants';
import Settings from 'src/common/databases/mysql/entities/settings.entity';
export class SettingsService {
  constructor(
    @Inject(CM.SETTINGS_REPOSITORY)
    private readonly page: typeof Page,
    @Inject(CM.ADMIN_REPOSITORY) private readonly adminRepository: typeof Admin,
    @Inject(CM.ADMIN_ACTIVITY_LOGS_REPOSITORY)
    private readonly adminActivityLogsRepository: typeof AdminActivityLog,
  ) {}

  async pageList(): Promise<{ list: Page[]; totalCount: number }> {
    const { rows, count } = await this.page.findAndCountAll({
      order: [['created_at', 'DESC']],
    });

    return { list: rows, totalCount: count };
  }

  async pageDetail(pageId: number): Promise<Page> {
    const pageDetail = await this.page.findOne({
      where: { id: pageId },
    });

    if (!pageDetail) {
      throw new Error(`Page with ID ${pageId} not found`);
    }

    return pageDetail;
  }

  async editPages(pageId: number, payload: PageEditDto): Promise<void> {
    const pages = await this.page.findByPk(pageId);

    if (!pages) {
      throwError('Page not found');
    }

    await pages.update(payload);
  }
  async changePassword(
    data: ChangePasswordDto,
    adminId: number,
  ): Promise<void> {
    const { newPassword, confirmPassword, oldPassword } = data;

    const admin = await this.findAdmin({ id: adminId });

    if (!admin) {
      throwError(CM.MESSAGES.ERROR.ADMIN_NOT_FOUND);
    }
    const { email } = admin;

    if (oldPassword == confirmPassword) {
      throwError(CM.MESSAGES.ERROR.OLD_NEW_PASSWORD_CHECK);
    }

    if (newPassword !== confirmPassword) {
      throwError(CM.MESSAGES.ERROR.PASSWORD_NOT_MATCHED);
    }

    const isOldPasswordValid = await argon.verify(
      admin.password as string,
      oldPassword,
    );
    if (!isOldPasswordValid) {
      await this.logAdminActivity(
        admin.id,
        'settings',
        'change_password',
        `Invalid password attempt by <b>${admin.email}</b>.`,
        String(admin.id),
      );
      throwError(CM.MESSAGES.ERROR.INVALID_CREDENTIALS_PROVIDED);
    }

    const hashedPassword = await argon.hash(newPassword);
    await this.updateAdmin(
      { email },
      { password: hashedPassword, created_at: new Date() },
    );

    await this.logAdminActivity(
      admin.id,
      'settings',
      'update_pages',
      `<b>${admin.email}</b> successfully reset their password.`,
      String(admin.id),
      admin.last_login_time,
    );
  }

  async findAdmin(match: object): Promise<Admin> {
    const admin = await this.adminRepository.findOne({
      where: { ...match },
    });
    return admin;
  }

  async updateAdmin(match: object, data: object): Promise<void> {
    await this.adminRepository.update({ ...data }, { where: { ...match } });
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

  async googleAuthentication(adminId: number): Promise<{
    google2fa_status: number;
    google_secret_key: string;
    qr_code: string;
  }> {
    const adminData = await Admin.findOne({
      where: { id: adminId },
      raw: true,
    });

    if (!adminData) {
      throwError(CM.MESSAGES.ERROR.ADMIN_NOT_FOUND);
    }

    const label = EM.SERVICE_NAME;
    let secretKey = adminData.google2fa_secret;

    if (adminData.google2fa_status !== 1) {
      const secret = speakeasy.generateSecret({ length: 10 });
      secretKey = secret.base32;
    }

    const otpAuthUrl = speakeasy.otpauthURL({
      secret: secretKey,
      encoding: 'base32',
      label: label,
      algorithm: 'sha1',
    });

    await Admin.update(
      { google2fa_secret: secretKey },
      { where: { id: adminId } },
    );

    const qrCodeImage = await QRCode.toDataURL(otpAuthUrl);
    return {
      google2fa_status: adminData.google2fa_status,
      google_secret_key: secretKey,
      qr_code: qrCodeImage,
    };
  }

  async update2faGoogleAuth(
    adminId: number,
    payload: Update2faDto,
  ): Promise<{
    message: string;
  }> {
    const { action, googleSecretKey, token } = payload;

    const adminData = await Admin.findOne({
      where: { id: adminId },
      raw: true,
    });

    if (!adminData) {
      throwError(CM.MESSAGES.ERROR.ADMIN_NOT_FOUND);
    }

    const msg = action === 1 ? 'Google Auth Enabled.' : 'Google Auth Disabled.';

    const verified = speakeasy.totp.verify({
      secret: googleSecretKey,
      encoding: 'base32',
      token: token,
    });

    if (!verified) {
      throwError('Invalid 2FA token, please try again.');
    }

    await Admin.update(
      {
        google2fa_secret: googleSecretKey,
        google2fa_status: action,
      },
      {
        where: { id: adminId },
      },
    );

    return { message: msg };
  }

  async verify2faGoogleAuth(adminId: number, payload: Verify2faDto): Promise<{
    message: string;
  }> {
    const { token } = payload;

    const adminData = await Admin.findOne({
      where: { id: adminId },
      raw: true,
    });
    
    if (!adminData) {
      throwError(CM.MESSAGES.ERROR.ADMIN_NOT_FOUND);
    }

    const verified = speakeasy.totp.verify({
      secret: adminData.google2fa_secret,
      encoding: 'base32',
      token: token,
    });

    if (!verified) {
      throwError(CM.MESSAGES.ADMIN.INVALID_TOKEN);
    }

    return { message: CM.MESSAGES.ADMIN.VERIFY_2FA_SUCCESSFULLY };
  }

  async updateMaintenanceMode(payload: UpdateMaintenanceModeDto): Promise<void> {
    try {
      const { title, action } = payload;
      await Settings.update(
        { value: action.toString() },
        { where: { title } },
      );
    } catch (error) {
      throwError(error.message);
    }
  }
  async getMaintenanceMode(): Promise<Settings[]> {
    try{
    const maintenanceMode = await Settings.findAll({
      where: { type: 'MAINTENANCE' },
    });

    if (!maintenanceMode) {
      throwError(CM.MESSAGES.ERROR.MAINTENANCE_MODE_NOT_FOUND);
    }
    return maintenanceMode;
  }catch(error){
    throwError(error.message);
   }
  }
}
