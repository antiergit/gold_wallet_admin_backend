import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsObject, IsDateString } from 'class-validator';

export class KafkaMessageDto {
  @ApiProperty({
    description: 'Unique message ID',
    example: 'msg_123456789',
  })
  @IsNotEmpty()
  @IsString()
  messageId: string;

  @ApiProperty({
    description: 'Event type',
    example: 'user.created',
  })
  @IsNotEmpty()
  @IsString()
  eventType: string;

  @ApiProperty({
    description: 'Timestamp when the event occurred',
    example: '2024-01-15T10:30:00Z',
  })
  @IsNotEmpty()
  @IsString()
  timestamp: string;

  @ApiProperty({
    description: 'Source service that generated the event',
    example: 'gold-pay-admin',
  })
  @IsNotEmpty()
  @IsString()
  source: string;

  @ApiProperty({
    description: 'Event data payload',
    example: { userId: 123, email: 'user@example.com' },
  })
  @IsNotEmpty()
  @IsObject()
  data: Record<string, any>;

  @ApiProperty({
    description: 'Additional metadata',
    required: false,
    example: { correlationId: 'corr_123', sessionId: 'sess_456' },
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UserCreatedEventDto {
  @ApiProperty({
    description: 'User ID',
    example: 123,
  })
  userId: number;

  @ApiProperty({
    description: 'User email',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'User name',
    example: 'John Doe',
  })
  userName: string;

  @ApiProperty({
    description: 'User creation timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: string;
}

export class TransactionCreatedEventDto {
  @ApiProperty({
    description: 'Transaction ID',
    example: 'tx_123456789',
  })
  transactionId: string;

  @ApiProperty({
    description: 'User ID',
    example: 123,
  })
  userId: number;

  @ApiProperty({
    description: 'Transaction type',
    example: 'buy',
  })
  type: string;

  @ApiProperty({
    description: 'Transaction amount',
    example: 100.50,
  })
  amount: number;

  @ApiProperty({
    description: 'Transaction status',
    example: 'pending',
  })
  status: string;

  @ApiProperty({
    description: 'Transaction creation timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: string;
}

export class NotificationSentEventDto {
  @ApiProperty({
    description: 'Notification ID',
    example: 'notif_123456789',
  })
  notificationId: string;

  @ApiProperty({
    description: 'User ID',
    example: 123,
  })
  userId: number;

  @ApiProperty({
    description: 'Notification type',
    example: 'push',
  })
  type: string;

  @ApiProperty({
    description: 'Notification title',
    example: 'Welcome to Gold Pay!',
  })
  title: string;

  @ApiProperty({
    description: 'Notification message',
    example: 'Your account has been created successfully.',
  })
  message: string;

  @ApiProperty({
    description: 'Notification sent timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  sentAt: string;
}

export class TokenAddedEventDto {
  @ApiProperty({
    description: 'Token ID',
    example: 456,
  })
  tokenId: number;

  @ApiProperty({
    description: 'Token name',
    example: 'Bitcoin',
  })
  tokenName: string;

  @ApiProperty({
    description: 'Token symbol',
    example: 'BTC',
  })
  tokenSymbol: string;

  @ApiProperty({
    description: 'Contract address',
    example: '0x1234567890abcdef',
  })
  contractAddress: string;

  @ApiProperty({
    description: 'Network ID',
    example: 1,
  })
  network: number;

  @ApiProperty({
    description: 'CMC ID',
    example: 1,
  })
  cmcId: number;

  @ApiProperty({
    description: 'Token creation timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: string;
}

export class AdminActivityEventDto {
  @ApiProperty({
    description: 'Admin ID',
    example: 789,
  })
  adminId: number;

  @ApiProperty({
    description: 'Admin email',
    example: 'admin@example.com',
  })
  adminEmail: string;

  @ApiProperty({
    description: 'Activity type',
    example: 'login',
  })
  activityType: string;

  @ApiProperty({
    description: 'Activity description',
    example: 'Admin logged in successfully',
  })
  description: string;

  @ApiProperty({
    description: 'IP address',
    example: '192.168.1.1',
  })
  ipAddress: string;

  @ApiProperty({
    description: 'User agent',
    example: 'Mozilla/5.0...',
  })
  userAgent: string;

  @ApiProperty({
    description: 'Activity timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  timestamp: string;
} 