import { Module } from '@nestjs/common';
import { ContactUsController } from './contact.controller';
import { ContactUsService } from './contact.service';
import { DatabasesModule } from 'src/common/databases/databases.module';
import { contactProvider } from './contact.providers';

@Module({
  imports: [DatabasesModule],
  controllers: [ContactUsController],
  providers: [ContactUsService, ...contactProvider],
})
export class ContactUsModule {} 