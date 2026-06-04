import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ProductStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

const favoriteInclude = {
  product: { include: { images: { orderBy: { order: "asc" as const } }, user: true, school: true } },
  seller: { include: { school: true } }
};

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async favoriteProduct(userId: string, productId: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId }, select: { id: true, status: true } });
    if (!product) throw new NotFoundException("Product not found");
    if (product.status !== ProductStatus.active) throw new BadRequestException("Only active products can be favorited");
    const existing = await this.prisma.favorite.findFirst({ where: { userId, productId }, include: favoriteInclude });
    if (existing) return this.toFavoriteResponse(existing);
    const favorite = await this.prisma.favorite.create({ data: { userId, productId }, include: favoriteInclude });
    return this.toFavoriteResponse(favorite);
  }

  async unfavoriteProduct(userId: string, productId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, productId } });
    return { ok: true };
  }

  async favoriteSeller(userId: string, sellerId: string) {
    if (userId === sellerId) throw new BadRequestException("Cannot favorite yourself");
    const seller = await this.prisma.user.findUnique({ where: { id: sellerId }, select: { id: true, isBlocked: true } });
    if (!seller || seller.isBlocked) throw new NotFoundException("Seller not found");
    const existing = await this.prisma.favorite.findFirst({ where: { userId, sellerId }, include: favoriteInclude });
    if (existing) return this.toFavoriteResponse(existing);
    const favorite = await this.prisma.favorite.create({ data: { userId, sellerId }, include: favoriteInclude });
    return this.toFavoriteResponse(favorite);
  }

  async unfavoriteSeller(userId: string, sellerId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, sellerId } });
    return { ok: true };
  }

  async list(userId: string) {
    const rows = await this.prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, include: favoriteInclude });
    return { data: rows.map((row: any) => this.toFavoriteResponse(row)) };
  }

  private toFavoriteResponse(favorite: any) {
    return {
      id: favorite.id,
      type: favorite.productId ? "product" : "seller",
      createdAt: favorite.createdAt,
      product: favorite.product
        ? {
            id: favorite.product.id,
            title: favorite.product.title,
            description: favorite.product.description,
            price: Number(favorite.product.price),
            category: favorite.product.category,
            status: favorite.product.status,
            schoolId: favorite.product.schoolId,
            sellerId: favorite.product.userId,
            createdAt: favorite.product.createdAt,
            updatedAt: favorite.product.updatedAt,
            images: (favorite.product.images ?? []).map((image: any) => ({ id: image.id, imageUrl: image.imageUrl, order: image.order })),
            school: favorite.product.school ? { id: favorite.product.school.id, name: favorite.product.school.name } : undefined,
            seller: favorite.product.user ? { id: favorite.product.user.id, nickname: favorite.product.user.nickname, avatarUrl: favorite.product.user.avatarUrl } : undefined
          }
        : undefined,
      seller: favorite.seller
        ? {
            id: favorite.seller.id,
            nickname: favorite.seller.nickname,
            avatarUrl: favorite.seller.avatarUrl,
            school: favorite.seller.school ? { id: favorite.seller.school.id, name: favorite.seller.school.name } : undefined,
            createdAt: favorite.seller.createdAt
          }
        : undefined
    };
  }
}
