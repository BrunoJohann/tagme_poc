import { Injectable } from "@nestjs/common";
import { ItemRepositoryService } from "./repositories/item.repository.service";

@Injectable()
export class MongodbRepositoryService {
  constructor(public readonly item: ItemRepositoryService) {}
}
