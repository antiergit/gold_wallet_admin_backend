import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ICreateAdmin } from '../admin-auth/admin-auth.dto';

export class IAddRoleDto {
  @ApiProperty({
    name: 'name',
    description: 'Please enter a role string to create a new role.',
    example: 'Sub Admin',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    name: 'permissionIds',
    description:
      'Please select a permissions and share a comma seperated values.',
    example: '1,2,5,4',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  permissionIds: string;
}

export class IGetRole {
  @ApiProperty({
    name: 'id',
    description: 'Send a ID to fetch a particular role details',
    required: false,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  id: number;
}

export class deleteSubAdminDto extends PickType(IGetRole, ['id'] as const) {
  @ApiProperty({
    description: 'The type of request, must be "ALL"',
    enum: ['ALL'],
  })
  @IsOptional()
  @IsString()
  @IsEnum(['ALL'], {
    message: 'Request type must be either ALL,',
  })
  requestType?: string;
}

export class updateSubAdminDto extends PickType(ICreateAdmin, [
  'permissions',
] as const) {}

export class IAddSubAdminDto extends PickType(ICreateAdmin, [
  'name',
  'email',
  'roleId',
  'permissions',
] as const) {}

export class FilterAdminActivity {
  @ApiProperty({
    name: 'added_admin_user',
    description: 'Filter for added admin users.',
    required: false,
  })
  @IsOptional()
  @IsString()
  added_admin_user?: string;

  @ApiProperty({
    name: 'deleted_role',
    description: 'Filter for deleted roles.',
    required: false,
  })
  @IsOptional()
  @IsString()
  deleted_role?: string;

  @ApiProperty({
    name: 'login',
    description: 'Filter for login activity.',
    required: false,
  })
  @IsOptional()
  @IsString()
  login?: string;

  @ApiProperty({
    name: 'deleted_admin_user',
    description: 'Filter for deleted admin users.',
    required: false,
  })
  @IsOptional()
  @IsString()
  deleted_admin_user?: string;

  @ApiProperty({
    name: 'sortDirection',
    description:
      'Sort direction for the activity logs. Can be either "ASC" for ascending or "DESC" for descending.',
    required: false,
    enum: ['ASC', 'DESC'],
  })
  @IsOptional()
  @IsString()
  sortDirection?: 'ASC' | 'DESC';
}
