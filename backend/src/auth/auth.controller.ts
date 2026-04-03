import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    const result = await this.authService.validateLogin(
      body.email?.trim(),
      body.password,
    );

    if (!result.ok) {
      return { ok: false, reason: result.reason };
    }

    return { ok: true, user: result.data };
  }

  @Post('register')
  async register(@Body() body: RegisterDto) {
    const result = await this.authService.register({
      fullName: body.fullName?.trim(),
      email: body.email?.trim(),
      password: body.password,
      phone: body.phone?.trim(),
      jobTitle: body.jobTitle?.trim(),
    });

    if (!result.ok) {
      return { ok: false, reason: result.reason };
    }

    return { ok: true };
  }

  @Post('change-password')
  async changePassword(@Body() body: ChangePasswordDto) {
    const result = await this.authService.changePassword({
      email: body.email?.trim(),
      oldPassword: body.oldPassword,
      newPassword: body.newPassword,
    });

    if (!result.ok) {
      return { ok: false, reason: result.reason };
    }

    return { ok: true };
  }

  @Post('request-otp')
  async requestOtp(@Body() body: { email: string }) {
    const result = await this.authService.requestEmailOtp(
      body.email?.trim(),
    );
    if (!result.ok) return { ok: false, reason: result.reason };
    return { ok: true };
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: { email: string; code: string }) {
    const result = await this.authService.verifyEmailOtp(
      body.email?.trim(),
      body.code?.trim(),
    );
    if (!result.ok) return { ok: false, reason: result.reason };
    return { ok: true };
  }
}
