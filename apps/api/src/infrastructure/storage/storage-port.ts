import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../../config/env.js";

export interface StoredObject {
  url: string;
  key: string;
}

export interface StoragePort {
  save(file: { buffer: Buffer; originalname: string; mimetype: string }, folder: string): Promise<StoredObject>;
}

export class LocalDiskStorage implements StoragePort {
  constructor(private readonly rootDir = env.UPLOAD_DIR) {}

  async save(
    file: { buffer: Buffer; originalname: string; mimetype: string },
    folder: string,
  ): Promise<StoredObject> {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const dir = path.join(this.rootDir, folder);
    await fs.mkdir(dir, { recursive: true });
    const fullPath = path.join(dir, safeName);
    await fs.writeFile(fullPath, file.buffer);
    const key = path.posix.join(folder, safeName);
    return { key, url: `/uploads/${key}` };
  }
}

export const storage: StoragePort = new LocalDiskStorage();
