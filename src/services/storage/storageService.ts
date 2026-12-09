export const ALLOWED_MEDIA_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'model/gltf-binary',
  'application/pdf',
]);

const BLOCKED_EXTENSIONS = new Set([
  'exe',
  'bat',
  'cmd',
  'sh',
  'ps1',
  'js',
  'mjs',
  'cjs',
  'html',
  'svg',
  'php',
  'py',
]);

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export interface UploadValidationResult {
  valid: boolean;
  sanitizedName: string;
  reason?: string;
}

export function validateMediaUpload(file: {
  name: string;
  type: string;
  size: number;
}): UploadValidationResult {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  const ext = cleanName.split('.').pop()?.toLowerCase() ?? '';

  if (BLOCKED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      sanitizedName: cleanName,
      reason: `Blocked file extension (.${ext}) for security.`,
    };
  }

  if (!ALLOWED_MEDIA_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      sanitizedName: cleanName,
      reason: `Unsupported media MIME type (${file.type || 'unknown'}). Allowed: JPEG, PNG, WebP, GLB, PDF.`,
    };
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      sanitizedName: cleanName,
      reason: `File size must be between 1 byte and ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`,
    };
  }

  return { valid: true, sanitizedName: cleanName };
}

export interface StoredMediaMetadata {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  visibility: 'public' | 'private-researcher';
  uploadedAt: string;
  storageProvider: 'local-demo-metadata' | 'cloudflare-r2' | 'firebase-storage' | 'supabase-storage';
}

export interface IStorageService {
  listDemoUploads(): Promise<StoredMediaMetadata[]>;
  stageValidatedUpload(
    file: File,
    visibility: 'public' | 'private-researcher',
  ): Promise<StoredMediaMetadata>;
  removeDemoUpload(id: string): Promise<void>;
}

const STORAGE_META_KEY = 'pelagos.demo_uploads.v1';

class LocalDemoStorageService implements IStorageService {
  async listDemoUploads(): Promise<StoredMediaMetadata[]> {
    try {
      const raw = window.localStorage.getItem(STORAGE_META_KEY);
      return raw ? (JSON.parse(raw) as StoredMediaMetadata[]) : [];
    } catch {
      return [];
    }
  }

  async stageValidatedUpload(
    file: File,
    visibility: 'public' | 'private-researcher',
  ): Promise<StoredMediaMetadata> {
    const check = validateMediaUpload(file);
    if (!check.valid) {
      throw new Error(check.reason || 'File failed security validation.');
    }

    const record: StoredMediaMetadata = {
      id: `media-${Date.now()}`,
      fileName: check.sanitizedName,
      mimeType: file.type,
      sizeBytes: file.size,
      visibility,
      uploadedAt: new Date().toISOString(),
      storageProvider: 'local-demo-metadata',
    };

    const current = await this.listDemoUploads();
    const updated = [record, ...current].slice(0, 25);
    window.localStorage.setItem(STORAGE_META_KEY, JSON.stringify(updated));
    return record;
  }

  async removeDemoUpload(id: string): Promise<void> {
    const current = await this.listDemoUploads();
    const updated = current.filter((item) => item.id !== id);
    window.localStorage.setItem(STORAGE_META_KEY, JSON.stringify(updated));
  }
}

export const storageService: IStorageService = new LocalDemoStorageService();
