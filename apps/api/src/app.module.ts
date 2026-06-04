import { Module } from "@nestjs/common";
import { AuthModule } from "./modules/auth/auth.module";
import { OAuthModule } from "./modules/oauth/oauth.module";
import { SchoolsModule } from "./modules/schools/schools.module";
import { UsersModule } from "./modules/users/users.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({ imports: [PrismaModule, SchoolsModule, UsersModule, AuthModule, OAuthModule] })
export class AppModule {}
