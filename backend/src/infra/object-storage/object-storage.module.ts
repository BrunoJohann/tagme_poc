import { Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { ImageProcessingService } from "src/shared/image-processing.service";
import { MemoryStorageAdapter } from "./adapters/memory-storage/memory-storage.adapter";
import { UPLOAD_STORAGE_TOKEN } from "./interfaces/upload-storage.interface";

@Module({
  imports: [
    MulterModule.register({
      storage: require("multer").memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (req, file, callback) => {
        const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png"];
        if (allowedMimeTypes.includes(file.mimetype)) {
          callback(null, true);
        } else {
          callback(
            new Error(`File type ${file.mimetype} is not allowed`),
            false
          );
        }
      },
    }),
  ],
  providers: [
    ImageProcessingService,
    {
      provide: UPLOAD_STORAGE_TOKEN,
      useClass: MemoryStorageAdapter,
    },
  ],
  exports: [MulterModule, UPLOAD_STORAGE_TOKEN],
})
export class ObjectStorageModule {}
