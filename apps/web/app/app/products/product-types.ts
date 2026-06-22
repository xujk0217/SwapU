export type Category = {
  id: string;
  label: string;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  status: string;
  school?: { id: string; name: string };
  seller?: { id: string; nickname?: string | null; avatarUrl?: string | null };
  images: Array<{ id: string; imageUrl: string; order: number }>;
};

export type ProductSearchResponse = {
  data: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
