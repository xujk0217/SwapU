import { Module } from "@nestjs/common";
import { AuthModule } from "./modules/auth/auth.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { ChatModule } from "./modules/chat/chat.module";
import { FavoritesModule } from "./modules/favorites/favorites.module";
import { OAuthModule } from "./modules/oauth/oauth.module";
import { ProductsModule } from "./modules/products/products.module";
import { SearchModule } from "./modules/search/search.module";
import { SchoolsModule } from "./modules/schools/schools.module";
import { UploadModule } from "./modules/upload/upload.module";
import { UsersModule } from "./modules/users/users.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({ imports: [PrismaModule, SchoolsModule, UsersModule, AuthModule, OAuthModule, UploadModule, SearchModule, CategoriesModule, ProductsModule, ChatModule, FavoritesModule] })
export class AppModule {}
