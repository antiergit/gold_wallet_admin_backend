import { Module } from '@nestjs/common';
import { StoService } from './sto.service';
import { StoController } from './sto.controller';
import { StoProviders } from './sto.providers';

@Module({
  providers: [StoService, ...StoProviders],
  controllers: [StoController],
  exports: [StoService],
})
export class StoModule {} 