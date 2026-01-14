import { IsNotEmpty, IsString, IsInt } from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import { ApiProperty } from '@nestjs/swagger';
import * as CM from 'src/constants';
import { Type } from 'class-transformer';

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}

export class PageEditDto {
  @ApiProperty()
  @IsNotEmpty({ message: 'Content is required' })
  @IsString({ message: 'Content must be a string' })
  content: string;
}

export class ChangePasswordDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.OLD_PASSWORD)
  @IsString()
  @IsNotEmpty()
  oldPassword: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.NEW_PASSWORD)
  @IsString()
  @IsNotEmpty()
  newPassword: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.CONFIRM_PASSWORD)
  @IsString()
  @IsNotEmpty()
  confirmPassword: string;
}

export class Update2faDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt({ message: CM.SWAGGER_MESSAGES.ACTION })
  action: number;

  @IsString()
  googleSecretKey?: string;

  @IsString()
  token?: string;
}

export class Verify2faDto {
  @IsString()
  @IsNotEmpty()
  token: string;
} 

export class UpdateMaintenanceModeDto {
  @IsNotEmpty()
  @Type(() => String)
  @IsString({ message: CM.SWAGGER_MESSAGES.TITLE })
  title: string;

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt({ message: CM.SWAGGER_MESSAGES.ACTION })
  action: number;
}