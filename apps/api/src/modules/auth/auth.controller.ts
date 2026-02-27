import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { RequestResetDto } from './dto/request-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@ApiTags('auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() data: LoginDto, @Req() req: any) {
    return this.authService.login(data, req.requestId);
  }

  @Public()
  @Post('refresh')
  refresh(@Body() data: RefreshDto) {
    return this.authService.refresh(data);
  }

  @ApiBearerAuth()
  @Post('logout')
  logout(@CurrentUser() user: any, @Body() data: Partial<RefreshDto>, @Req() req: any) {
    return this.authService.logout(user.sub, data.refreshToken, req.requestId);
  }

  @Public()
  @Post('request-reset')
  requestReset(@Body() data: RequestResetDto) {
    return this.authService.requestPasswordReset(data);
  }

  @Public()
  @Post('reset-password')
  reset(@Body() data: ResetPasswordDto) {
    return this.authService.resetPassword(data);
  }

  @ApiBearerAuth()
  @Post('change-password')
  changePassword(@CurrentUser() user: any, @Body() data: ChangePasswordDto) {
    return this.authService.changePassword(user.sub, data);
  }
}
