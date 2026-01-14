import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RoleManagementService } from './role-management.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import * as roleManagementDto from './role-management.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { MESSAGES } from 'src/constants';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { UserId } from 'src/common/dacorators/user-id.dacorator';
import * as commonDtos from '../../common/common.dto';
import { Request } from 'express';

@ApiTags('ROLE-MANAGEMENT')
@Controller('role-management')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
export class RoleManagementController {
  constructor(public readonly roleManagementService: RoleManagementService) {}

  @ApiOperation({
    description: 'Add Role',
  })
  @Post('/add-role')
  async addRole(
    @Body() body: roleManagementDto.IAddRoleDto,
    @UserId() userId: number,
  ): Promise<any> {
    try {
      await this.roleManagementService.addRole(userId, body);
      return successResponse(MESSAGES.ROLE.ADDED_ROLE, {});
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/get-roles/:page/:limit')
  async getRoles(
    @Param() params: commonDtos.ParamsRequestDtoForGet,
  ): Promise<any> {
    try {
      const result = await this.roleManagementService.getRoles(params);
      return successResponse(MESSAGES.ROLE.ROLE_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/get-roles/:id')
  async getRole(@Param() params: roleManagementDto.IGetRole): Promise<any> {
    try {
      const result = await this.roleManagementService.getRole(params);
      return successResponse(MESSAGES.ROLE.ROLE_FETCHED, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Put('/update-role/:id')
  async updateRole(
    @Param() param: roleManagementDto.IGetRole,
    @Body() body: roleManagementDto.IAddRoleDto,
  ): Promise<any> {
    try {
      await this.roleManagementService.updateRole(param, body);
      return successResponse(MESSAGES.ROLE.ROLE_UPDATED);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Delete('/delete-role/:id')
  async deleteRole(
    @Param() param: roleManagementDto.IGetRole,
    @Req() req: Request,
  ): Promise<any> {
    try {
      await this.roleManagementService.deleteRole(param, req);
      return successResponse(MESSAGES.ROLE.ROLE_DELETED);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/get-user-access/:page/:limit')
  async getUserAccess(
    @Param() params: commonDtos.ParamsRequestDtoForGet,
  ): Promise<any> {
    try {
      const result = await this.roleManagementService.getUserAccess(params);
      return successResponse(MESSAGES.ROLE.USER_ACCESS, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Put('update-user-access/:id')
  async updateUserAccess(
    @Param() param: roleManagementDto.IGetRole,
    @Body() body: roleManagementDto.updateSubAdminDto,
  ): Promise<any> {
    try {
      await this.roleManagementService.updateUserAccess(param, body);
      return successResponse(MESSAGES.ROLE.USER_ACCESS_UPDATE);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Delete('/delete-sub-admin')
  async deleteSubAdmin(
    @Body() body: roleManagementDto.deleteSubAdminDto,
  ): Promise<any> {
    try {
      await this.roleManagementService.deleteSubAdmin(body);
      return successResponse(MESSAGES.ROLE.DELETE_SUB_ADMIN);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({ description: 'Add Sub Admin (User)' })
  @Post('/add-sub-admin')
  async addSubAdmin(
    @Body() body: roleManagementDto.IAddSubAdminDto
  ): Promise<any> {
    try {
      await this.roleManagementService.addSubAdmin(body);
      return successResponse(MESSAGES.ROLE.SUB_ADMIN_ADDED);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/get-activity-logs/:page/:limit')
  async getActivityLogs(
    @Param() params: commonDtos.ParamsRequestDtoForGet,
    @Query() query: roleManagementDto.FilterAdminActivity,
  ): Promise<any> {
    try {
      const result = await this.roleManagementService.getActivityLogs(
        params,
        query,
      );
      return successResponse(MESSAGES.ROLE.ACTIVITY_LOGS, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
