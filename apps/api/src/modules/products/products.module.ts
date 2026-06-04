import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PrismaModule } from "../../prisma/prisma.module";
import { NotificationsModule } from "../notifications/notifications.module";
import { SearchModule } from "../search/search.module";
import { UploadModule } from "../upload/upload.module";
import { ProductsController } from "./products.controller";
import { ProductsService } from "./products.service";

@Module({ imports: [JwtModule.register({}), PrismaModule, UploadModule, SearchModule, NotificationsModule], controllers: [ProductsController], providers: [ProductsService] })
export class ProductsModule {}
