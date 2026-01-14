import { Inject } from '@nestjs/common';
import {
  CreateDto,
  GetParamsRequestDto,
  ListFilterDto,
  NotificationHistoryDto,
  DownloadHistoryDto,
  UserListDto,
  DeleteNotificationDto,
  DeleteMultipleNotificationsDto,
  DeleteNotificationHistoryDto,
  DeleteMultipleNotificationHistoryDto,
} from './notification.dto';
import * as CM from 'src/constants';
import Users from 'src/common/databases/mysql/entities/users.entity';
import { Op, WhereOptions, Sequelize } from 'sequelize';
import Messages from 'src/common/databases/mysql/entities/messages.entity';
import * as ExcelJS from 'exceljs';
import Wallets from 'src/common/databases/mysql/entities/wallets.entity';
import CoinsMarkets from 'src/common/databases/mysql/entities/coins_markets.entity';
import * as firebaseAdmin from 'firebase-admin';
import DeviceToken from 'src/common/databases/mysql/entities/device_tokens.entity';
import Notifications from 'src/common/databases/mysql/entities/notifications.entity';
import { fcmServiceAccount } from 'src/constants/keys/firebase.admin.key';
import { KafkaService } from 'src/common/kafka/kafka.service';
import { KAFKA_TOPICS, KAFKA_EVENT_TYPES } from 'src/constants';
import { throwError } from 'src/helpers/responseHandler';

export class NotificationService {
  public messaging: firebaseAdmin.messaging.Messaging;
  constructor(
    @Inject(CM.USERS_REPOSITORY)
    private readonly userRepository: typeof Users,
    @Inject(CM.PUSH_NOTIFICATION_REPOSITORY)
    private readonly messageRepository: typeof Messages,
    @Inject(CM.WALLETS_REPOSITORY)
    private readonly walletRepository: typeof Wallets,
    @Inject(CM.NOTIFICATIONS_REPOSITORY)
    private readonly notificationRepository: typeof Notifications,
    @Inject(CM.DEVICE_TOKEN_REPOSITORY)
    private readonly deviceTokenRepository: typeof DeviceToken,
    @Inject(CM.COIN_MARKETS_REPOSITORY)
    private readonly coinsMarketsRepository: typeof CoinsMarkets,
    private readonly kafkaService: KafkaService,
  ) {
    firebaseAdmin.initializeApp({
      credential: firebaseAdmin.credential.cert(fcmServiceAccount),
    });
    this.messaging = firebaseAdmin.messaging();
  }

  //   async getUsersList(
  //   param: GetParamsRequestDto,
  //   query: ListFilterDto,
  // ): Promise<{ list: any[]; totalCount: number }> {
  //   const { page, limit } = param;
  //   const validatedPage = Math.max(page, 1);
  //   const validatedLimit = Math.max(limit, 1);
  //   const offSet = (validatedPage - 1) * validatedLimit;

  //   let where = this.buildWhereClause(query);
  //   if (query.requestType === 'SELECT' && query.userIds?.length) {
  //     where = {
  //       ...where,
  //       user_id: {
  //         [Op.in]: query.userIds.map((id) => Number(id)),
  //       },
  //     };
  //   }

  //   // Get USD prices for all coins (cached query)
  //   const usdPrices = await this.coinsMarketsRepository.findAll({
  //     where: { fiat_type: 'usd' },
  //     attributes: ['coin_id', 'value'],
  //     raw: true
  //   });

  //   // Create a map for quick lookup
  //   const priceMap = new Map();
  //   usdPrices.forEach(price => {
  //     priceMap.set(price.coin_id, price.value);
  //   });

  //   // Get users with wallets
  //   const userData = await this.userRepository.findAndCountAll({
  //     where: where,
  //     attributes: ['user_id', 'user_name', 'created_at'],
  //     include: [
  //       {
  //         model: Wallets,
  //         as: 'wallets',
  //         attributes: ['wallet_id', 'wallet_name', 'wallet_address', 'balance', 'coin_id'],
  //         where: {
  //           default_wallet:true,
  //           ...(query.search ? { wallet_name: { [Op.like]: `%${query.search}%` } } : {})
  //         }
  //       },
  //     ],
  //     limit: validatedLimit,
  //     offset: offSet,
  //     order: [['created_at', 'DESC']],
  //     distinct: true
  //   });

  //   // const walletData:any = await this.walletRepository.findAndCountAll({
  //   //   attributes: ['wallet_id','user_id', 'wallet_name', 'wallet_address', 'balance', 'coin_id'],
  //   //   where:{
  //   //     default_wallet:true,
  //   //     ...(query.search ? { wallet_name: { [Op.like]: `%${query.search}%` } } : {})
  //   //   },
  //   //   limit: validatedLimit,
  //   //   offset: offSet,
  //   //   order: [['created_at', 'DESC']],
  //   //   distinct:true
  //   // });

  //   // Calculate total USD balance for each user (optimized)
  //   const formattedUsers = userData.rows.map(wallet => {
  //     let totalUsdBalance = 0;

  //     if (wallet.wallets && wallet.wallets.length > 0) {
  //       // Use reduce for better performance
  //       totalUsdBalance = wallet.wallets.reduce((sum, wallet) => {
  //         const usdPrice = priceMap.get(wallet.coin_id);
  //         return sum + (usdPrice && wallet.balance ? wallet.balance * usdPrice : 0);
  //       }, 0);
  //     }

  //     // Return user data without wallets array
  //     const userData = wallet.toJSON();
  //     const walletName = wallet.wallets[0].wallet_name
  //     delete userData.wallets;

  //     return {
  //       ...userData,
  //       wallet_name:walletName,
  //       totalBalance: parseFloat(totalUsdBalance.toFixed(2))
  //     };
  //   });

  //   return { 
  //     list: formattedUsers, 
  //     totalCount: userData.count 
  //   };
  // }
  async getUsersList(
    param: GetParamsRequestDto,
    query: ListFilterDto,
  ): Promise<{ list: any[]; totalCount: number }> {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    // Build where clause - handle search and date filters
    let where: any = {};

    // Handle search: search in both user_name AND wallets using OR condition
    if (query.search && query.search.trim()) {
      const searchPattern = `%${query.search}%`;
      const escapedSearch = query.search.replace(/'/g, "''");

      where[Op.or] = [
        { user_name: { [Op.like]: searchPattern } },
        Sequelize.literal(`EXISTS (
          SELECT 1 FROM wallets w 
          WHERE w.user_id = Users.user_id 
          AND w.default_wallet = 1 
          AND (w.wallet_name LIKE '%${escapedSearch}%' 
               OR w.wallet_address LIKE '%${escapedSearch}%')
        )`)
      ];
    }

    // Handle date filters (combine with search if both exist)
    if (query.fromDate && query.toDate) {
      this.applyDateRangeFilter(where, query.fromDate, query.toDate);
    }

    if (query.requestType === 'SELECT' && query.userIds?.length) {
      where = {
        ...where,
        user_id: {
          [Op.in]: query.userIds.map((id) => Number(id)),
        },
      };
    }

    const usdPrices = await this.coinsMarketsRepository.findAll({
      where: { fiat_type: 'usd' },
      attributes: ['coin_id', 'value'],
      raw: true
    });

    const priceMap = new Map();
    usdPrices.forEach(price => {
      priceMap.set(price.coin_id, price.value);
    });

    // Build wallet include - always show default wallets
    const walletInclude: any = {
      model: Wallets,
      as: 'wallets',
      required: false,
      attributes: [
        'wallet_id',
        'wallet_name',
        'wallet_address',
        'balance',
        'coin_id'
      ],
      where: {
        default_wallet: true
      }
    };

    const userData = await this.userRepository.findAndCountAll({
      where: where,
      attributes: ['user_id', 'user_name', 'created_at'],
      include: [walletInclude],
      limit: validatedLimit,
      offset: offSet,
      order: [['created_at', 'DESC']],
      distinct: true
    });

    return {
      list: userData.rows,
      totalCount: userData.count
    };
  }

  async createNotifications(body: CreateDto): Promise<void> {
    const { title, message, userIds, requestType } = body;
    let totalUsers: number;
    let targetUserIds: number[];

    if (requestType === 'ALL') {
      totalUsers = await Users.count();
      // Get all user IDs for ALL notifications
      const allUsers = await this.userRepository.findAll({
        attributes: ['user_id'],
        raw: true,
      });
      targetUserIds = allUsers.map(user => Number(user.user_id));
    } else {
      totalUsers = userIds.length;
      targetUserIds = userIds.map(id => Number(id));
    }

    // Create admin notification campaign record
    const adminNotification = await this.messageRepository.create({
      title,
      total_users: totalUsers,
      sent_users: 0,
      message,
      users: requestType === 'ALL' ? 'ALL' : targetUserIds.join(','),
      status: 'PENDING',
      message_type: 'push',
    });

    // Send push notifications via Kafka queue for better scalability
    await this.sendPushNotificationViaKafka(targetUserIds, title, message, adminNotification.id);
  }

  async saveNotification(userIds: number[], message: string, adminNotificationId: number): Promise<void> {
    try {
      const notificationData = userIds.map(userId => ({
        message: message,
        amount: 0,
        from_user_id: 0,
        to_user_id: userId,
        notification_type: 'Admin' as any,
        view_status: 0,
        state: 'active',
        admin_notification_id: adminNotificationId,
      }));
      await this.notificationRepository.bulkCreate(notificationData);
    } catch (error) {
      console.error('Error saving notification:', error);
      throw error;
    }
  }

  /**
   * Update campaign status and sent users count
   */
  async updateCampaignStatus(campaignId: number, batchSize: number): Promise<void> {
    try {
      // Get current campaign
      const campaign = await this.messageRepository.findByPk(campaignId);
      if (!campaign) {
        throw new Error(`Campaign with ID ${campaignId} not found`);
      }

      // Update sent users count
      const newSentUsers = campaign.sent_users + batchSize;

      // Check if all users have been sent
      const isCompleted = newSentUsers >= campaign.total_users;

      await this.messageRepository.update(
        {
          sent_users: newSentUsers,
          status: isCompleted ? 'COMPLETED' : 'PROCESSING',
        },
        {
          where: { id: campaignId }
        }
      );

      console.log(`Updated campaign ${campaignId}: ${newSentUsers}/${campaign.total_users} users sent`);
    } catch (error) {
      console.error('Error updating campaign status:', error);
      throw error;
    }
  }

  /**
   * Send push notifications via Kafka queue for better scalability
   */
  async sendPushNotificationViaKafka(
    userIds: number[],
    title: string,
    message: string,
    campaignId: number,
  ): Promise<void> {
    try {
      // Split users into batches for better processing
      const batchSize = 500; // Process 500 users per batch
      const batches = [];

      for (let i = 0; i < userIds.length; i += batchSize) {
        batches.push(userIds.slice(i, i + batchSize));
      }
      // Send each batch to Kafka
      for (const batch of batches) {
        const notificationData = {
          campaignId,
          userIds: batch,
          title,
          message,
          timestamp: new Date().toISOString(),
          batchSize: batch.length,
          totalBatches: batches.length,
        };

        // Publish to Kafka for queue processing
        await this.kafkaService.publishEvent(
          KAFKA_TOPICS.SENT_PUSH_NOTIFICATION,
          KAFKA_EVENT_TYPES.PUSH_NOTIFICATION.SENT,
          notificationData,
        );
      }

      console.log(`Queued ${userIds.length} push notifications in ${batches.length} batches`);
    } catch (error) {
      console.error('Error queuing push notifications via Kafka:', error);
      throw error;
    }
  }

  async notificationsHistory(
    param: GetParamsRequestDto,
    query: NotificationHistoryDto,
  ): Promise<{ list: Messages[]; totalCount: number }> {
    const { page, limit } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const where = this.historyWhereClause(query);

    const { rows: users, count } = await this.messageRepository.findAndCountAll(
      {
        where: where,
        limit: validatedLimit,
        offset: offSet,
        order: [['updated_at', 'DESC']],
      },
    );
    return { list: users, totalCount: count };
  }

  async getNotificationUserHistory(
    param: UserListDto,
  ): Promise<{ list: Users[]; totalCount: number }> {
    const { page, limit, notificationId } = param;
    const validatedPage = Math.max(page, 1);
    const validatedLimit = Math.max(limit, 1);
    const offSet = (validatedPage - 1) * validatedLimit;

    const messageData: Messages = await Messages.findOne({
      where: {
        id: notificationId,
      },
    });

    let usersArray: string[] = [];

    if (messageData.users === 'ALL') {
      const { rows: users, count } = await Users.findAndCountAll({
        attributes: ['user_id', 'user_name', 'created_at'],
        limit: validatedLimit,
        offset: offSet,
      });

      return { list: users, totalCount: count };
    } else if (messageData.users) {
      usersArray = messageData.users.split(',');
    }

    const { rows: users, count } = await Users.findAndCountAll({
      attributes: ['user_id', 'user_name', 'created_at'],
      where: {
        user_id: {
          [Op.in]: usersArray.map((id) => Number(id)),
        },
      },
      limit: validatedLimit,
      offset: offSet,
    });

    return { list: users, totalCount: count };
  }

  async notificationDownloads(
    query: DownloadHistoryDto,
  ): Promise<ExcelJS.Workbook> {
    const where = this.historyWhereClause(query);
    const users = await this.messageRepository.findAll({
      where: where,
      order: [['updated_at', 'DESC']],
    });

    return this.generateExcelWorkbook(users);
  }
  GetDeviceTokens = async (user_ids: number[]) => {
    try {
      return await this.deviceTokenRepository.findAll({
        attributes: ['device_token'],
        where: {
          user_id: {
            [Op.in]: user_ids,
          },
          push: true,
        },
        order: [
          ['updated_at', 'DESC']
        ],
        raw: true,
      });
    } catch (error: any) {
      console.error(`getDeviceToken error >>>`, error);
      return false;
    }
  };
  // Send a push notification to a single user
  async sendPushNotification(
    userIds: number[],
    title: string,
    message: string,
  ): Promise<void> {
    try {
      let deviceTokens: any = await this.GetDeviceTokens(userIds);
      let finalDeviceTokens: any = [];

      for await (let deviceToken of deviceTokens) {
        finalDeviceTokens.push(deviceToken.device_token);
      }
      if (finalDeviceTokens?.length > 0) {
        const notification = {
          title,
          body: message,
        };
        this.messaging
          .sendEachForMulticast({
            tokens: finalDeviceTokens,
            notification: notification,
            data: {
              body: message ? message : '',
              title: title ? title : '',
              notification_type: 'admin_push',
            },
          })
          .then((response: any) => {
            console.log(
              '💥🚀 ~ firebase admin push notification',
              JSON.stringify(response),
            );
          })
          .catch((error: any) => {
            console.error(
              '💥 ~ firebase admin sending notification error',
              error,
            );
          });
        console.log(
          `Push notification sent to user ${userIds}: [${title}] ${message}`,
        );
      }
    } catch (error: any) {
      console.error(`sendPushNotification error >>>`, error);
    }
  }
  // Send a push notification to unlimited users via topic
  async sendPushNotifications(
    userIds: number[],
    title: string,
    message: string,
  ): Promise<void> {
    try {
      let deviceTokens: any = await this.GetDeviceTokens(userIds);
      let finalDeviceTokens: any = [];

      for await (let deviceToken of deviceTokens) {
        finalDeviceTokens.push(deviceToken.device_token);
      }
      if (finalDeviceTokens?.length > 0) {
        // Subscribe devices to topic
        await this.messaging.subscribeToTopic(finalDeviceTokens, 'admin-notifications');

        const notification = {
          title,
          body: message,
        };

        // Send to topic using condition
        this.messaging
          .send({
            notification: notification,
            data: {
              body: message ? message : '',
              title: title ? title : '',
              notification_type: 'admin_push',
            },
            topic: 'admin-notifications',
          })
          .then((response: any) => {
            console.log(
              '💥🚀 ~ firebase admin push notification',
              JSON.stringify(response),
            );
          })
          .catch((error: any) => {
            console.error(
              '💥 ~ firebase admin sending notification error',
              error,
            );
          });
        console.log(
          `Push notification sent to topic for users ${userIds}: [${title}] ${message}`,
        );
      }
    } catch (error: any) {
      console.error(`sendPushNotifications error >>>`, error);
    }
  }

  private generateExcelWorkbook(users: Messages[]): ExcelJS.Workbook {
    const columnMapping = [
      { columnName: 'Title', dataKey: 'title' },
      { columnName: 'Massage', dataKey: 'message' },
      { columnName: 'Sent Users', dataKey: 'total_users' },
      { columnName: 'Date', dataKey: 'updated_at' },
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Notifications');

    worksheet.columns = columnMapping.map((col) => ({
      header: col.columnName,
      key: col.dataKey,
      width: 30,
    }));

    users.forEach((user) => {
      const row = columnMapping.reduce((acc, col) => {
        acc[col.dataKey] = user[col.dataKey];
        return acc;
      }, {});
      worksheet.addRow(row);
    });

    return workbook;
  }

  private buildWhereClause(query: ListFilterDto): WhereOptions<Users> {
    const { search, fromDate, toDate } = query;
    const where: WhereOptions<Users> = {};
    this.applySearchFilter(where, search);
    if (fromDate && toDate) {
      this.applyDateRangeFilter(where, fromDate, toDate);
    }

    return where;
  }

  private applySearchFilter(where: any, search?: string): void {
    if (search) {
      const searchPattern = `%${search}%`;
      where[Op.or] = [
        { user_name: { [Op.like]: searchPattern } },
      ];
    }
  }

  private historyWhereClause(
    query: DownloadHistoryDto,
  ): WhereOptions<Messages> {
    const { search, fromDate, toDate } = query;
    const where: WhereOptions<Messages> = {};
    this.historySearchFilter(where, search);
    if (fromDate && toDate) {
      this.historyDateRangeFilter(where, fromDate, toDate);
    }

    return where;
  }

  private historySearchFilter(
    where: WhereOptions<Messages>,
    search?: string,
  ): void {
    if (search) {
      where[Op.or] = [
        { message: { [Op.like]: `%${search}%` } },
        { title: { [Op.like]: `${search}` } },
      ];
    }
  }

  private applyDateRangeFilter(
    where: WhereOptions<Users>,
    fromDate: string,
    toDate: string,
  ): void {
    const from = new Date(`${fromDate}`);
    const to = new Date(`${toDate} 23:59:59`);

    if (from > to) {
      throw new Error('The "fromDate" must be earlier than "toDate".');
    }

    where['created_at'] = {
      [Op.between]: [from, to],
    };
  }

  private historyDateRangeFilter(
    where: WhereOptions<Messages>,
    fromDate: string,
    toDate: string,
  ): void {
    const from = new Date(`${fromDate}`);
    const to = new Date(`${toDate} 23:59:59`);

    if (from > to) {
      throw new Error('The "fromDate" must be earlier than "toDate".');
    }

    where['created_at'] = {
      [Op.between]: [from, to],
    };
  }


  /**
   * Delete a single notification history (message)
   */
  async deleteNotificationHistory(data: DeleteNotificationHistoryDto): Promise<void> {
    try {
      const { messageId } = data;

      // Check if message exists
      const message = await this.messageRepository.findByPk(messageId);
      if (!message) {
        throwError('Message not found');
      }

      // Delete the message
      await this.messageRepository.destroy({
        where: { id: messageId }
      });

      console.log(`Message ${messageId} deleted successfully`);
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }


}
