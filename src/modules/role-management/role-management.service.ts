import { HttpException, Inject, Injectable, Logger } from '@nestjs/common';
import Roles from 'src/common/databases/mysql/entities/roles.entity';
import {
  ADMIN_ACTIVITY_LOGS_REPOSITORY,
  ADMIN_PERMISSIONS_REPOSITORY,
  ADMIN_REPOSITORY,
  MESSAGES,
  PERMISSIONS_REPOSITORY,
  ROLES_REPOSITORY,
  SEQUELIZE,
  EMAIL_CONTENT,
} from 'src/constants';
import * as roleManagementDto from './role-management.dto';
import Permissions from 'src/common/databases/mysql/entities/permissions.entity';
import { Op, Sequelize, WhereOptions } from 'sequelize';
import * as commonDtos from '../../common/common.dto';
import { throwError } from 'src/helpers/responseHandler';
import Admin from 'src/common/databases/mysql/entities/admin.entity';
import AdminPermissions from 'src/common/databases/mysql/entities/admin_permissions.entity';
import AdminActivityLog from 'src/common/databases/mysql/entities/admin_activity_logs.entity';
import { Request } from 'express';
import * as argon2 from 'argon2';
import { ADMIN_ROLES } from 'src/constants/enums';
import { generateStrongPassword } from 'src/helpers/utilies.service';
import smtpService from 'src/helpers/smtp.service';
import RolePermissions from 'src/common/databases/mysql/entities/roles_permissions.entity';
@Injectable()
export class RoleManagementService {
  constructor(
    @Inject(ROLES_REPOSITORY) private readonly roles: typeof Roles,
    @Inject(PERMISSIONS_REPOSITORY)
    private readonly permissions: typeof Permissions,
    @Inject(ADMIN_REPOSITORY)
    private readonly adminRepository: typeof Admin,
    @Inject(ADMIN_PERMISSIONS_REPOSITORY)
    private readonly adminPermissionRepository: typeof AdminPermissions,
    @Inject(ADMIN_ACTIVITY_LOGS_REPOSITORY)
    private readonly adminActivityLogsRepository: typeof AdminActivityLog,
    @Inject(SEQUELIZE) private readonly sequelize: Sequelize,
  ) { }

  async addRole(
    userId: number,
    data: roleManagementDto.IAddRoleDto,
  ): Promise<void> {
    try {
      const { name, permissionIds } = data;
      const permissions = permissionIds
        .split(',')
        .map((id) => Number(id.trim()))
        .filter((id) => !isNaN(id)); // optional: remove invalid numbers

      if (!Array.isArray(permissions) || permissions.length === 0) {
        throw new HttpException(MESSAGES.ROLE.INVALID_PERMISSIONS, 400);
      }

      const assignedPermissions = await this.validatePermissions(permissions);
      const role: any = await this.roles.create({
        name,
        role: name.toUpperCase(),
        user_id: userId,
        permission_ids: permissions,
      });
      await role.addPermissions(assignedPermissions);
    } catch (error) {
      throw error;
    }
  }

  async getRoles(
    params: commonDtos.ParamsRequestDtoForGet,
  ): Promise<{ list: any[]; count: number }> {
    try {
      const { page, limit } = params;
      const data = await this.roles.findAndCountAll({
        include: [
          {
            model: Permissions,
            attributes: ['id', 'name', 'module'],
            as: 'permissions',
            where: {
              status: 1,
            },
            through: {
              attributes: [],
            },
          }
        ],
        limit: +limit,
        offset: (+page - 1) * +limit,
        distinct: true
      });

      return { list: data.rows, count: data.count };
    } catch (error) {
      throw error;
    }
  }

  async getRole(params: roleManagementDto.IGetRole): Promise<Roles> {
    try {
      const { id } = params;

      const role = await this.roles.findOne({
        where: { id },
        include: [
          {
            model: Permissions,
            attributes: ['id', 'name', 'module'],
            as: 'permissions',
            through: {
              attributes: [],
            },
          }
        ],
      });

      if (!role) return {} as unknown as Roles;
      return role;
    } catch (error) {
      throw error;
    }
  }

  async validatePermissions(
    permissions: Array<number>,
  ): Promise<Array<Permissions>> {
    try {
      const areAllNumbers = permissions.every(
        (permission) => !isNaN(Number(permission)),
      );

      if (!areAllNumbers) {
        throw new HttpException(MESSAGES.ROLE.INVALID_PERMISSIONS, 400);
      }

      const isPermissionsExist = await this.permissions.findAll({
        where: {
          id: { [Op.in]: permissions },
        },
      });

      if (permissions.length !== isPermissionsExist.length) {
        throw new HttpException(MESSAGES.ROLE.INVALID_PERMISSIONS, 400);
      }

      return isPermissionsExist;
    } catch (error) {
      throw error;
    }
  }

  async updateRole(
    param: roleManagementDto.IGetRole,
    body: roleManagementDto.IAddRoleDto,
  ): Promise<void> {
    const { id } = param;
    const { name, permissionIds } = body;
    const permissions = permissionIds.split(',') as unknown as Array<number>;

    if (!Array.isArray(permissions)) {
      throw new HttpException(MESSAGES.ROLE.INVALID_PERMISSIONS, 400);
    }
    const isRole = await this.isRoleExists(id);
    if (!isRole) {
      throwError(MESSAGES.ROLE.ROLE_NOT_EXISTS);
    }
    const assignedPermissions = await this.validatePermissions(permissions);

    await this.roles.update(
      {
        name,
        role: name.toUpperCase(),
        permission_ids: permissions,
      },
      {
        where: { id },
      },
    );

    const role: any = await this.roles.findOne({ where: { id } });
    await role.setPermissions(assignedPermissions);
  }

  async deleteRole(
    params: roleManagementDto.IGetRole,
    req: Request,
  ): Promise<void> {
    const { id } = params;
    const isRole = await this.isRoleExists(id);
    if (!isRole) throwError(MESSAGES.ROLE.ROLE_NOT_EXISTS);

    const loginIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
      req.socket.remoteAddress ||
      null;
    await this.roles.destroy({
      where: {
        id: id,
      },
    });
    await this.logAdminActivity(
      isRole.id,
      'role',
      'deleted_role',
      `<b>${isRole.name}</b> has been deleted.`,
      String(isRole.role),
      loginIp,
    );
  }

  async isRoleExists(id: number) {
    return await this.roles.findOne({
      where: {
        id,
      },
      raw: true,
    });
  }

  async getUserAccess(
    params: commonDtos.ParamsRequestDtoForGet,
  ): Promise<{ list: any[]; totalCount: number }> {
    const { limit, page } = params;

    const { rows: users, count } = await this.adminRepository.findAndCountAll({
      attributes: ['id', 'email', 'role', 'name'],
      where: {
        role: 'sub_admin',
      },
      distinct: true,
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
          include: [
            {
              model: Permissions,
              attributes: ['id', 'name', 'module'],
              required: false,
              where: {
                id: {
                  [Op.in]: Sequelize.json('Roles.permission_ids'),
                },
              },
            },
          ],
        },
      ],
      limit: +limit,
      offset: (+page - 1) * +limit,
    });

    return { list: users, totalCount: count };
  }

  async updateUserAccess(
    param: roleManagementDto.IGetRole,
    data: roleManagementDto.updateSubAdminDto,
  ): Promise<void> {
    const { id } = param;
    const { permissions } = data;
    const admin = await this.adminRepository.findOne({ where: { id } });
    if (!admin) {
      throwError(MESSAGES.ERROR.ADMIN_NOT_FOUND);
    }
    await this.adminPermissionRepository.destroy({
      where: { admin_id: id },
    });
    for (const permission of permissions) {
      permission.permission_id = permission.permissionId;
      delete permission.permissionId;
      permission.admin_id = admin.id;
    }

    await this.adminPermissionRepository.bulkCreate(permissions);
  }

  async deleteSubAdmin(
    body: roleManagementDto.deleteSubAdminDto,
  ): Promise<void> {
    const { id, requestType } = body;
    // const loginIp =
    //   (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    //   req.socket.remoteAddress ||
    //   null;
    // const loginIp =
    //   (req.headers['x-forwarded-for'] as string)?.split(',')[0] ||
    //   req.socket.remoteAddress ||
    //   null;

    if (requestType === 'ALL') {
      const subAdminExists = await this.adminRepository.count({
        where: { role: ADMIN_ROLES.SUB_ADMIN },
      });
      if (!subAdminExists) throwError(MESSAGES.ADMIN.ADMIN_NOT_EXITS);

      await this.adminPermissionRepository.destroy({
        where: { admin_id: { [Op.ne]: 1 } },
      });
      await this.adminRepository.destroy({ where: { role: ADMIN_ROLES.SUB_ADMIN } });
    } else {
      const subAdmin = await this.adminRepository.findOne({
        where: { id, role: ADMIN_ROLES.SUB_ADMIN },
      });
      if (!subAdmin) throwError(MESSAGES.ADMIN.ADMIN_NOT_EXITS);

      await this.adminPermissionRepository.destroy({ where: { admin_id: id } });
      await this.adminRepository.destroy({ where: { id } });
    }

    // await this.logAdminActivity(
    //   subAdmin.id,
    //   'sub_admin',
    //   'deleted_admin_user',
    //   `<b>${subAdmin.email}</b> has been deleted.`,
    //   String(subAdmin.role_id),
    //   loginIp,
    // );
  }

  async addSubAdmin(data: roleManagementDto.IAddSubAdminDto): Promise<void> {
    const { email, roleId, permissions, name } = data;
    const isSubAdmin = await this.adminRepository.findOne({ where: { email } });
    if (isSubAdmin) throwError(MESSAGES.ERROR.EMAIL_ALREADY_EXISTS);
    let generatePassword = generateStrongPassword(10);
    const hash = await argon2.hash(generatePassword);
    const admin = await this.adminRepository.create({
      email,
      password: hash,
      role_id: roleId,
      role: ADMIN_ROLES.SUB_ADMIN,
      name,
    });
    for (const permission of permissions) {
      permission.permission_id = permission.permissionId;
      delete permission.permissionId;
      permission.admin_id = admin.id;
    }
    await this.adminPermissionRepository.bulkCreate(permissions);
    // await smtpService.sendMail(email, {
    //   html:EMAIL_CONTENT.SUB_ADMIN.ACCOUNT_CREATED_HTML(generatePassword,email),
    // }, EMAIL_CONTENT.SUB_ADMIN.ACCOUNT_CREATED_SUBJECT);
  }

  async getActivityLogs(
    params: commonDtos.ParamsRequestDtoForGet,
    query: roleManagementDto.FilterAdminActivity,
  ): Promise<{ list: AdminActivityLog[]; totalCount: number }> {
    const {
      added_admin_user,
      deleted_role,
      login,
      deleted_admin_user,
      sortDirection,
    } = query;
    const { limit, page } = params;
    const where: WhereOptions<AdminActivityLog> = {};

    const actions = [];
    if (added_admin_user) actions.push('added_admin_user');
    if (deleted_role) actions.push('deleted_role');
    if (login) actions.push('login');
    if (deleted_admin_user) actions.push('deleted_admin_user');

    if (actions.length > 0) {
      where.action = { [Op.in]: actions };
    }

    const { rows: logs, count } =
      await this.adminActivityLogsRepository.findAndCountAll({
        limit: +limit,
        offset: (+page - 1) * +limit,
        where,
        order: [['created_at', sortDirection || 'DESC']],
      });

    return { list: logs, totalCount: count };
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
}
