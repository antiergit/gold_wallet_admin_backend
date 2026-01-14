import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';

@Injectable()
export class S3Service {
  constructor() {
    AWS.config.update({
      accessKeyId: process.env.S3_ACCESS_ID,
      secretAccessKey: process.env.S3_SECRET_KEY,
    });
  }

  async uploadFileToS3Bucket(file: any, folder: string): Promise<any> {
    const newDate = new Date();
    const timestamp = newDate.getTime();
    const fileName = file.originalname;

    const extSplit = `.${fileName.split('.').pop()}`;

    return new Promise(async (resolve, reject) => {
      const NewFileName = `${folder}/${timestamp}${extSplit}`;

      const params = {
        Bucket: process.env.S3_BUCKET,
        Key: NewFileName,
        Body: file.buffer,
        ACL: 'public-read',
        ContentType: file['mimetype'],
      };

      const s3 = new AWS.S3();
      s3.upload(params, (error: any, data: any) => {
        if (error) reject(error);
        resolve(data);
      });
    });
  }

  async onlyFileToS3Bucket(
    file: any,
    newDate: any,
    type: string,
  ): Promise<any> {
    return new Promise(async (resolve, reject) => {
      const bucketName: any = 'stage-notebuyer';

      const ext = file.originalname.split('.')[1];
      const fileName = `${newDate}-${type}.${ext}`;

      const params = {
        Bucket: bucketName,
        Key: fileName,
        Body: file.buffer,
        ACL: 'public-read',
        ContentType: file['mimetype'],
      };

      const s3 = new AWS.S3();
      s3.upload(params, (error: any, data: any) => {
        if (error) reject(error);
        resolve(data);
      });
    });
  }
}
