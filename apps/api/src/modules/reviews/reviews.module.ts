import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../../prisma/prisma.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { UsersModule } from "../users/users.module";
import { ReviewsController } from "./reviews.controller";
import { ReviewsService } from "./reviews.service";

@Module({ imports: [JwtModule.register({}), PrismaModule, UsersModule, NotificationsModule], controllers: [ReviewsController], providers: [ReviewsService] })
export class ReviewsModule {}
