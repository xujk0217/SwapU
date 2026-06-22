import { apiClient } from "./client";

export type ProductImage = { id: string; imageUrl: string; order: number };
export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  status: string;
  school?: { id: string; name: string };
  seller?: { id: string; nickname?: string | null; avatarUrl?: string | null };
  images: ProductImage[];
};

export type ProductSearchResponse = {
  data: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export type Category = { id: string; label: string };

export type CreateProductInput = {
  title: string;
  description: string;
  price: string;
  category: string;
  imageKeys: string[];
};

export type UploadImageInput = { uri: string; name: string; type: string };
export type UploadImageResponse = { key: string; url: string };

export type ProductFilters = {
  query?: string;
  category?: string;
  page?: number;
  limit?: number;
};

export function listProducts(filters: ProductFilters = {}): Promise<ProductSearchResponse> {
  const params = new URLSearchParams();
  if (filters.query?.trim()) params.set("query", filters.query.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  const suffix = params.toString() ? `?${params.toString()}` : "";
  return apiClient.request<ProductSearchResponse>(`/products${suffix}`, { auth: false });
}

export function getProduct(productId: string): Promise<Product> {
  return apiClient.request<Product>(`/products/${productId}`, { auth: false });
}

export function listCategories(): Promise<Category[]> {
  return apiClient.request<Category[]>("/categories", { auth: false });
}

export function createProduct(input: CreateProductInput): Promise<Product> {
  return apiClient.request<Product>("/products", { method: "POST", body: JSON.stringify(input) });
}

export function uploadProductImage(file: UploadImageInput): Promise<UploadImageResponse> {
  const form = new FormData();
  form.append("file", file as unknown as Blob);
  return apiClient.request<UploadImageResponse>("/upload/image?purpose=products", { method: "POST", body: form });
}
