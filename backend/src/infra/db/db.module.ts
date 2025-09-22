import { Module } from "@nestjs/common";
import { DbService } from "./db.service";
import { MongodbModule } from "./mongodb";

@Module({
  imports: [MongodbModule],
  providers: [DbService],
  exports: [DbService],
})
export class DbModule {}
