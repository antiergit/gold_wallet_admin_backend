import { Inject, Injectable } from '@nestjs/common';
import { SEQUELIZE, BULK_TRANSFER_REPOSITORY, BULK_TRANSFER_ITEMS_REPOSITORY } from '../../constants';
import { Sequelize } from 'sequelize';
import * as bulkTransferDto from './bulk-transfer.dto';
import { Op, WhereOptions, Order } from 'sequelize';

@Injectable()
export class BulkTransferService {
  constructor(
    @Inject(BULK_TRANSFER_REPOSITORY)
    private readonly bulkTransferRepository: any,
    @Inject(BULK_TRANSFER_ITEMS_REPOSITORY)
    private readonly bulkTransferItemsRepository: any,
    @Inject(SEQUELIZE) private readonly sequelize: Sequelize,
  ) {}

  /**
   * Get pagination parameters
   */
  private getPagination(params: bulkTransferDto.BulkTransferListDto): {
    limit: number;
    offset: number;
  } {
    const validatedPage = Math.max(params.page, 1);
    const validatedLimit = Math.max(params.limit, 1);
    return {
      limit: validatedLimit,
      offset: (validatedPage - 1) * validatedLimit,
    };
  }


  /**
   * Build sorting options
   */
  private buildSorting(query: any): Order {
    const { order = 'DESC' } = query;
    const validOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';
    return [['created_at', validOrder]];
  }

  /**
   * Get list of bulk transfers with pagination and filtering
   */
  async getBulkTransferList(
    params: bulkTransferDto.BulkTransferListDto,
  ): Promise<{ bulkTransfers: { rows: any[] }; page: number; count: number }> {
    try {
      const { limit, offset } = this.getPagination(params);
      // const where = this.buildWhereClause(params);
      const order = this.buildSorting(params);

      const { rows: bulkTransferList, count } =
        await this.bulkTransferRepository.findAndCountAll({
          where:{
            user_name: {
              [Op.like]: `%${params.search}%`
            }
          },
          order,
          limit,
          offset,
          attributes: [
            'id',
            'user_id',
            'total_amount',
            'total_addresses',
            'created_at',
            [
              Sequelize.literal(`(
                SELECT user_name FROM users 
                WHERE users.id = BulkTransfer.user_id 
              )`),
              'user_name',
            ],
          ],
        });

      return { bulkTransfers: { rows: bulkTransferList }, page: params.page, count };
    } catch (error) {
      console.error('Error in getBulkTransferList:', error);
      throw new Error(`Failed to fetch bulk transfers: ${error.message}`);
    }
  }

  /**
   * Get history/items for a specific bulk transfer
   */
  async getBulkTransferHistory(
    params: bulkTransferDto.BulkTransferHistoryDto,
  ): Promise<{ items: { rows: any[] }; page: number; count: number }> {
    try {
      const { page = 1, limit = 100 } = params;
      const { bulk_transfer_id } = params;
      
      const limitNumber = Number(limit);
      const offset = (page - 1) * limitNumber;

      // Get the items with pagination
      const { rows: items, count } = await this.bulkTransferItemsRepository.findAndCountAll({
        where: { bulk_transfer_id },
        limit: limitNumber,
        offset,
        order: [['created_at', 'DESC']],
        attributes: [
          'id',
          'recipient_address',
          'amount',
          'status',
          'transaction_hash',
          'error_message',
          'created_at',
          'updated_at',
        ],
      });

      return { items: { rows: items }, page, count };
    } catch (error) {
      console.error('Error in getBulkTransferHistory:', error);
      throw new Error(`Failed to fetch bulk transfer history: ${error.message}`);
    }
  }
}
