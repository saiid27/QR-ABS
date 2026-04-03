import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Attendance } from './attendance.entity';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { User } from '../users/user.entity';
import { QrToken } from '../qr/qr-token.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Attendance, User, QrToken])],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}
