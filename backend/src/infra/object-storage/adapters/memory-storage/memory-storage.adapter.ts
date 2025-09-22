import { BadRequestException, Injectable } from "@nestjs/common";
import { ImageProcessingService } from "src/shared/image-processing.service";
import {
  IUploadStorage,
  ListFilesParams,
  ListFilesResult,
  StoredFile,
} from "../../interfaces/upload-storage.interface";

@Injectable()
export class MemoryStorageAdapter implements IUploadStorage {
  private readonly files: Map<string, StoredFile> = new Map();
  private readonly baseUrl = "http://localhost:3000/api/files";

  constructor(
    private readonly imageProcessingService: ImageProcessingService
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    folder?: string
  ): Promise<string> {
    try {
      const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png"];

      if (!allowedMimeTypes.includes(file.mimetype)) {
        throw new BadRequestException(
          `File type ${file.mimetype} is not allowed. Allowed types: ${allowedMimeTypes.join(", ")}`
        );
      }

      const maxFileSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxFileSize) {
        throw new BadRequestException(
          `File size ${file.size} exceeds maximum allowed size of ${maxFileSize} bytes`
        );
      }

      const isValidImage = await this.imageProcessingService.isValidImage(
        file.buffer
      );
      if (!isValidImage) {
        throw new BadRequestException("Invalid image file");
      }

      const processedBuffer = await this.imageProcessingService.processToSquare(
        file.buffer,
        512 // 512x512 pixels
      );

      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileId = `${timestamp}-${randomString}`;

      const storedFile: StoredFile = {
        id: fileId,
        originalName: file.originalname,
        mimetype: "image/jpeg",
        size: processedBuffer.length,
        buffer: processedBuffer,
        url: `${this.baseUrl}/${fileId}`,
        createdAt: new Date(),
      };

      this.files.set(fileId, storedFile);

      return storedFile.url;
    } catch (error) {
      throw new BadRequestException(`Failed to upload file: ${error.message}`);
    }
  }

  async deleteFile(fileUrl: string): Promise<void> {
    try {
      const fileId = fileUrl.split("/").pop();
      if (!fileId) {
        throw new BadRequestException("Invalid file URL");
      }

      if (!this.files.has(fileId)) {
        throw new BadRequestException("File not found");
      }

      this.files.delete(fileId);
    } catch (error) {
      throw new BadRequestException(`Failed to delete file: ${error.message}`);
    }
  }

  async getFile(fileId: string): Promise<StoredFile | null> {
    return this.files.get(fileId) || null;
  }

  async listFiles(params?: ListFilesParams): Promise<ListFilesResult> {
    let allFiles = Array.from(this.files.values());

    if (params?.folder) {
      allFiles = allFiles.filter((file) =>
        file.url.includes(`/${params.folder}/`)
      );
    }

    if (params?.search) {
      allFiles = allFiles.filter((file) =>
        file.originalName.toLowerCase().includes(params.search!.toLowerCase())
      );
    }

    if (params?.mimetype) {
      allFiles = allFiles.filter((file) => file.mimetype === params.mimetype);
    }

    if (params?.sortBy) {
      allFiles.sort((a, b) => {
        const aValue = (a as any)[params.sortBy!];
        const bValue = (b as any)[params.sortBy!];

        if (aValue < bValue) return params.sortOrder === "asc" ? -1 : 1;
        if (aValue > bValue) return params.sortOrder === "asc" ? 1 : -1;
        return 0;
      });
    } else {
      allFiles.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }

    const total = allFiles.length;
    const limit = params?.limit || 10;
    const offset = params?.offset || 0;
    const page = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(total / limit);

    const paginatedFiles = allFiles.slice(offset, offset + limit);

    const stats = this.getStats();

    return {
      files: paginatedFiles,
      total,
      page,
      limit,
      totalPages,
      stats,
    };
  }

  async uploadMultipleFiles(
    files: Express.Multer.File[],
    folder?: string
  ): Promise<string[]> {
    const uploadPromises = files.map((file) => this.uploadFile(file, folder));
    return Promise.all(uploadPromises);
  }

  getStats() {
    const files = Array.from(this.files.values());
    const totalSize = files.reduce((sum, file) => sum + file.size, 0);

    return {
      totalFiles: files.length,
      totalSize,
      totalSizeMB: Math.round((totalSize / (1024 * 1024)) * 100) / 100,
    };
  }
}
