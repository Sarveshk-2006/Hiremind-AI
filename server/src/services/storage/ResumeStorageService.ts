import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface StorageResult {
  storageKey: string;
  storageUrl: string;
}

export interface IResumeStorageProvider {
  saveFile(fileBuffer: Buffer, originalName: string, mimeType: string): Promise<StorageResult>;
  deleteFile(storageKey: string): Promise<void>;
  getFileBuffer(storageKey: string): Promise<Buffer>;
}

export class LocalStorageProvider implements IResumeStorageProvider {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), 'uploads', 'resumes');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async saveFile(fileBuffer: Buffer, originalName: string): Promise<StorageResult> {
    const ext = path.extname(originalName).toLowerCase();
    const uniqueHash = crypto.randomBytes(16).toString('hex');
    const safeFileName = `${Date.now()}_${uniqueHash}${ext}`;
    const filePath = path.join(this.uploadDir, safeFileName);

    await fs.promises.writeFile(filePath, fileBuffer);

    return {
      storageKey: safeFileName,
      storageUrl: `/uploads/resumes/${safeFileName}`,
    };
  }

  async deleteFile(storageKey: string): Promise<void> {
    const filePath = path.join(this.uploadDir, path.basename(storageKey));
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath);
    }
  }

  async getFileBuffer(storageKey: string): Promise<Buffer> {
    const filePath = path.join(this.uploadDir, path.basename(storageKey));
    if (!fs.existsSync(filePath)) {
      throw new Error(`Resume file not found at path: ${storageKey}`);
    }
    return fs.promises.readFile(filePath);
  }
}

// Global Storage Abstraction Singleton
export const ResumeStorageService: IResumeStorageProvider = new LocalStorageProvider();
