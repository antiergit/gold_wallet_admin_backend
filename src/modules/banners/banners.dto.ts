import { IsInt, IsNotEmpty, IsString, IsUrl, IsIn } from 'class-validator';
import * as COMMON_DTO from 'src/common/common.dto';
import { Type } from 'class-transformer';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import * as CM from 'src/constants';

export class BannersIdDto {
  @Type(() => Number)
  @IsInt({ message: CM.SWAGGER_MESSAGES.BANNER_ID })
  bannerId: number;
}

export class CreateBannerDto {
  @ApiProperty(CM.API_PROPERTIES.USERS.TITLE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.TITLE })
  @IsString({ message: CM.SWAGGER_MESSAGES.TITLE })
  title: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.LINK)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.LINK })
  @IsUrl({}, { message: CM.SWAGGER_MESSAGES.LINK })
  link: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.IMAGE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.IMAGE })
  image: string;

  @ApiProperty(CM.API_PROPERTIES.USERS.TYPE)
  @IsNotEmpty({ message: CM.SWAGGER_MESSAGES.EMPTY.TYPE })
  @IsString({ message: CM.SWAGGER_MESSAGES.EMPTY.TYPE })
  type: string;
}

export class GetParamsRequestDto extends COMMON_DTO.CommonPaginationRequestDto {}

export class BannersEditDto extends PartialType(CreateBannerDto) {
  @IsString()
  @IsIn(['active', 'inactive'], {
    message: CM.SWAGGER_MESSAGES.STATUS,
  })
  status: string;
}
