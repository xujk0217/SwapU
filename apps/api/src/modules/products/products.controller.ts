import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { Admin } from "../../common/decorators/admin.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import type { AuthUser } from "../../common/auth.types";
import type { SearchProductsQuery } from "../search/search.service";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: SearchProductsQuery) {
    return this.products.list(query);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.products.findOne(id);
  }

  @Verified()
  @Post()
  create(@Body() body: Parameters<ProductsService["create"]>[0], @CurrentUser() user: AuthUser) {
    return this.products.create(body, user);
  }

  @Verified()
  @Patch(":id")
  update(@Param("id") id: string, @Body() body: Parameters<ProductsService["update"]>[1], @CurrentUser() user: AuthUser) {
    return this.products.update(id, body, user);
  }

  @Verified()
  @Delete(":id")
  delete(@Param("id") id: string, @CurrentUser() user: AuthUser) {
    return this.products.delete(id, user);
  }

  @Admin()
  @Patch(":id/takedown")
  takedown(@Param("id") id: string, @Body("reason") reason: string | undefined, @CurrentUser() user: AuthUser) {
    return this.products.takedown(id, user, reason);
  }

  @Verified()
  @Post(":id/images")
  appendImages(@Param("id") id: string, @Body("imageKeys") imageKeys: string[] = [], @CurrentUser() user: AuthUser) {
    return this.products.appendImages(id, imageKeys, user);
  }
}
