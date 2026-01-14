import BulkTransfer from '../../common/databases/mysql/entities/bulk_transfer.entity';
import BulkTransferItems from '../../common/databases/mysql/entities/bulk_transfer_items.entity';
import {
  BULK_TRANSFER_REPOSITORY,
  BULK_TRANSFER_ITEMS_REPOSITORY,
} from 'src/constants';

export const BulkTransferProviders = [
  {
    provide: BULK_TRANSFER_REPOSITORY,
    useValue: BulkTransfer,
  },
  {
    provide: BULK_TRANSFER_ITEMS_REPOSITORY,
    useValue: BulkTransferItems,
  },
];
