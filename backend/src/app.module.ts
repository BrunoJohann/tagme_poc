import { Module } from "@nestjs/common";
import { DbModule } from "./infra/db/db.module";
import { FileStorageModule } from "./modules/file-storage/file-storage.module";
import { ItemsModule } from "./modules/items";

@Module({
  imports: [DbModule, ItemsModule, FileStorageModule],
})
export class AppModule {}
