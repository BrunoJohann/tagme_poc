import { Module } from "@nestjs/common";
import { ObjectStorageModule } from "src/infra/object-storage/object-storage.module";
import { FilesController } from "./files.controller";

@Module({
  imports: [ObjectStorageModule],
  controllers: [FilesController],
})
export class FileStorageModule {}
