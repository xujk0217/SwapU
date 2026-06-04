import { Module } from "@nestjs/common";
import { AuthModule } from "./modules/auth/auth.module";
import { ChatsModule } from "./modules/chats/chats.module";
import { OAuthModule } from "./modules/oauth/oauth.module";
import { ProductsModule } from "./modules/products/products.module";
import { SchoolsModule } from "./modules/schools/schools.module";
import { UploadModule } from "./modules/upload/upload.module";
import { UsersModule } from "./modules/users/users.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({ imports: [PrismaModule, SchoolsModule, UsersModule, AuthModule, OAuthModule, UploadModule, ProductsModule, ChatsModule] })
export class AppModule {}
