import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { DbService } from "../../../infra/db/db.service";
import { ItemEntity } from "../../../infra/db/entities/item.entity";
import {
  ListItemsParams,
  ListItemsResult,
} from "../../../infra/db/interfaces/item.repository.interface";
import {
  IUploadStorage,
  UPLOAD_STORAGE_TOKEN,
} from "../../../infra/object-storage/interfaces/upload-storage.interface";
import { CreateItemDto } from "../dto/create-item.dto";
import { ListItemsDto } from "../dto/list-items.dto";
import { UpdateItemDto } from "../dto/update-item.dto";
import { ItemsService } from "../items.service";

interface MockItemRepository {
  create: jest.MockedFunction<
    (data: {
      title: string;
      description?: string;
      photoUrl?: string;
    }) => Promise<ItemEntity>
  >;
  list: jest.MockedFunction<
    (params: ListItemsParams) => Promise<ListItemsResult>
  >;
  findById: jest.MockedFunction<(id: string) => Promise<ItemEntity | null>>;
  update: jest.MockedFunction<
    (
      id: string,
      data: Partial<Pick<ItemEntity, "title" | "description" | "photoUrl">>
    ) => Promise<ItemEntity>
  >;
  delete: jest.MockedFunction<(id: string) => Promise<void>>;
}

interface MockDbService {
  noSqlDB: {
    item: MockItemRepository;
  };
}

describe("ItemsService", () => {
  let service: ItemsService;
  let dbService: MockDbService;
  let uploadStorage: jest.Mocked<IUploadStorage>;

  const mockItemEntity: ItemEntity = {
    id: "1",
    title: "Test Item",
    description: "Test Description",
    photoUrl: "http://localhost:3000/api/files/test-photo.jpg",
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
  };

  const mockCreateItemDto: CreateItemDto = {
    title: "Test Item",
    description: "Test Description",
  };

  const mockUpdateItemDto: UpdateItemDto = {
    title: "Updated Item",
    description: "Updated Description",
  };

  const mockFile: Express.Multer.File = {
    fieldname: "photo",
    originalname: "test.jpg",
    encoding: "7bit",
    mimetype: "image/jpeg",
    size: 1024,
    buffer: Buffer.from("test image data"),
    stream: null,
    destination: "",
    filename: "test.jpg",
    path: "",
  };

  beforeEach(async () => {
    const mockDbService: MockDbService = {
      noSqlDB: {
        item: {
          create: jest.fn(),
          list: jest.fn(),
          findById: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
      },
    };

    const mockUploadStorage = {
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
      getFile: jest.fn(),
      listFiles: jest.fn(),
      getStats: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ItemsService,
        {
          provide: DbService,
          useValue: mockDbService,
        },
        {
          provide: UPLOAD_STORAGE_TOKEN,
          useValue: mockUploadStorage,
        },
      ],
    }).compile();

    service = module.get<ItemsService>(ItemsService);
    dbService = mockDbService;
    uploadStorage = module.get(UPLOAD_STORAGE_TOKEN);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create an item with file", async () => {
      const photoUrl = "http://localhost:3000/api/files/uploaded-photo.jpg";
      uploadStorage.uploadFile.mockResolvedValue(photoUrl);
      dbService.noSqlDB.item.create.mockResolvedValue({
        ...mockItemEntity,
        photoUrl,
      });

      const result = await service.create(mockCreateItemDto, mockFile);

      expect(result).toEqual({
        ...mockItemEntity,
        photoUrl,
      });
      expect(uploadStorage.uploadFile).toHaveBeenCalledWith(mockFile, "items");
      expect(dbService.noSqlDB.item.create).toHaveBeenCalledWith({
        ...mockCreateItemDto,
        photoUrl,
      });
    });

    it("should handle upload error", async () => {
      const uploadError = new Error("Upload failed");
      uploadStorage.uploadFile.mockRejectedValue(uploadError);

      await expect(service.create(mockCreateItemDto, mockFile)).rejects.toThrow(
        "Upload failed"
      );
      expect(uploadStorage.uploadFile).toHaveBeenCalledWith(mockFile, "items");
      expect(dbService.noSqlDB.item.create).not.toHaveBeenCalled();
    });
  });

  describe("findAll", () => {
    const mockListItemsResult: ListItemsResult = {
      items: [mockItemEntity],
      pagination: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };

    it("should return paginated items with default parameters", async () => {
      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 1;
      listItemsDto.limit = 10;
      dbService.noSqlDB.item.list.mockResolvedValue(mockListItemsResult);

      const result = await service.findAll(listItemsDto);

      expect(result).toEqual({
        items: mockListItemsResult.items,
        pagination: mockListItemsResult.pagination,
      });
      expect(dbService.noSqlDB.item.list).toHaveBeenCalledWith({
        limit: 10,
        offset: 0,
        search: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
    });

    it("should return paginated items with custom parameters", async () => {
      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 2;
      listItemsDto.limit = 5;
      listItemsDto.search = "test";
      listItemsDto.sortBy = "title";
      listItemsDto.sortOrder = "asc";

      const expectedParams: ListItemsParams = {
        limit: 5,
        offset: 5,
        search: "test",
        sortBy: "title",
        sortOrder: "asc",
      };
      dbService.noSqlDB.item.list.mockResolvedValue(mockListItemsResult);

      const result = await service.findAll(listItemsDto);

      expect(result).toEqual({
        items: mockListItemsResult.items,
        pagination: mockListItemsResult.pagination,
      });
      expect(dbService.noSqlDB.item.list).toHaveBeenCalledWith(expectedParams);
    });

    it("should return empty result when no items exist", async () => {
      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 1;
      listItemsDto.limit = 10;

      const emptyResult: ListItemsResult = {
        items: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      };
      dbService.noSqlDB.item.list.mockResolvedValue(emptyResult);

      const result = await service.findAll(listItemsDto);

      expect(result).toEqual({
        items: emptyResult.items,
        pagination: emptyResult.pagination,
      });
      expect(dbService.noSqlDB.item.list).toHaveBeenCalledWith({
        limit: 10,
        offset: 0,
        search: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
    });

    it("should handle search parameter correctly", async () => {
      const listItemsDto = new ListItemsDto();
      listItemsDto.search = "example";
      listItemsDto.page = 1;
      listItemsDto.limit = 20;

      dbService.noSqlDB.item.list.mockResolvedValue(mockListItemsResult);

      const result = await service.findAll(listItemsDto);

      expect(result).toEqual({
        items: mockListItemsResult.items,
        pagination: mockListItemsResult.pagination,
      });
      expect(dbService.noSqlDB.item.list).toHaveBeenCalledWith({
        limit: 20,
        offset: 0,
        search: "example",
        sortBy: "createdAt",
        sortOrder: "desc",
      });
    });

    it("should handle sorting parameters correctly", async () => {
      const listItemsDto = new ListItemsDto();
      listItemsDto.sortBy = "updatedAt";
      listItemsDto.sortOrder = "asc";
      listItemsDto.page = 1;
      listItemsDto.limit = 15;

      dbService.noSqlDB.item.list.mockResolvedValue(mockListItemsResult);

      const result = await service.findAll(listItemsDto);

      expect(result).toEqual({
        items: mockListItemsResult.items,
        pagination: mockListItemsResult.pagination,
      });
      expect(dbService.noSqlDB.item.list).toHaveBeenCalledWith({
        limit: 15,
        offset: 0,
        search: undefined,
        sortBy: "updatedAt",
        sortOrder: "asc",
      });
    });
  });

  describe("findOne", () => {
    it("should return an item by id", async () => {
      const itemId = "1";
      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);

      const result = await service.findOne(itemId);

      expect(result).toEqual(mockItemEntity);
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
    });

    it("should throw NotFoundException when item not found", async () => {
      const itemId = "999";
      dbService.noSqlDB.item.findById.mockResolvedValue(null);

      await expect(service.findOne(itemId)).rejects.toThrow(
        new NotFoundException(`Item with ID ${itemId} not found`)
      );
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
    });
  });

  describe("update", () => {
    it("should update an item without file", async () => {
      const itemId = "1";
      const updatedItem = { ...mockItemEntity, ...mockUpdateItemDto };
      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);
      dbService.noSqlDB.item.update.mockResolvedValue(updatedItem);

      const result = await service.update(itemId, mockUpdateItemDto);

      expect(result).toEqual(updatedItem);
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(dbService.noSqlDB.item.update).toHaveBeenCalledWith(itemId, {
        ...mockUpdateItemDto,
        photoUrl: mockItemEntity.photoUrl,
      });
      expect(uploadStorage.uploadFile).not.toHaveBeenCalled();
      expect(uploadStorage.deleteFile).not.toHaveBeenCalled();
    });

    it("should update an item with new file", async () => {
      const itemId = "1";
      const newPhotoUrl = "http://localhost:3000/api/files/new-photo.jpg";
      const updatedItem = {
        ...mockItemEntity,
        ...mockUpdateItemDto,
        photoUrl: newPhotoUrl,
      };

      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);
      uploadStorage.uploadFile.mockResolvedValue(newPhotoUrl);
      uploadStorage.deleteFile.mockResolvedValue();
      dbService.noSqlDB.item.update.mockResolvedValue(updatedItem);

      const result = await service.update(itemId, mockUpdateItemDto, mockFile);

      expect(result).toEqual(updatedItem);
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(uploadStorage.uploadFile).toHaveBeenCalledWith(mockFile, "items");
      expect(uploadStorage.deleteFile).toHaveBeenCalledWith(
        mockItemEntity.photoUrl
      );
      expect(dbService.noSqlDB.item.update).toHaveBeenCalledWith(itemId, {
        ...mockUpdateItemDto,
        photoUrl: newPhotoUrl,
      });
    });

    it("should handle file upload error during update", async () => {
      const itemId = "1";
      const uploadError = new Error("Upload failed");

      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);
      uploadStorage.uploadFile.mockRejectedValue(uploadError);

      await expect(
        service.update(itemId, mockUpdateItemDto, mockFile)
      ).rejects.toThrow("Upload failed");
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(uploadStorage.uploadFile).toHaveBeenCalledWith(mockFile, "items");
      expect(dbService.noSqlDB.item.update).not.toHaveBeenCalled();
    });

    it("should throw NotFoundException when item not found", async () => {
      const itemId = "999";
      dbService.noSqlDB.item.findById.mockResolvedValue(null);

      await expect(service.update(itemId, mockUpdateItemDto)).rejects.toThrow(
        new NotFoundException(`Item with ID ${itemId} not found`)
      );
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(dbService.noSqlDB.item.update).not.toHaveBeenCalled();
    });
  });

  describe("remove", () => {
    it("should remove an item and delete its file", async () => {
      const itemId = "1";
      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);
      uploadStorage.deleteFile.mockResolvedValue();
      dbService.noSqlDB.item.delete.mockResolvedValue();

      await service.remove(itemId);

      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(uploadStorage.deleteFile).toHaveBeenCalledWith(
        mockItemEntity.photoUrl
      );
      expect(dbService.noSqlDB.item.delete).toHaveBeenCalledWith(itemId);
    });

    it("should remove an item without file", async () => {
      const itemId = "1";
      const itemWithoutFile = { ...mockItemEntity, photoUrl: "" };
      dbService.noSqlDB.item.findById.mockResolvedValue(itemWithoutFile);
      dbService.noSqlDB.item.delete.mockResolvedValue();

      await service.remove(itemId);

      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(uploadStorage.deleteFile).not.toHaveBeenCalled();
      expect(dbService.noSqlDB.item.delete).toHaveBeenCalledWith(itemId);
    });

    it("should handle file deletion error gracefully", async () => {
      const itemId = "1";
      const deleteError = new Error("Delete failed");
      dbService.noSqlDB.item.findById.mockResolvedValue(mockItemEntity);
      uploadStorage.deleteFile.mockRejectedValue(deleteError);
      dbService.noSqlDB.item.delete.mockResolvedValue();

      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

      await service.remove(itemId);

      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(uploadStorage.deleteFile).toHaveBeenCalledWith(
        mockItemEntity.photoUrl
      );
      expect(dbService.noSqlDB.item.delete).toHaveBeenCalledWith(itemId);
      expect(consoleSpy).toHaveBeenCalledWith(
        `Failed to delete old file: ${deleteError.message}`
      );

      consoleSpy.mockRestore();
    });

    it("should throw NotFoundException when item not found", async () => {
      const itemId = "999";
      dbService.noSqlDB.item.findById.mockResolvedValue(null);

      await expect(service.remove(itemId)).rejects.toThrow(
        new NotFoundException(`Item with ID ${itemId} not found`)
      );
      expect(dbService.noSqlDB.item.findById).toHaveBeenCalledWith(itemId);
      expect(dbService.noSqlDB.item.delete).not.toHaveBeenCalled();
    });
  });

  describe("deleteFile (private method)", () => {
    it("should delete file when photoUrl exists", async () => {
      uploadStorage.deleteFile.mockResolvedValue();

      await (service as any).deleteFile(mockItemEntity);

      expect(uploadStorage.deleteFile).toHaveBeenCalledWith(
        mockItemEntity.photoUrl
      );
    });

    it("should not call deleteFile when photoUrl is empty", async () => {
      const itemWithoutFile = { ...mockItemEntity, photoUrl: "" };

      await (service as any).deleteFile(itemWithoutFile);

      expect(uploadStorage.deleteFile).not.toHaveBeenCalled();
    });

    it("should handle deleteFile error gracefully", async () => {
      const deleteError = new Error("Delete failed");
      uploadStorage.deleteFile.mockRejectedValue(deleteError);
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

      await (service as any).deleteFile(mockItemEntity);

      expect(uploadStorage.deleteFile).toHaveBeenCalledWith(
        mockItemEntity.photoUrl
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        `Failed to delete old file: ${deleteError.message}`
      );

      consoleSpy.mockRestore();
    });
  });
});
