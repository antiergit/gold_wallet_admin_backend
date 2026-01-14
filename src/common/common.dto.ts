import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsPositive } from 'class-validator';

export class CommonPaginationRequestDto {
  @ApiProperty({
    name: 'page',
    description: 'Default page = 1, Enter more than that to retrieve data.',
    example: 1,
    default: 1,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => parseInt(value, 10))
  @IsPositive()
  @IsInt()
  page: number;

  @ApiProperty({
    name: 'limit',
    description: 'Default page = 10, Enter more than that to retrieve data.',
    example: 10,
    default: 10,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => parseInt(value, 10))
  @IsPositive()
  @IsInt()
  limit: number;
}

export class ParamsRequestDtoForGet {
  @ApiProperty({
    name: 'page',
    description: 'Default page = 1, Enter more than that to retrieve data.',
    example: 1,
    default: 1,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => parseInt(value, 10))
  page: number;

  @ApiProperty({
    name: 'limit',
    description: 'Default page = 10, Enter more than that to retrieve data.',
    example: 10,
    default: 10,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => parseInt(value, 10))
  limit: number;
}

export class IGetAdmin {
  @ApiProperty({
    name: 'id',
    description: 'Get each admin details with id.',
    example: 1,
    default: 1,
    required: true,
  })
  @IsNotEmpty()
  id: number;
}
