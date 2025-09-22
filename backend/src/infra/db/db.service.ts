import { Injectable } from "@nestjs/common";
import { MongodbRepositoryService } from "./mongodb/mongodb.repository.service";

@Injectable()
export class DbService {
  constructor(public readonly noSqlDB: MongodbRepositoryService) {}
}
