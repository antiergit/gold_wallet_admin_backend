import { Module } from '@nestjs/common';
import { RoleManagementService } from './role-management.service';
import { RoleManagementController } from './role-management.controller';
import { RoleManagementProviders } from './role-management.providers';

@Module({
  providers: [RoleManagementService, ...RoleManagementProviders],
  controllers: [RoleManagementController]
})
export class RoleManagementModule {}
