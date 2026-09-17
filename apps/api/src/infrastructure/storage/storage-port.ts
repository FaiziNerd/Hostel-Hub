import fs from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "../../config/env.js";

export interface StoredObject {
  url: string;
  key: string;
}

export interface StoragePort {
  save(file: { buffer: Buffer; originalname: string; mimetype: string }, folder: string): Promise<StoredObject>;
  delete(key: string): Promise<void>;
}

function safeFileName(originalname: string): string {
  return `${Date.now()}-${originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}

export class LocalDiskStorage implements StoragePort {
  constructor(private readonly rootDir = env.UPLOAD_DIR) {}

  async save(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<StoredObject> {
    const safeName = safeFileName(file.originalname);
    const dir = path.join(this.rootDir, folder);
    await fs.mkdir(dir, { recursive: true });
    const fullPath = path.join(dir, safeName);
    await fs.writeFile(fullPath, file.buffer);
    const key = path.posix.join(folder, safeName);
    const relative = `/uploads/${key}`;
    const base = env.PUBLIC_BASE_URL?.replace(/\/$/, "");
    return { key, url: base ? `${base}${relative}` : relative };
  }

  async delete(key: string): Promise<void> {
    const root = path.resolve(this.rootDir);
    const target = path.resolve(root, key);
    if (target !== root && !target.startsWith(`${root}${path.sep}`)) {
      throw new Error("Refusing to delete outside upload directory");
    }
    try {
      await fs.unlink(target);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
}

export class S3Storage implements StoragePort {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBase: string;

  constructor() {
    if (!env.S3_BUCKET || !env.S3_PUBLIC_URL) {
      throw new Error("S3_BUCKET and S3_PUBLIC_URL are required when STORAGE_DRIVER=s3");
    }
    this.bucket = env.S3_BUCKET;
    this.publicBase = env.S3_PUBLIC_URL.replace(/\/$/, "");
    this.client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT || undefined,
      forcePathStyle: Boolean(env.S3_ENDPOINT),
      credentials:
        env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY
          ? {
              accessKeyId: env.S3_ACCESS_KEY_ID,
              secretAccessKey: env.S3_SECRET_ACCESS_KEY,
            }
          : undefined,
    });
  }

  async save(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<StoredObject> {
    const safeName = safeFileName(file.originalname);
    const key = path.posix.join(folder, safeName);
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );
    return { key, url: `${this.publicBase}/${key}` };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: key }));
  }
}

export function createStorage(): StoragePort {
  if (env.STORAGE_DRIVER === "s3") return new S3Storage();
  return new LocalDiskStorage();
}

export const storage: StoragePort = createStorage();
