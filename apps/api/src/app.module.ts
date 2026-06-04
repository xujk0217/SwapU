import { Module } from "@nestjs/common";
import { AdminModule } from "./modules/admin/admin.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CategoriesModule } from "./modules/categories/categories.module";
import { ChatModule } from "./modules/chat/chat.module";
import { FavoritesModule } from "./modules/favorites/favorites.module";
import { HealthModule } from "./modules/health/health.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { OAuthModule } from "./modules/oauth/oauth.module";
import { ProductsModule } from "./modules/products/products.module";
import { ReportsModule } from "./modules/reports/reports.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { SearchModule } from "./modules/search/search.module";
import { SchoolsModule } from "./modules/schools/schools.module";
import { TransactionsModule } from "./modules/transactions/transactions.module";
import { UploadModule } from "./modules/upload/upload.module";
import { UsersModule } from "./modules/users/users.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({ imports: [PrismaModule, HealthModule, SchoolsModule, UsersModule, AuthModule, OAuthModule, UploadModule, SearchModule, CategoriesModule, ProductsModule, ChatModule, FavoritesModule, TransactionsModule, ReviewsModule, ReportsModule, AdminModule, NotificationsModule] })
export class AppModule {}
