export interface StoredFile {
  id: string;
  originalName: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
  url: string;
  createdAt: Date;
}

export interface ListFilesParams {
  limit: number;
  offset: number;
  search?: string;
  mimetype?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  folder?: string;
}

export interface ListFilesResult {
  files: StoredFile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: {
    totalFiles: number;
    totalSize: number;
    totalSizeMB: number;
  };
}

export interface IUploadStorage {
  uploadFile(file: Express.Multer.File, folder?: string): Promise<string>;
  deleteFile(fileUrl: string): Promise<void>;
  getFile(fileId: string): Promise<StoredFile | null>;
  listFiles(params?: ListFilesParams): Promise<ListFilesResult>;
  getStats(): {
    totalFiles: number;
    totalSize: number;
    totalSizeMB: number;
  };
}

export const UPLOAD_STORAGE_TOKEN = Symbol("IUploadStorage");
