import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StoService } from './sto.service';
import {
  CreateStoDto,
  UpdateStoDto,
  StoFilterDto,
  GetParamsRequestDto,
} from './sto.dto';
import { successResponse } from 'src/helpers/responseHandler';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AccessTokenGuard } from 'src/common/guard/accessTokenGuard';

@ApiTags('STO')
@Controller('sto')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
export class StoController {
  constructor(private readonly stoService: StoService) {}

  @ApiOperation({
    description: 'Create a new STO offering',
  })
  @Post('/create')
  async createStoOffering(@Body() body: CreateStoDto): Promise<any> {
    try {
      const result = await this.stoService.createStoOffering(body);
      return successResponse('STO offering created successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({
    description: 'Get all STO offerings with pagination and filters',
  })
  @Get('/list/:page/:limit')
  async getStoOfferings(
    @Param() params: GetParamsRequestDto,
    @Query() query: StoFilterDto,
  ): Promise<any> {
    try {
      const result = await this.stoService.getStoOfferings(params, query);
      return successResponse('STO offerings fetched successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({
    description: 'Get STO offering by ID',
  })
  @Get('/:id')
  async getStoOfferingById(@Param('id') id: number): Promise<any> {
    try {
      const result = await this.stoService.getStoOfferingById(id);
      return successResponse('STO offering fetched successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({
    description: 'Update STO offering status and description',
  })
  @Put('/:id')
  async updateStoOffering(
    @Param('id') id: number,
    @Body() body: UpdateStoDto,
  ): Promise<any> {
    try {
      const result = await this.stoService.updateStoOffering(id, body);
      return successResponse('STO offering updated successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({
    description: 'Delete STO offering',
  })
  @Delete('/:id')
  async deleteStoOffering(@Param('id') id: number): Promise<any> {
    try {
      await this.stoService.deleteStoOffering(id);
      return successResponse('STO offering deleted successfully');
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @ApiOperation({
    description: 'Get STO statistics',
  })
  @Get('/stats')
  async getStoStats(): Promise<any> {
    try {
      const result = await this.stoService.getStoStats();
      return successResponse('STO statistics fetched successfully', result);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
} 