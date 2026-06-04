import { Injectable } from "@nestjs/common";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, normalize } from "node:path";
import { StorageAdapter, StoredObject } from "./storage.adapter";

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private readonly root = process.env.UPLOAD_LOCAL_ROOT ?? "/tmp/swapu-uploads";
  private readonly publicBaseUrl = process.env.UPLOAD_PUBLIC_BASE_URL ?? "http://localhost:3001/uploads";

  async save(params: { key: string; buffer: Buffer; mimeType: string }): Promise<StoredObject> {
    const path = this.resolveSafePath(params.key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, params.buffer);
    return { key: params.key, url: `${this.publicBaseUrl}/${params.key}` };
  }

  async delete(key: string): Promise<void> {
    await rm(this.resolveSafePath(key), { force: true });
  }

  private resolveSafePath(key: string): string {
    const path = normalize(join(this.root, key));
    const root = normalize(this.root);
    if (!path.startsWith(root)) throw new Error("Invalid upload key");
    return path;
  }
}
