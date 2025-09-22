import { Module } from "@nestjs/common";
import { DbModule } from "src/infra/db/db.module";
import { ObjectStorageModule } from "src/infra/object-storage/object-storage.module";
import { ItemsController } from "./items.controller";
import { ItemsService } from "./items.service";

@Module({
  imports: [DbModule, ObjectStorageModule],
  controllers: [ItemsController],
  providers: [ItemsService],
})
export class ItemsModule {}
