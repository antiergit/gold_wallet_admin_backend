import * as CryptoJS from 'crypto-js';
import * as CM from 'src/constants';
import * as crypto from 'crypto';
import { EM } from 'src/constants';
type TimePeriod =
  (typeof CM.STATUS.TIME_PERIOD)[keyof typeof CM.STATUS.TIME_PERIOD];

export const encryptCipher = async (data: any) => {
  const encryptionKey: any = EM.ENCDECRYPT_KEY;
  return CryptoJS.AES.encrypt(JSON.stringify(data), encryptionKey).toString();
};

export const decryptCipher = (data: string) => {
  const reqEncKey: any = EM.ENCDECRYPT_KEY;
  const parsedToken = JSON.parse(
    CryptoJS.AES.decrypt(data, reqEncKey).toString(CryptoJS.enc.Utf8),
  );
  return parsedToken;
};

export const generateOtp = async (): Promise<string> => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateStrongPassword = (length = 16): string => {
  return crypto.randomBytes(length).toString('base64').slice(0, length);
};

export function getTimePeriodStartDate(timePeriod: TimePeriod): Date | null {
  const now = new Date();
  switch (timePeriod) {
    case CM.STATUS.TIME_PERIOD.TWENTY_FOUR_HOURS:
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
    case CM.STATUS.TIME_PERIOD.YESTERDAY:
      return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    case CM.STATUS.TIME_PERIOD.ONE_WEEK:
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case CM.STATUS.TIME_PERIOD.ONE_MONTH:
      return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    case CM.STATUS.TIME_PERIOD.THREE_MONTHS:
      return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    case CM.STATUS.TIME_PERIOD.SIX_MONTHS:
      return new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
    case CM.STATUS.TIME_PERIOD.ONE_YEAR:
      return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    default:
      return null;
  }
}

export function getTransactionCondition(
  transactionCount?: string,
): string | null {
  if (!transactionCount) return null;

  switch (transactionCount) {
    case CM.STATUS.TRANSACTION_COUNT.ZERO:
      return '= 0';
    case CM.STATUS.TRANSACTION_COUNT.ONE:
      return `= 1`;
    case CM.STATUS.TRANSACTION_COUNT.FIVE:
      return `BETWEEN 2 AND 5`;
    case CM.STATUS.TRANSACTION_COUNT.TEN:
      return `BETWEEN 6 AND 10`;
    case CM.STATUS.TRANSACTION_COUNT.TEN_PLUS:
      return `> 10`;
    default:
      return null;
  }
}
