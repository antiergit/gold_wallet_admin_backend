import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { TokenListingService } from './token-listing.service';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { ParamsRequestDtoForGet } from 'src/common/common.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { MESSAGES } from 'src/constants';
import {
  AddNewTokenDto,
  DeleteTokenDto,
  SearchTokenDto,
  TokenListingFilterDto,
} from './token-listing.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { IImageUploadS3Dto } from '../admin-auth/admin-auth.dto';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('TOKENS')
@Controller('/tokens')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
export class TokenListingController {
  constructor(private readonly tokenListingService: TokenListingService) {}

  @Post('/list/:page/:limit')
  async tokenListing(
    @Param() params: ParamsRequestDtoForGet,
    @Body() body: TokenListingFilterDto,
  ) {
    try {
      const result = await this.tokenListingService.tokenList(params, body);
      return successResponse(MESSAGES.TOKENS.TOKEN_LISTING, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('/add-new-token')
  async addNewToken(@Body() body: AddNewTokenDto): Promise<any> {
    try {
      console.log("body",body);
      await this.tokenListingService.addNewToken(body);
      return successResponse(MESSAGES.TOKENS.ADD_NEW_TOKEN);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
  @Delete('/delete-token')
  async deleteToken(@Body() body: DeleteTokenDto): Promise<any> {
    try {
      await this.tokenListingService.deleteToken(body);
      return successResponse(MESSAGES.TOKENS.DELETE_TOKEN);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get('/get-all-chains')
  async getAllChains(): Promise<any> {
    try {
      const result = await this.tokenListingService.getAllChains();
      return successResponse(MESSAGES.TOKENS.ALL_CHAINS, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('token-image-upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileFieldsInterceptor([{ name: 'image', maxCount: 1 }]))
  async uploadFile(
    @Req() req: Request | any,
    @Body() body: IImageUploadS3Dto,
    @UploadedFiles() files: { image?: Express.Multer.File[] },
  ): Promise<any> {
    try {
      const date = new Date();
      const data = { ...body, files, date };
      const result = await this.tokenListingService.uploadImage(data);
      return successResponse(MESSAGES.TOKENS.IMAGE_UPLOAD, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('search')
  async searchToken(@Body() body: SearchTokenDto): Promise<any> {
    try {
      const result = await this.tokenListingService.searchToken(body);
      return successResponse(MESSAGES.TOKENS.TOKEN_DETAIL, result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
