import { Injectable } from "@nestjs/common";
import { ProductCategory, ProductStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

export type DistanceBand = "500m" | "1km" | "3km" | "5km" | "10km" | "any";
export type ProductSort = "newest" | "cheapest" | "school-distance" | "seller-rating";

export type SearchProductsQuery = {
  query?: string;
  keyword?: string;
  category?: ProductCategory;
  minPrice?: string | number;
  maxPrice?: string | number;
  schoolId?: string;
  distanceBand?: DistanceBand;
  sortBy?: ProductSort;
  status?: ProductStatus;
  page?: string | number;
  limit?: string | number;
};

const bandMeters: Record<DistanceBand, number> = { "500m": 500, "1km": 1_000, "3km": 3_000, "5km": 5_000, "10km": 10_000, any: Number.POSITIVE_INFINITY };
const activeOnlyStatuses = [ProductStatus.active];

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: SearchProductsQuery) {
    const page = Math.max(Number(query.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(query.limit ?? 20), 1), 50);
    const keyword = (query.query ?? query.keyword)?.trim();
    const referenceSchool = query.schoolId ? await this.prisma.school.findUnique({ where: { id: query.schoolId } }) : null;
    const shouldDistanceFilter = Boolean(referenceSchool && query.distanceBand && query.distanceBand !== "any");
    const shouldDistanceSort = Boolean(referenceSchool && query.sortBy === "school-distance");

    const where: any = {
      status: query.status ?? { in: activeOnlyStatuses },
      category: query.category,
      price: {
        gte: query.minPrice === undefined ? undefined : Number(query.minPrice),
        lte: query.maxPrice === undefined ? undefined : Number(query.maxPrice)
      },
      OR: keyword ? [{ title: { contains: keyword, mode: "insensitive" } }, { description: { contains: keyword, mode: "insensitive" } }] : undefined
    };
    if (query.schoolId && !query.distanceBand) where.schoolId = query.schoolId;

    const orderBy = query.sortBy === "cheapest" ? [{ price: "asc" as const }, { createdAt: "desc" as const }] : [{ createdAt: "desc" as const }];
    const rows = await this.prisma.product.findMany({ where, include: { images: { orderBy: { order: "asc" as const } }, school: true, user: true }, orderBy });
    const withDistance = rows.map((product: any) => ({ product, distanceMeters: referenceSchool ? distanceMeters(referenceSchool, product.school) : null }));
    const filtered = shouldDistanceFilter ? withDistance.filter((entry) => entry.distanceMeters !== null && entry.distanceMeters <= bandMeters[query.distanceBand!]) : withDistance;
    const sorted = shouldDistanceSort
      ? filtered.sort((a, b) => (a.distanceMeters ?? Number.POSITIVE_INFINITY) - (b.distanceMeters ?? Number.POSITIVE_INFINITY) || b.product.createdAt.getTime() - a.product.createdAt.getTime())
      : query.sortBy === "seller-rating"
        ? filtered.sort((a, b) => b.product.createdAt.getTime() - a.product.createdAt.getTime())
        : filtered;
    const pageRows = sorted.slice((page - 1) * limit, page * limit);

    return {
      data: pageRows.map((entry) => this.toSearchResponse(entry.product, entry.distanceMeters)),
      pagination: { page, limit, total: sorted.length, totalPages: Math.ceil(sorted.length / limit) }
    };
  }

  private toSearchResponse(product: any, distanceMetersValue: number | null) {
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
      distanceMeters: distanceMetersValue === null ? undefined : Math.round(distanceMetersValue),
      images: (product.images ?? []).map((image: any) => ({ id: image.id, imageUrl: image.imageUrl, order: image.order })),
      school: product.school ? { id: product.school.id, name: product.school.name } : undefined,
      seller: product.user ? { id: product.user.id, nickname: product.user.nickname, avatarUrl: product.user.avatarUrl } : undefined
    };
  }
}

function distanceMeters(a: { coordinate_lat: number | null; coordinate_lng: number | null }, b: { coordinate_lat: number | null; coordinate_lng: number | null }) {
  if (a.coordinate_lat == null || a.coordinate_lng == null || b.coordinate_lat == null || b.coordinate_lng == null) return null;
  const radius = 6_371_000;
  const lat1 = toRadians(a.coordinate_lat);
  const lat2 = toRadians(b.coordinate_lat);
  const deltaLat = toRadians(b.coordinate_lat - a.coordinate_lat);
  const deltaLng = toRadians(b.coordinate_lng - a.coordinate_lng);
  const h = Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
