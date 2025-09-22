import { Test, TestingModule } from "@nestjs/testing";
import { ItemEntity } from "../../../infra/db/entities/item.entity";
import { CreateItemDto } from "../dto/create-item.dto";
import { ListItemsDto } from "../dto/list-items.dto";
import { ParamsDto } from "../dto/params.dto";
import { UpdateItemDto } from "../dto/update-item.dto";
import { ItemsController } from "../items.controller";
import { ItemsService } from "../items.service";

describe("ItemsController", () => {
  let controller: ItemsController;
  let service: jest.Mocked<ItemsService>;

  const mockItemEntity: ItemEntity = {
    id: "1",
    title: "Test Item",
    description: "Test Description",
    photoUrl: "http://localhost:3000/api/files/test-photo.jpg",
    createdAt: new Date("2023-01-01"),
    updatedAt: new Date("2023-01-01"),
  };

  const mockListItemsResult = {
    items: [mockItemEntity],
    pagination: {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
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
    const mockItemsService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemsController],
      providers: [
        {
          provide: ItemsService,
          useValue: mockItemsService,
        },
      ],
    }).compile();

    controller = module.get<ItemsController>(ItemsController);
    service = module.get(ItemsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create an item with file", async () => {

      service.create.mockResolvedValue(mockItemEntity);


      const result = await controller.create(mockCreateItemDto, mockFile);


      expect(result).toEqual(mockItemEntity);
      expect(service.create).toHaveBeenCalledWith(mockCreateItemDto, mockFile);
    });
  });

  describe("findAll", () => {
    it("should return paginated items with default parameters", async () => {

      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 1;
      listItemsDto.limit = 10;
      service.findAll.mockResolvedValue(mockListItemsResult);


      const result = await controller.findAll(listItemsDto);


      expect(result).toEqual(mockListItemsResult);
      expect(service.findAll).toHaveBeenCalledWith(listItemsDto);
    });

    it("should return paginated items with custom parameters", async () => {

      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 2;
      listItemsDto.limit = 5;
      listItemsDto.search = "test";
      listItemsDto.sortBy = "title";
      listItemsDto.sortOrder = "asc";
      service.findAll.mockResolvedValue(mockListItemsResult);


      const result = await controller.findAll(listItemsDto);


      expect(result).toEqual(mockListItemsResult);
      expect(service.findAll).toHaveBeenCalledWith(listItemsDto);
    });

    it("should return empty result when no items exist", async () => {

      const listItemsDto = new ListItemsDto();
      listItemsDto.page = 1;
      listItemsDto.limit = 10;
      const emptyResult = {
        items: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
      };
      service.findAll.mockResolvedValue(emptyResult);


      const result = await controller.findAll(listItemsDto);


      expect(result).toEqual(emptyResult);
      expect(service.findAll).toHaveBeenCalledWith(listItemsDto);
    });
  });

  describe("findOne", () => {
    it("should return an item by id", async () => {

      const params: ParamsDto = { id: "1" };
      service.findOne.mockResolvedValue(mockItemEntity);


      const result = await controller.findOne(params);


      expect(result).toEqual(mockItemEntity);
      expect(service.findOne).toHaveBeenCalledWith("1");
    });
  });

  describe("update", () => {
    it("should update an item without file", async () => {

      const params: ParamsDto = { id: "1" };
      const updatedItem = { ...mockItemEntity, ...mockUpdateItemDto };
      service.update.mockResolvedValue(updatedItem);


      const result = await controller.update(params, mockUpdateItemDto);


      expect(result).toEqual(updatedItem);
      expect(service.update).toHaveBeenCalledWith(
        "1",
        mockUpdateItemDto,
        undefined
      );
    });

    it("should update an item with new file", async () => {

      const params: ParamsDto = { id: "1" };
      const updatedItem = { ...mockItemEntity, ...mockUpdateItemDto };
      service.update.mockResolvedValue(updatedItem);


      const result = await controller.update(
        params,
        mockUpdateItemDto,
        mockFile
      );


      expect(result).toEqual(updatedItem);
      expect(service.update).toHaveBeenCalledWith(
        "1",
        mockUpdateItemDto,
        mockFile
      );
    });
  });

  describe("remove", () => {
    it("should remove an item", async () => {

      const params: ParamsDto = { id: "1" };
      service.remove.mockResolvedValue();


      const result = await controller.remove(params);


      expect(result).toBeUndefined();
      expect(service.remove).toHaveBeenCalledWith("1");
    });
  });
});
