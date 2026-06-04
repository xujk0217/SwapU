import { Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { Auth } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import type { AuthUser } from "../../common/auth.types";
import { FavoritesService } from "./favorites.service";

@Auth()
@Verified()
@Controller("favorites")
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  @Post("products/:id")
  favoriteProduct(@CurrentUser() user: AuthUser, @Param("id") productId: string) {
    return this.favorites.favoriteProduct(user.id, productId);
  }

  @Delete("products/:id")
  unfavoriteProduct(@CurrentUser() user: AuthUser, @Param("id") productId: string) {
    return this.favorites.unfavoriteProduct(user.id, productId);
  }

  @Post("sellers/:id")
  favoriteSeller(@CurrentUser() user: AuthUser, @Param("id") sellerId: string) {
    return this.favorites.favoriteSeller(user.id, sellerId);
  }

  @Delete("sellers/:id")
  unfavoriteSeller(@CurrentUser() user: AuthUser, @Param("id") sellerId: string) {
    return this.favorites.unfavoriteSeller(user.id, sellerId);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.favorites.list(user.id);
  }
}
