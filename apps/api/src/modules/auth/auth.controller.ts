import { Body, Controller, Get, Patch, Post } from "@nestjs/common";
import { Auth } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import type { AuthUser } from "../../common/auth.types";
import type { UpdateMeBody } from "../users/users.service";
import { AuthService } from "./auth.service";
import { LoginDto, LogoutDto, RefreshDto, RegisterDto, VerifyEmailDto } from "./dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post("verify-email")
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.auth.verifyEmail(dto);
  }

  @Post("login")
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Post("refresh")
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto);
  }

  @Post("logout")
  logout(@Body() dto: LogoutDto) {
    return this.auth.logout(dto);
  }

  @Auth()
  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  @Auth()
  @Verified()
  @Patch("me")
  updateMe(@CurrentUser() user: AuthUser, @Body() body: UpdateMeBody) {
    return this.auth.updateMe(user.id, body);
  }
}
