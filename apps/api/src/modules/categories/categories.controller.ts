import { Controller, Get } from "@nestjs/common";
import { ProductCategory } from "@prisma/client";

@Controller("categories")
export class CategoriesController {
  @Get()
  list() {
    return [
      { id: ProductCategory.textbooks, label: "教材" },
      { id: ProductCategory.electronics, label: "電子產品" },
      { id: ProductCategory.furniture, label: "家具" },
      { id: ProductCategory.clothing, label: "服飾" },
      { id: ProductCategory.sports, label: "運動" },
      { id: ProductCategory.tickets, label: "票券" },
      { id: ProductCategory.dorm, label: "宿舍" },
      { id: ProductCategory.other, label: "其他" }
    ];
  }
}
