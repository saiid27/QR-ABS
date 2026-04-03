import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { AdminService } from './admin.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async users(@Query('status') status: 'pending' | 'approved' | 'rejected') {
    const data = await this.adminService.listByStatus(status ?? 'pending');
    return {
      ok: true,
      users: data.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        jobTitle: u.jobTitle,
        role: u.role,
        status: u.status,
      })),
    };
  }

  @Post('users/:id/approve')
  async approve(@Param('id') id: string) {
    await this.adminService.approve(Number(id));
    return { ok: true };
  }

  @Post('users/:id/reject')
  async reject(@Param('id') id: string) {
    await this.adminService.reject(Number(id));
    return { ok: true };
  }
}
