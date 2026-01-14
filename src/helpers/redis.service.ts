import { Injectable, OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis';
import { EM } from 'src/constants';
import { throwError } from './responseHandler';

@Injectable()
export class RedisService implements OnModuleInit {
  private client: Redis;

  onModuleInit() {
    this.client = new Redis({
      host: EM.REDIS.HOST,
      port: +EM.REDIS.PORT,
      db: +EM.REDIS.DB,
      username: EM.REDIS.USERNAME,
      password: EM.REDIS.PASSWORD,
    });
  }

  async set(
    key: string,
    value: string | number | Buffer,
    db: number = +EM.REDIS.DB,
    expiresIn: number = 0,
  ): Promise<void> {
    try {
      if (db !== 0) await this.client.select(db);
      await this.client.set(key, value);
      if (expiresIn > 0) {
        await this.client.expire(key, expiresIn);
      }
    } catch (error) {
      throwError(error);
    }
  }

  async get(
    key: string,
    db: number = +EM.REDIS.DB,
  ): Promise<string | number | Buffer> {
    try {
      if (db !== 0) await this.client.select(db);
      const data = await this.client.get(key);
      return data;
    } catch (error) {
      throwError(error);
    }
  }

  async delete(key: string, db: number = +EM.REDIS.DB): Promise<void> {
    try {
      if (db !== 0) await this.client.select(db);
      await this.client.del(key);
    } catch (error) {
      throwError(error);
    }
  }

  async onModuleDestroy() {
    await this.client.quit();
  }
}
