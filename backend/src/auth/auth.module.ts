import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { EmailOtp } from './email-otp.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, EmailOtp])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
