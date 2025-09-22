import { Global, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { MemoryDatabaseService } from "./memory-database.service";
import { MongodbRepositoryService } from "./mongodb.repository.service";
import { ItemRepositoryService } from "./repositories/item.repository.service";
import { Item, ItemSchema } from "./schemas/item.schema";

@Global()
@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: async (memoryDb: MemoryDatabaseService) => {

        await memoryDb.waitForConnection();
        const uri = memoryDb.getConnectionUri();
        console.log(`Connecting to MongoDB at: ${uri}`);
        return {
          uri,
          useNewUrlParser: true,
          useUnifiedTopology: true,
        };
      },
      inject: [MemoryDatabaseService],
    }),
    MongooseModule.forFeature([{ name: Item.name, schema: ItemSchema }]),
  ],
  providers: [
    MemoryDatabaseService,
    MongodbRepositoryService,
    ItemRepositoryService,
  ],
  exports: [MemoryDatabaseService, MongooseModule, MongodbRepositoryService],
})
export class MongodbModule {}
