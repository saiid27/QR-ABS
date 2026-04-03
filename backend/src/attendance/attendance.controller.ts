import { Body, Controller, Get, Post } from '@nestjs/common';
import { AttendanceService } from './attendance.service';

@Controller()
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('qr/today')
  async todayQr() {
    const token = await this.attendanceService.getTodayToken();
    return { ok: true, token: token.token, validDate: token.validDate };
  }

  @Post('attendance/scan')
  async scan(@Body() body: { email: string; token: string }) {
    const result = await this.attendanceService.scan(
      body.email?.trim(),
      body.token,
    );
    if (!result.ok) return { ok: false, reason: result.reason };
    return { ok: true, already: result.already ?? false };
  }
}
