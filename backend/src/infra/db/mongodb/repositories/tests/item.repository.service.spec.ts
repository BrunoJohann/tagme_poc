import { getModelToken } from "@nestjs/mongoose";
import { Test, TestingModule } from "@nestjs/testing";
import { Model } from "mongoose";
import { ItemEntity } from "../../../entities/item.entity";
import {
  ListItemsParams,
  ListItemsResult,
} from "../../../interfaces/item.repository.interface";
import { Item, ItemDocument } from "../../schemas/item.schema";
import { ItemRepositoryService } from "../item.repository.service";

describe("ItemRepositoryService", () => {
  let service: ItemRepositoryService;
  let model: jest.Mocked<Model<ItemDocument>>;

  const mockItemEntity: ItemEntity = {
    id: "1",
    title: "Test Item",
    description: "Test Description",
    photoUrl: "http://localhost:3000/api/files/test-photo.jpg",
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
  };

  const mockItemDocument = {
    _id: "1",
    title: "Test Item",
    description: "Test Description",
    photoUrl: "http://localhost:3000/api/files/test-photo.jpg",
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const mockModel = {
      findById: jest.fn(),
      find: jest.fn(),
      countDocuments: jest.fn(),
      create: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItemRepositoryService,
        {
          provide: getModelToken(Item.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<ItemRepositoryService>(ItemRepositoryService);
    model = module.get(getModelToken(Item.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("findById", () => {
    it("should return an item by id", async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockItemDocument),
      } as any);

      const result = await service.findById("1");
      expect(result).toEqual(mockItemEntity);
      expect(model.findById).toHaveBeenCalledWith("1");
    });

    it("should return null when item not found", async () => {
      model.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      } as any);

      const result = await service.findById("999");

      expect(result).toBeNull();
      expect(model.findById).toHaveBeenCalledWith("999");
    });
  });

  describe("list", () => {
    it("should return paginated items with default parameters", async () => {
      const params: ListItemsParams = {
        limit: 10,
        offset: 0,
        sortBy: "createdAt",
        sortOrder: "desc",
      };
      const mockListItemsResult: ListItemsResult = {
        items: [mockItemEntity],
        pagination: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      };

      model.countDocuments.mockResolvedValue(1);
      model.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockItemDocument]),
      } as any);

      const result = await service.list(params);

      expect(result).toEqual(mockListItemsResult);
      expect(model.countDocuments).toHaveBeenCalledWith({});
      expect(model.find).toHaveBeenCalledWith({});
    });

    it("should return paginated items with search filter", async () => {
      const params: ListItemsParams = {
        limit: 10,
        offset: 0,
        search: "test",
        sortBy: "title",
        sortOrder: "asc",
      };
      const mockListItemsResult: ListItemsResult = {
        items: [mockItemEntity],
        pagination: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      };

      model.countDocuments.mockResolvedValue(1);
      model.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([mockItemDocument]),
      } as any);

      const result = await service.list(params);

      expect(result).toEqual(mockListItemsResult);
      expect(model.countDocuments).toHaveBeenCalledWith({
        $or: [
          { title: { $regex: "test", $options: "i" } },
          { description: { $regex: "test", $options: "i" } },
        ],
      });
      expect(model.find).toHaveBeenCalledWith({
        $or: [
          { title: { $regex: "test", $options: "i" } },
          { description: { $regex: "test", $options: "i" } },
        ],
      });
    });

    it("should return empty result when no items exist", async () => {
      const params: ListItemsParams = {
        limit: 10,
        offset: 0,
        sortBy: "createdAt",
        sortOrder: "desc",
      };
      const emptyResult: ListItemsResult = {
        items: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      };

      model.countDocuments.mockResolvedValue(0);
      model.find.mockReturnValue({
        sort: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await service.list(params);

      expect(result).toEqual(emptyResult);
      expect(model.countDocuments).toHaveBeenCalledWith({});
      expect(model.find).toHaveBeenCalledWith({});
    });
  });

  describe("create", () => {
    it("should create a new item", async () => {
      const createData = {
        title: "Test Item",
        description: "Test Description",
        photoUrl: "http://localhost:3000/api/files/test-photo.jpg",
      };

      const mockNewItem = {
        save: jest.fn().mockResolvedValue(mockItemDocument),
      };

      const MockModel = jest.fn().mockImplementation(() => mockNewItem);

      (service as any).itemModel = MockModel;

      const result = await service.create(createData);

      expect(result).toEqual(mockItemEntity);
      expect(mockNewItem.save).toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("should update an existing item", async () => {
      const updateData = {
        title: "Updated Item",
        description: "Updated Description",
      };
      const updatedItem = { ...mockItemDocument, ...updateData };
      model.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(updatedItem),
      } as any);

      const result = await service.update("1", updateData);

      expect(result).toEqual({
        ...mockItemEntity,
        ...updateData,
      });
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith("1", updateData, {
        new: true,
      });
    });

    it("should throw error when item not found", async () => {
      const updateData = {
        title: "Updated Item",
        description: "Updated Description",
      };
      model.findByIdAndUpdate.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      } as any);

      await expect(service.update("999", updateData)).rejects.toThrow(
        "Item with ID 999 not found"
      );
      expect(model.findByIdAndUpdate).toHaveBeenCalledWith("999", updateData, {
        new: true,
      });
    });
  });

  describe("delete", () => {
    it("should delete an existing item", async () => {
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockItemDocument),
      } as any);

      await service.delete("1");

      expect(model.findByIdAndDelete).toHaveBeenCalledWith("1");
    });

    it("should throw error when item not found", async () => {
      model.findByIdAndDelete.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      } as any);

      await expect(service.delete("999")).rejects.toThrow(
        "Item with ID 999 not found"
      );
      expect(model.findByIdAndDelete).toHaveBeenCalledWith("999");
    });
  });
});
