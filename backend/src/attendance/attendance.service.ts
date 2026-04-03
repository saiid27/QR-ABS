import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './attendance.entity';
import { User } from '../users/user.entity';
import { QrToken } from '../qr/qr-token.entity';
import { createHash } from 'crypto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(QrToken)
    private readonly qrRepo: Repository<QrToken>,
  ) {}

  async getTodayToken() {
    const today = new Date().toISOString().slice(0, 10);
    let tokenRow = await this.qrRepo.findOne({ where: { validDate: today } });
    if (!tokenRow) {
      const secret = process.env.QR_SECRET ?? 'presence-secret';
      const token = createHash('sha256')
        .update(`${today}:${secret}`)
        .digest('hex')
        .slice(0, 16);
      const expiresAt = new Date();
      expiresAt.setHours(23, 59, 59, 999);
      tokenRow = await this.qrRepo.save(
        this.qrRepo.create({
          token,
          validDate: today,
          expiresAt,
        }),
      );
    }
    return tokenRow;
  }

  async scan(email: string, token: string) {
    const user = await this.usersRepo.findOne({ where: { email } });
    if (!user) return { ok: false, reason: 'not_found' as const };
    if (user.status !== 'approved') {
      return { ok: false, reason: user.status as 'pending' | 'rejected' };
    }

    const today = new Date().toISOString().slice(0, 10);
    const tokenRow = await this.qrRepo.findOne({
      where: { validDate: today, token },
    });
    if (!tokenRow) return { ok: false, reason: 'invalid_qr' as const };

    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    const existing = await this.attendanceRepo.findOne({
      where: { userId: user.id, attendDate: today },
    });
    if (existing) {
      return { ok: true, already: true };
    }

    await this.attendanceRepo.save(
      this.attendanceRepo.create({
        userId: user.id,
        attendDate: today,
        attendTime: time,
        status: 'present',
      }),
    );
    return { ok: true, already: false };
  }
}
