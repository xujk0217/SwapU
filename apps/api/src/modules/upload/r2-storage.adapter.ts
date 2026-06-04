import { Injectable } from "@nestjs/common";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { StorageAdapter, StoredObject } from "./storage.adapter";

@Injectable()
export class R2StorageAdapter implements StorageAdapter {
  private readonly bucket = requiredEnv("R2_BUCKET");
  private readonly publicBaseUrl = requiredEnv("R2_PUBLIC_BASE_URL").replace(/\/$/, "");
  private readonly client = new S3Client({
    region: process.env.R2_REGION ?? "auto",
    endpoint: requiredEnv("R2_ENDPOINT"),
    credentials: {
      accessKeyId: requiredEnv("R2_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("R2_SECRET_ACCESS_KEY")
    }
  });

  async save(params: { key: string; buffer: Buffer; mimeType: string }): Promise<StoredObject> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: params.key,
        Body: params.buffer,
        ContentType: params.mimeType
      })
    );
    return { key: params.key, url: `${this.publicBaseUrl}/${params.key}` };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for R2 uploads`);
  return value;
}
