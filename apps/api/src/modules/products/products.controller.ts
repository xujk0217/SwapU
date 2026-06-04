import { Body, Controller, Param, Post } from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Post()
  create(@Body() body: Parameters<ProductsService["create"]>[0]) {
    return this.products.create(body);
  }

  @Post(":id/images")
  appendImages(@Param("id") id: string, @Body("imageKeys") imageKeys: string[] = []) {
    return this.products.appendImages(id, imageKeys);
  }
}
