import { Controller, Get, Post, Put, Body, Query, Param, UseGuards } from '@nestjs/common';
import { BulkTransferService } from './bulk-transfer.service';
import * as bulkTransferDto from './bulk-transfer.dto';
import { AccessTokenGuard } from '../../common/guard/accessTokenGuard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Bulk Transfer')
@Controller('bulk-transfer')
@UseGuards(AccessTokenGuard)
@ApiBearerAuth()
export class BulkTransferController {
  constructor(private readonly bulkTransferService: BulkTransferService) {}

  @Get('list')
  @ApiOperation({ summary: 'Get list of bulk transfers with pagination and filtering' })
  async getBulkTransferList(@Query() query: bulkTransferDto.BulkTransferListDto) {
    return await this.bulkTransferService.getBulkTransferList(query);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Get history/items for a specific bulk transfer' })
  async getBulkTransferHistory(
    @Param('id') id: number,
    @Query() query: bulkTransferDto.BulkTransferHistoryDto,
  ) {
    return await this.bulkTransferService.getBulkTransferHistory({
      ...query,
      bulk_transfer_id: id,
    });
  }

}
