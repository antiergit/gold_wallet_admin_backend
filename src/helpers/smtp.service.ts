import * as nodemailer from 'nodemailer';
import { EM } from '../constants';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = this.initSmtp();
  }

  private initSmtp(): nodemailer.Transporter {
    const smtpConfig = {
      host: EM.MAIL.HOST,
      port: EM.MAIL.PORT,
      secure: false,
      auth: {
        user: EM.MAIL.USERNAME,
        pass: EM.MAIL.PASSWORD,
      },
    };

    return nodemailer.createTransport(smtpConfig);
  }

  public async sendForgotPasswordMail(email: string, otp: string): Promise<void> {
    const mailOptions = {
      from: EM.MAIL.FROM,
      to: email,
      subject: 'Gold Pay Wallet Forgot Password OTP',
      text: `Your Gold Pay Wallet forgot password OTP is: ${otp}`,
      html: `<p>Your Gold Pay Wallet forgot password OTP is: <strong>${otp}</strong></p>`,
    };

    await this.transporter.sendMail(mailOptions);
  }

  public async sendMail(email: string, data: any, subject: string): Promise<void> {
    const mailOptions = {
      from: EM.MAIL.FROM,
      to: email,
      subject: subject,
      text: data.text,
      html: data.html,
    };
    await this.transporter.sendMail(mailOptions);

  }
}

export default new EmailService();
