import { Test, TestingModule } from '@nestjs/testing';
import { ZookeeperService } from './zookeeper.service';

describe('ZookeeperService', () => {
  let service: ZookeeperService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ZookeeperService],
    }).compile();

    service = module.get<ZookeeperService>(ZookeeperService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('initialization', () => {
    it('should handle missing environment variables gracefully', async () => {
      // Mock environment variables
      const originalHost = process.env.ZOOKEEPER_HOST;
      const originalPath = process.env.ZOOKEEPER_PATH;
      
      delete process.env.ZOOKEEPER_HOST;
      delete process.env.ZOOKEEPER_PATH;

      // Should not throw error
      await expect(service.onModuleInit()).resolves.not.toThrow();

      // Restore environment variables
      if (originalHost) process.env.ZOOKEEPER_HOST = originalHost;
      if (originalPath) process.env.ZOOKEEPER_PATH = originalPath;
    });
  });

  describe('error handling', () => {
    it('should handle connection errors gracefully', async () => {
      // Set invalid host
      process.env.ZOOKEEPER_HOST = 'invalid-host:9999';
      process.env.ZOOKEEPER_PATH = '/test';

      // Should not throw error, just log warning
      await expect(service.onModuleInit()).resolves.not.toThrow();
    });
  });
}); 