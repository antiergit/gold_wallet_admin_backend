import {
  Body,
  Controller,
  Get,
  HttpException,
  Inject,
  Param,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AdminAuthService } from './admin-auth.service';
import { API_OPERATIONS, MESSAGES, SEQUELIZE } from 'src/constants';
import {
  AdminAuthLoginDto,
  ForgotPasswordDto,
  VerifyOtpDto,
  ChangeForgotPasswordDto,
  IImageUploadS3Dto,
  ICreateAdmin,
} from './admin-auth.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';
import { Sequelize } from 'sequelize';
import * as commonDtos from '../../common/common.dto';
import { Request } from 'express';
import { UserId } from 'src/common/dacorators/user-id.dacorator';

@ApiTags('ADMIN-AUTH')
@Controller('/admin/auth')
export class AdminAuthController {
  constructor(
    private readonly adminAuthService: AdminAuthService,
    @Inject(SEQUELIZE) private readonly sequelize: Sequelize,
  ) {}

  @ApiOperation(API_OPERATIONS.ADMIN_AUTH.ADMIN_LOGIN)
  @Post('/login')
  async login(
    @Body() body: AdminAuthLoginDto,
    @Req() req: Request,
  ): Promise<any> {
    try {
      const result = await this.adminAuthService.adminLogin(body, req);
      return successResponse(MESSAGES.ADMIN.LOGGED_IN, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.ADMIN_AUTH.FORGOT_PASSWORD)
  @Post('/forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto): Promise<any> {
    try {
      await this.adminAuthService.forgotPassword(body);
      return successResponse(MESSAGES.ADMIN.OTP_SENT_SUCCESSFULLY);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.ADMIN_AUTH.VERIFY_OTP)
  @Post('/verify-otp')
  async verifyOtp(@Body() body: VerifyOtpDto): Promise<any> {
    try {
      const result = await this.adminAuthService.verifyOtp(body);
      return successResponse(MESSAGES.ADMIN.OTP_VERIFIED_SUCCESSFULLY, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation(API_OPERATIONS.ADMIN_AUTH.CHANGE_FORGOT_PASSWORD)
  @Post('/change-forgot-password')
  async changeForgotPassword(
    @Body() body: ChangeForgotPasswordDto,
    @Req() req: Request,
  ): Promise<any> {
    try {
      await this.adminAuthService.changeForgotPassword(body, req);
      return successResponse(MESSAGES.ADMIN.PASSWORD_RESET_SUCCESSFULLY);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiBearerAuth()
  @Post('image-upload')
  @ApiConsumes('multipart/form-data')
  @UseGuards(AccessTokenGuard)
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }]))
  async uploadFile(
    @Req() req: Request | any,
    @Body() body: IImageUploadS3Dto,
    @UploadedFiles() files: { image?: Express.Multer.File[] },
  ): Promise<any> {
    try {
      const data = { ...body, files };

      const result = await this.adminAuthService.uploadFiles(data);

      return successResponse('Uploaded successfully', { result });
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AccessTokenGuard)
  @Post('create-admin')
  async createAdmin(
    @Body() body: ICreateAdmin,
    @Req() req: Request,
  ): Promise<any> {
    try {
      await this.adminAuthService.createAdmin(body, req);
      return successResponse('Admin has been created successfully.');
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AccessTokenGuard)
  @Get('get-admins/:page/:limit')
  async getAdmins(
    @Param() params: commonDtos.ParamsRequestDtoForGet,
  ): Promise<any> {
    try {
      const result = await this.adminAuthService.getAdmins(params);
      return successResponse('Fetched Successfully.', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiBearerAuth()
  @UseGuards(AccessTokenGuard)
  @Get('get-admin')
  async getAdmin(@UserId() id: number): Promise<any> {
    try {
      const result = await this.adminAuthService.getAdmin(id);
      return successResponse('Fetched Successfully.', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
