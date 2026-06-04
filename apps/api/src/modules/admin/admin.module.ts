import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../../prisma/prisma.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";

@Module({ imports: [JwtModule.register({}), PrismaModule, NotificationsModule], controllers: [AdminController], providers: [AdminService], exports: [AdminService] })
export class AdminModule {}
