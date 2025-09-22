import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ItemEntity } from "../../entities/item.entity";
import {
  IItemRepository,
  ListItemsParams,
  ListItemsResult,
} from "../../interfaces/item.repository.interface";
import { Item, ItemDocument } from "../schemas/item.schema";

@Injectable()
export class ItemRepositoryService implements IItemRepository {
  constructor(
    @InjectModel(Item.name) private readonly itemModel: Model<ItemDocument>
  ) {}

  async findById(id: string): Promise<ItemEntity | null> {
    const item = await this.itemModel.findById(id).exec();
    return item ? this.mapToEntity(item) : null;
  }

  async list(params: ListItemsParams): Promise<ListItemsResult> {
    const query: any = {};

    if (params.search) {
      query.$or = [
        { title: { $regex: params.search, $options: "i" } },
        { description: { $regex: params.search, $options: "i" } },
      ];
    }

    const sort: any = {};
    if (params.sortBy) {
      sort[params.sortBy] = params.sortOrder === "asc" ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    const total = await this.itemModel.countDocuments(query);
    const items = await this.itemModel
      .find(query)
      .sort(sort)
      .limit(params.limit)
      .skip(params.offset)
      .exec();

    const totalPages = Math.ceil(total / params.limit);
    const page = Math.floor(params.offset / params.limit) + 1;

    return {
      items: items.map((item) => this.mapToEntity(item)),
      pagination: {
        total,
        page,
        limit: params.limit,
        totalPages,
      },
    };
  }

  async create(data: {
    title: string;
    description?: string;
    photoUrl?: string;
  }): Promise<ItemEntity> {
    const item = new this.itemModel(data);
    const savedItem = await item.save();
    return this.mapToEntity(savedItem);
  }

  async update(
    id: string,
    data: Partial<Pick<ItemEntity, "title" | "description" | "photoUrl">>
  ): Promise<ItemEntity> {
    const updatedItem = await this.itemModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();

    if (!updatedItem) {
      throw new Error(`Item with ID ${id} not found`);
    }

    return this.mapToEntity(updatedItem);
  }

  async delete(id: string): Promise<void> {
    const result = await this.itemModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new Error(`Item with ID ${id} not found`);
    }
  }

  private mapToEntity(item: ItemDocument): ItemEntity {
    return {
      id: item._id.toString(),
      title: item.title,
      description: item.description,
      photoUrl: item.photoUrl,
      createdAt: (item as any).createdAt || new Date(),
      updatedAt: (item as any).updatedAt || new Date(),
    };
  }
}
