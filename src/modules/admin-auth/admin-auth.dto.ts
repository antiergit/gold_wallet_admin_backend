import { ApiProperty, OmitType, PickType } from '@nestjs/swagger';
import { Exclude, Type } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class AdminAuthLoginDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'email',
    description: 'enter the email of the admin to login',
    required: true,
    example: 'sub_admin@gold-pay.app',
  })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'password',
    description: 'enter the password of the admin to login',
    required: true,
    example: 'gold_pay_subadmin@@601',
  })
  password: string;
}

export class ForgotPasswordDto extends PickType(AdminAuthLoginDto, [
  'email',
] as const) {}

export class VerifyOtpDto extends PickType(AdminAuthLoginDto, [
  'email',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'otp',
    description: 'enter the otp to reset the password',
    required: true,
    example: '123456',
  })
  otp: string;
}

export class ChangeForgotPasswordDto extends PickType(AdminAuthLoginDto, [
  'email',
] as const) {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'token',
    description: 'enter the token of the admin to login',
    required: true,
    example: 'asdfhadsfoewh123432fjhdfdsahfdsa',
  })
  token: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'newPassword',
    description: 'enter the password of the admin to login',
    required: true,
    example: 'HarishRana@123',
  })
  newPassword: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    name: 'confirmPassword',
    description: 'enter the confirtm password of the admin to login',
    required: true,
    example: 'HarishRana@123',
  })
  confirmPassword: string;
}

export class IImageUploadS3Dto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Image Upload',
  })
  @IsOptional()
  image: any;

  @ApiProperty({
    description: 'The folder where the image will be uploaded',
    enum: ['banners', 'coin_images'],
    example: 'coin_images',
  })
  @IsNotEmpty()
  @IsString()
  @IsEnum(['banners', 'coin_images'])
  folder: 'banners' | 'coin_images';
}
export class IFileUplodeS3Dto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File Upload',
  })
  @IsOptional()
  image?: any;
}

export class ICreateAdmin extends OmitType(AdminAuthLoginDto, [
  'email',
  'password',
] as const) {
  @ApiProperty({
    name: 'email',
    description: 'Enter a email address.',
    example: 'test_account1@yopmail.com',
    required: true,
  })
  email: string;

  @ApiProperty({
    name: 'name',
    description: 'Enter a admin name.',
    example: 'test_account1',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    name: 'roleId',
    description: 'Enter a role ID',
    example: 1,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  roleId: number;

  @ApiProperty({
    name: 'permissions',
    description: 'Submit all the permissions.',
    example: [
      {
        permissionId: 1,
        module: 'DASHBOARD',
        access: 'READ_WRITE',
      },
      // { module: 'GOOD', access: 'READ_WRITE' },
      // { module: 'USERS', access: 'READ_WRITE' },
    ],
    required: true,
  })
  @ValidateNested({ each: true })
  @Type(() => IAdminPermissions)
  permissions: Array<IAdminPermissions>;
}

export class IAdminPermissions {
  @IsNotEmpty()
  @IsNumber()
  permissionId: number;

  @IsNotEmpty()
  @IsString()
  module: string;

  @IsNotEmpty()
  @IsString()
  access: string;

  @Exclude()
  permission_id?: number;

  @Exclude()
  admin_id?: number;
}
