import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ProductCategory, ProductStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { NotificationsService } from "../notifications/notifications.service";
import { UploadService } from "../upload/upload.service";
import { SearchProductsQuery, SearchService } from "../search/search.service";

type CreateProductBody = {
  userId?: string;
  schoolId?: string;
  title: string;
  description: string;
  price: string | number;
  category: ProductCategory;
  imageKeys?: string[];
};

type Actor = { id: string; schoolId: string; isAdmin?: boolean };
type UpdateProductBody = Partial<Pick<CreateProductBody, "title" | "description" | "price" | "category">> & { status?: ProductStatus };

const productInclude = { images: { orderBy: { order: "asc" as const } }, school: true, user: true };

const allowedTransitions: Record<ProductStatus, ProductStatus[]> = {
  active: [ProductStatus.reserved, ProductStatus.delisted],
  reserved: [ProductStatus.active, ProductStatus.sold, ProductStatus.delisted],
  sold: [ProductStatus.completed],
  completed: [],
  delisted: []
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploads: UploadService,
    private readonly searchService: SearchService,
    private readonly notifications: NotificationsService
  ) {}

  async create(body: CreateProductBody, actor?: Actor) {
    const imageKeys = body.imageKeys ?? [];
    try {
      this.assertProductImageLimit(imageKeys.length);
      const uploadRows = await this.prisma.upload.findMany({ where: { key: { in: imageKeys } }, select: { key: true, url: true } });
      if (uploadRows.length !== imageKeys.length) throw new BadRequestException("Every product image must reference an upload");
      const product = await this.prisma.product.create({
        data: {
          userId: actor?.id ?? body.userId!,
          schoolId: actor?.schoolId ?? body.schoolId!,
          title: body.title,
          description: body.description,
          price: body.price,
          category: body.category,
          images: { create: uploadRows.map((upload, order) => ({ imageUrl: upload.url, order })) }
        },
        include: productInclude
      });
      await this.uploads.markUsedByKeys(imageKeys);
      return this.toProductResponse(product);
    } catch (error) {
      await this.uploads.cleanupKeys(imageKeys);
      throw error;
    }
  }

  async list(query: SearchProductsQuery) {
    return this.searchService.search(query);
  }

  async findOne(productId: string) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, status: ProductStatus.active }, include: productInclude });
    if (!product) throw new NotFoundException("Product not found");
    return this.toProductResponse(product);
  }

  async update(productId: string, body: UpdateProductBody, actor: Actor) {
    const product = await this.getExisting(productId);
    this.assertSeller(product, actor);
    const nextStatus = body.status;
    if (nextStatus && nextStatus !== product.status) this.assertTransition(product.status, nextStatus);
    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: { title: body.title, description: body.description, price: body.price, category: body.category, status: nextStatus },
      include: productInclude
    });
    if (body.price !== undefined && Number(body.price) < Number(product.price)) await this.notifyFavoritersOfPriceDrop(product, Number(body.price));
    return this.toProductResponse(updated);
  }

  async delete(productId: string, actor: Actor) {
    const product = await this.getExisting(productId);
    this.assertSeller(product, actor);
    if (product.status !== ProductStatus.active && product.status !== ProductStatus.reserved) throw new ConflictException("Only active or reserved products can be delisted");
    const updated = await this.prisma.product.update({ where: { id: productId }, data: { status: ProductStatus.delisted }, include: productInclude });
    return this.toProductResponse(updated);
  }

  async takedown(productId: string, admin: Actor, reason?: string) {
    const product = await this.getExisting(productId);
    const updated = await this.prisma.product.update({ where: { id: productId }, data: { status: ProductStatus.delisted }, include: productInclude });
    if (this.prisma.adminAuditLog?.create) {
      await this.prisma.adminAuditLog.create({ data: { adminId: admin.id, action: "product_takedown", targetType: "product", targetId: product.id, reason: reason ?? "admin takedown" } });
    }
    return this.toProductResponse(updated);
  }

  async appendImages(productId: string, imageKeys: string[], actor?: Actor) {
    try {
      const product = await this.getExisting(productId);
      if (actor) this.assertSeller(product, actor);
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

  private async getExisting(productId: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException("Product not found");
    return product;
  }

  private async notifyFavoritersOfPriceDrop(product: { id: string; title: string; price: any; userId: string }, newPrice: number) {
    if (!(this.prisma as any).favorite?.findMany) return;
    const favorites = await this.prisma.favorite.findMany({ where: { productId: product.id }, select: { userId: true } });
    await Promise.all(favorites.filter((favorite: any) => favorite.userId !== product.userId).map((favorite: any) => this.notifications.notifyPriceDrop({ userId: favorite.userId, productId: product.id, productTitle: product.title, oldPrice: Number(product.price), newPrice })));
  }

  private assertSeller(product: { userId: string }, actor: Actor): void {
    if (!actor.isAdmin && product.userId !== actor.id) throw new ForbiddenException("Only the seller can modify this product");
  }

  private assertTransition(from: ProductStatus, to: ProductStatus): void {
    if (!allowedTransitions[from].includes(to)) throw new ConflictException(`Invalid product status transition: ${from} -> ${to}`);
  }

  toProductResponse(product: any) {
    return {
      id: product.id,
      title: product.title,
      description: product.description,
      price: Number(product.price),
      category: product.category,
      status: product.status,
      schoolId: product.schoolId,
      sellerId: product.userId,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
      images: (product.images ?? []).map((image: any) => ({ id: image.id, imageUrl: image.imageUrl, order: image.order })),
      school: product.school ? { id: product.school.id, name: product.school.name } : undefined,
      seller: product.user ? { id: product.user.id, nickname: product.user.nickname, avatarUrl: product.user.avatarUrl } : undefined
    };
  }
}
