import { Controller, Get, HttpException, Param } from '@nestjs/common';
import { ContactUsService } from './contact.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { API_OPERATIONS, MESSAGES } from 'src/constants';
import { successResponse } from 'src/helpers/responseHandler';
import { GetParamsRequestDto } from './contact.dto';


@ApiTags('CONTACT US')
@Controller('contact-us')
export class ContactUsController {
  constructor(private readonly contactUsService: ContactUsService) {}

  @ApiOperation(API_OPERATIONS.CONTACT_US.LIST)
  @Get('/list/:page/:limit')
  async getContactUsList(@Param() params: GetParamsRequestDto) { 
    try{
    const result = await this.contactUsService.getContactUsList(params);
    return successResponse(MESSAGES.CONTACT_US.CONTACT_US_LIST_FETCHED, result);
  } catch (error) {
    throw new HttpException(error.message, error.status);
  }
  }
}