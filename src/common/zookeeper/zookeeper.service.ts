import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as zookeeper from 'node-zookeeper-client';

@Injectable()
export class ZookeeperService implements OnModuleInit {
  private readonly logger = new Logger(ZookeeperService.name);
  private client: zookeeper.Client;
  private isConnected = false;

  async onModuleInit() {
    await this.initializeZookeeper();
  }

  private async initializeZookeeper(): Promise<void> {
    const zkHost = process.env.ZOOKEEPER_HOST;
    const zkPath = process.env.ZOOKEEPER_PATH;

    if (!zkHost || !zkPath) {
      this.logger.warn('Zookeeper configuration not found. Skipping Zookeeper initialization.');
      return;
    }

    try {
      this.logger.log(`Connecting to Zookeeper at ${zkHost}`);
      this.client = zookeeper.createClient(zkHost);
      
      await this.connectToZookeeper();
      await this.loadConfiguration(zkPath);
    } catch (error) {
      this.logger.error(`Failed to initialize Zookeeper: ${error.message}`);
      // Don't throw error - allow app to start without Zookeeper
    }
  }

  private connectToZookeeper(): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Zookeeper connection timeout'));
      }, 5000); // Reduced from 10 seconds to 5 seconds

      this.client.connect();

      this.client.once('connected', () => {
        clearTimeout(timeout);
        this.isConnected = true;
        this.logger.log('Successfully connected to Zookeeper');
        resolve();
      });

      this.client.on('error', (error) => {
        clearTimeout(timeout);
        this.logger.error(`Zookeeper connection error: ${error.message}`);
        reject(error);
      });
    });
  }

  private async loadConfiguration(zkPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client.getData(zkPath, (error, data) => {
        if (error) {
          this.logger.error(`Failed to get data from Zookeeper path ${zkPath}: ${error.message}`);
          reject(error);
          return;
        }

        try {
          const configData = JSON.parse(data.toString());
          console.log("🚀 ~ ZookeeperService ~ loadConfiguration ~ configData:", configData)
          this.logger.log(`Successfully loaded configuration from Zookeeper path: ${zkPath}`);
          
          // Set environment variables from Zookeeper config
          for (const [key, value] of Object.entries(configData)) {
            if (typeof value === 'string' || typeof value === 'number') {
              process.env[key] = String(value);
              this.logger.debug(`Set environment variable: ${key}`);
            }
          }
          
          resolve();
        } catch (parseError) {
          this.logger.error(`Failed to parse JSON from Zookeeper: ${parseError.message}`);
          reject(new Error(`Invalid JSON in Zookeeper at ${zkPath}`));
        }
      });
    });
  }

  async getData(path: string): Promise<any> {
    if (!this.isConnected) {
      throw new Error('Zookeeper client is not connected');
    }

    return new Promise((resolve, reject) => {
      this.client.getData(path, (error, data) => {
        if (error) {
          reject(error);
          return;
        }
        try {
          const parsed = JSON.parse(data.toString());
          resolve(parsed);
        } catch (parseError) {
          reject(parseError);
        }
      });
    });
  }

  async setData(path: string, data: any): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Zookeeper client is not connected');
    }

    return new Promise((resolve, reject) => {
      const jsonData = JSON.stringify(data);
      this.client.setData(path, Buffer.from(jsonData), (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  async createNode(path: string, data?: any): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Zookeeper client is not connected');
    }

    return new Promise((resolve, reject) => {
      const nodeData = data ? Buffer.from(JSON.stringify(data)) : Buffer.from('');
      this.client.create(path, nodeData, zookeeper.CreateMode.PERSISTENT, (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  async deleteNode(path: string): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Zookeeper client is not connected');
    }

    return new Promise((resolve, reject) => {
      this.client.remove(path, (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });
  }

  async onModuleDestroy() {
    if (this.client && this.isConnected) {
      this.client.close();
      this.logger.log('Zookeeper client disconnected');
    }
  }
}

// Standalone function for backward compatibility
export async function loadZookeeperConfig(): Promise<Record<string, any>> {
  const zkHost = process.env.ZOOKEEPER_HOST ?? 'localhost:2181';
  const zkPath = process.env.ZOOKEEPER_PATH ?? '/gold_pay_admin';

  if (!zkHost || !zkPath) {
    console.warn('Zookeeper configuration not found. Skipping Zookeeper initialization.');
    return {};
  }

  console.log('Connecting to Zookeeper:', { zkHost, zkPath });

  return new Promise((resolve, reject) => {
    const client = zookeeper.createClient(zkHost);
    const timeout = setTimeout(() => {
      client.close();
      reject(new Error('Zookeeper connection timeout'));
    }, 5000); // Reduced from 10 seconds to 5 seconds

    client.connect();

    client.once('connected', () => {
      clearTimeout(timeout);
      client.getData(zkPath, (err, data) => {
        if (err) {
          client.close();
          return reject(err);
        }
        try {
          console.log('Zookeeper Connected');
          const parsed = JSON.parse(data.toString());
          console.log("🚀 ~ loadZookeeperConfig ~ parsed:", parsed)
          for (const key in parsed) {
            process.env[key] = parsed[key];
          }
          client.close();
          resolve(parsed);
        } catch (e) {
          client.close();
          reject(new Error(`Invalid JSON in Zookeeper at ${zkPath}`));
        }
      });
    });

    client.on('error', (err) => {
      clearTimeout(timeout);
      client.close();
      reject(err);
    });
  });
}
