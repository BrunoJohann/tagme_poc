import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { DbService } from "src/infra/db/db.service";
import { ItemEntity } from "src/infra/db/entities/item.entity";
import { ListItemsParams } from "src/infra/db/interfaces/item.repository.interface";
import {
  IUploadStorage,
  UPLOAD_STORAGE_TOKEN,
} from "src/infra/object-storage/interfaces/upload-storage.interface";
import { CreateItemDto } from "./dto/create-item.dto";
import { ListItemsDto } from "./dto/list-items.dto";
import { UpdateItemDto } from "./dto/update-item.dto";

@Injectable()
export class ItemsService {
  constructor(
    private readonly dbService: DbService,
    @Inject(UPLOAD_STORAGE_TOKEN)
    private readonly uploadRepositoryService: IUploadStorage
  ) {}

  async create(
    createItemDto: CreateItemDto,
    file: Express.Multer.File
  ): Promise<ItemEntity> {
    const photoUrl = await this.uploadRepositoryService.uploadFile(
      file,
      "items"
    );

    return this.dbService.noSqlDB.item.create({
      ...createItemDto,
      photoUrl,
    });
  }

  async findAll(listItemsDto: ListItemsDto) {
    const params: ListItemsParams = {
      limit: listItemsDto.limit || 10,
      offset: listItemsDto.offset,
      search: listItemsDto.search,
      sortBy: listItemsDto.sortBy || "createdAt",
      sortOrder: listItemsDto.sortOrder || "desc",
    };

    const result = await this.dbService.noSqlDB.item.list(params);

    return {
      items: result.items,
      pagination: result.pagination,
    };
  }

  async findOne(id: string): Promise<ItemEntity> {
    const item = await this.dbService.noSqlDB.item.findById(id);
    if (!item) throw new NotFoundException(`Item with ID ${id} not found`);

    return item;
  }

  async update(
    id: string,
    updateItemDto: UpdateItemDto,
    file?: Express.Multer.File
  ): Promise<ItemEntity> {
    const existingItem = await this.findOne(id);

    let photoUrl = existingItem.photoUrl;

    if (file) {
      const [_, newPhotoUrl] = await Promise.all([
        this.deleteFile(existingItem),
        this.uploadRepositoryService.uploadFile(file, "items"),
      ]);

      photoUrl = newPhotoUrl;
    }

    return this.dbService.noSqlDB.item.update(id, {
      ...updateItemDto,
      photoUrl,
    });
  }

  async remove(id: string): Promise<void> {
    const item = await this.findOne(id);

    await Promise.all([
      this.deleteFile(item),
      this.dbService.noSqlDB.item.delete(id),
    ]);
  }

  private async deleteFile(existingItem: ItemEntity) {
    if (existingItem.photoUrl) {
      try {
        await this.uploadRepositoryService.deleteFile(existingItem.photoUrl);
      } catch (error) {
        console.warn(`Failed to delete old file: ${error.message}`);
      }
    }
  }
}
