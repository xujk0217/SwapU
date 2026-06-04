import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../../prisma/prisma.module";
import { FakePushService } from "./fake-push.service";
import { NotificationsController } from "./notifications.controller";
import { NotificationsService } from "./notifications.service";

@Module({ imports: [JwtModule.register({}), PrismaModule], controllers: [NotificationsController], providers: [NotificationsService, FakePushService], exports: [NotificationsService] })
export class NotificationsModule {}
