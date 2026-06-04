import { BadRequestException, Injectable } from "@nestjs/common";
import { ProductCategory } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { UploadService } from "../upload/upload.service";

type CreateProductBody = {
  userId: string;
  schoolId: string;
  title: string;
  description: string;
  price: string | number;
  category: ProductCategory;
  imageKeys?: string[];
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadService
  ) {}

  async create(body: CreateProductBody) {
    const imageKeys = body.imageKeys ?? [];
    try {
      this.assertProductImageLimit(imageKeys.length);
      const uploadRows = await this.prisma.upload.findMany({ where: { key: { in: imageKeys } }, select: { key: true, url: true } });
      if (uploadRows.length !== imageKeys.length) throw new BadRequestException("Every product image must reference an upload");
      const product = await this.prisma.product.create({
        data: {
          userId: body.userId,
          schoolId: body.schoolId,
          title: body.title,
          description: body.description,
          price: body.price,
          category: body.category,
          images: { create: uploadRows.map((upload, order) => ({ imageUrl: upload.url, order })) }
        },
        include: { images: true }
      });
      await this.uploads.markUsedByKeys(imageKeys);
      return product;
    } catch (error) {
      await this.uploads.cleanupKeys(imageKeys);
      throw error;
    }
  }

  async appendImages(productId: string, imageKeys: string[]) {
    try {
      const existing = await this.prisma.productImage.count({ where: { productId } });
      this.assertProductImageLimit(existing + imageKeys.length);
      const uploadRows = await this.prisma.upload.findMany({ where: { key: { in: imageKeys } }, select: { key: true, url: true } });
      if (uploadRows.length !== imageKeys.length) throw new BadRequestException("Every product image must reference an upload");
      await this.prisma.productImage.createMany({ data: uploadRows.map((upload, index) => ({ productId, imageUrl: upload.url, order: existing + index })) });
      await this.uploads.markUsedByKeys(imageKeys);
      return { count: existing + imageKeys.length };
    } catch (error) {
      await this.uploads.cleanupKeys(imageKeys);
      throw error;
    }
  }

  private assertProductImageLimit(count: number): void {
    if (count > 10) throw new BadRequestException("Products can have at most 10 images");
  }
}
