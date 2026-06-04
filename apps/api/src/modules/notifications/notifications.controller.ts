import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { Auth } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { NotificationsService } from "./notifications.service";
import type { RegisterDeviceBody } from "./notifications.types";

@Auth()
@Controller("notifications")
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: { cursor?: string; limit?: string }) {
    return this.notifications.list(user.id, query);
  }

  @Patch(":id/read")
  markRead(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.notifications.markRead(user.id, id);
  }

  @Post("register-device")
  registerDevice(@CurrentUser() user: AuthUser, @Body() body: RegisterDeviceBody) {
    return this.notifications.registerDevice(user.id, body);
  }
}
