import { ItemEntity } from "../entities/item.entity";

export interface ListItemsParams {
  limit: number;
  offset: number;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ListItemsResult {
  items: ItemEntity[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface IItemRepository {
  findById(id: ItemEntity["id"]): Promise<ItemEntity | null>;
  list(params: ListItemsParams): Promise<ListItemsResult>;
  create(data: {
    title: string;
    description?: string;
    photoUrl?: string;
  }): Promise<ItemEntity>;
  update(
    id: ItemEntity["id"],
    data: Partial<Pick<ItemEntity, "title" | "description" | "photoUrl">>
  ): Promise<ItemEntity>;
  delete(id: ItemEntity["id"]): Promise<void>;
}

export const ITEM_REPOSITORY = Symbol("ITEM_REPOSITORY");
