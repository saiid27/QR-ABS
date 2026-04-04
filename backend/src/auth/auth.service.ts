import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { User } from '../users/user.entity';
import { EmailOtp } from './email-otp.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(EmailOtp)
    private readonly otpRepo: Repository<EmailOtp>,
  ) {}

  async validateLogin(email: string, password: string) {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) {
      return { ok: false, reason: 'not_found' as const };
    }

    if (user.status !== 'approved') {
      return { ok: false, reason: user.status as 'pending' | 'rejected' };
    }

    if (user.passwordHash !== password) {
      return { ok: false, reason: 'invalid' as const };
    }

    return {
      ok: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }

  async register(payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    jobTitle?: string;
  }) {
    const existing = await this.usersRepo.findOne({
      where: { email: payload.email },
    });
    if (existing) {
      return { ok: false, reason: 'email_exists' as const };
    }

    const user = this.usersRepo.create({
      fullName: payload.fullName,
      email: payload.email,
      passwordHash: payload.password,
      phone: payload.phone,
      jobTitle: payload.jobTitle,
      role: 'worker',
      status: 'pending',
    });
    await this.usersRepo.save(user);

    return { ok: true };
  }

  async changePassword(payload: {
    email: string;
    oldPassword: string;
    newPassword: string;
  }) {
    const user = await this.usersRepo.findOne({ where: { email: payload.email } });
    if (!user) return { ok: false, reason: 'not_found' as const };
    if (user.passwordHash !== payload.oldPassword) {
      return { ok: false, reason: 'invalid' as const };
    }
    user.passwordHash = payload.newPassword;
    await this.usersRepo.save(user);
    return { ok: true };
  }

  async requestEmailOtp(email: string, purpose: 'login' | 'register' | 'reset' = 'login') {
    if (!email) return { ok: false, reason: 'email_required' as const };
    const user = await this.usersRepo.findOne({ where: { email } });
    if (purpose === 'register') {
      if (user) return { ok: false, reason: 'email_exists' as const };
    } else {
      if (!user) return { ok: false, reason: 'not_found' as const };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const entry = this.otpRepo.create({
      email,
      code,
      expiresAt,
      used: false,
    });
    await this.otpRepo.save(entry);

    await this.sendOtpEmail(email, code);
    return { ok: true };
  }

  async verifyEmailOtp(email: string, code: string) {
    if (!email || !code) return { ok: false, reason: 'invalid' as const };
    const otp = await this.otpRepo.findOne({
      where: { email, code, used: false },
      order: { id: 'DESC' },
    });
    if (!otp) return { ok: false, reason: 'invalid' as const };
    if (otp.expiresAt.getTime() < Date.now()) {
      return { ok: false, reason: 'expired' as const };
    }
    otp.used = true;
    await this.otpRepo.save(otp);
    return { ok: true };
  }

  private async sendOtpEmail(email: string, code: string) {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || user;

    if (!host || !user || !pass) {
      throw new Error('SMTP not configured');
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: email,
      subject: 'Votre code OTP',
      text: `Votre code OTP est : ${code}`,
    });
  }
}
