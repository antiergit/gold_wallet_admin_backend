import { Module } from '@nestjs/common';
import { StakeController } from './stake.controller';
import { StakeService } from './stake.service';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { stakeProvider } from './stake.providers';

@Module({
  imports: [DatabasesModule],
  controllers: [StakeController],
  providers: [StakeService, ...stakeProvider],
})
export class StakeModule {} 