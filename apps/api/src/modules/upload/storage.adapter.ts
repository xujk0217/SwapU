export type UploadPurpose = "products" | "chats";

export type StoredObject = {
  key: string;
  url: string;
};

export type StorageAdapter = {
  save(params: { key: string; buffer: Buffer; mimeType: string }): Promise<StoredObject>;
  delete(key: string): Promise<void>;
};

export const STORAGE_ADAPTER = Symbol("STORAGE_ADAPTER");

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
