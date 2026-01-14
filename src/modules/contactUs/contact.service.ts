import { Inject, Injectable } from '@nestjs/common';
import { GetParamsRequestDto } from './contact.dto';
import * as CM from 'src/constants';
import ContactUs from 'src/common/databases/mysql/entities/contact_us.entity';

@Injectable()
export class ContactUsService {
  constructor(
    @Inject(CM.CONTACT_US_REPOSITORY) 
    private readonly contactUs: typeof ContactUs,
  ) {}  
  async getContactUsList(param: GetParamsRequestDto) {
    try{
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const { rows, count } = await this.contactUs.findAndCountAll({
      attributes: ['id', 'name', 'email', 'message', 'status', 'created_at'],
      limit: validatedLimit,
      offset: offSet,
      order: [['created_at', 'DESC']],
    });

    return { list: rows, totalCount: count };
  }catch(err){
    throw err
  }
  }

} 