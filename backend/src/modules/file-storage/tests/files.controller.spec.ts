import { Test, TestingModule } from "@nestjs/testing";
import { Response } from "express";
import {
  IUploadStorage,
  ListFilesResult,
  StoredFile,
  UPLOAD_STORAGE_TOKEN,
} from "../../../infra/object-storage/interfaces/upload-storage.interface";
import { ListFilesDto } from "../dto/list-files.dto";
import { FilesController } from "../files.controller";

describe("FilesController", () => {
  let controller: FilesController;
  let uploadStorage: jest.Mocked<IUploadStorage>;
  let mockResponse: jest.Mocked<Response>;

  const mockStoredFile: StoredFile = {
    id: "1",
    originalName: "test.jpg",
    mimetype: "image/jpeg",
    size: 1024,
    buffer: Buffer.from("test image data"),
    url: "http://localhost:3000/api/files/1",
    createdAt: new Date("2023-01-01"),
  };

  const mockListFilesResult: ListFilesResult = {
    files: [mockStoredFile],
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
    stats: {
      totalFiles: 1,
      totalSize: 1024,
      totalSizeMB: 0.001,
    },
  };

  beforeEach(async () => {
    const mockUploadStorage = {
      uploadFile: jest.fn(),
      deleteFile: jest.fn(),
      getFile: jest.fn(),
      listFiles: jest.fn(),
      getStats: jest.fn(),
    };

    mockResponse = {
      set: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [
        {
          provide: UPLOAD_STORAGE_TOKEN,
          useValue: mockUploadStorage,
        },
      ],
    }).compile();

    controller = module.get<FilesController>(FilesController);
    uploadStorage = module.get(UPLOAD_STORAGE_TOKEN);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getFile", () => {
    it("should return a file by id", async () => {

      const fileId = "1";
      uploadStorage.getFile.mockResolvedValue(mockStoredFile);


      await controller.getFile(fileId, mockResponse);


      expect(uploadStorage.getFile).toHaveBeenCalledWith(fileId);
      expect(mockResponse.set).toHaveBeenCalledWith({
        "Content-Type": mockStoredFile.mimetype,
        "Content-Length": mockStoredFile.size.toString(),
        "Content-Disposition": `inline; filename="${mockStoredFile.originalName}"`,
      });
      expect(mockResponse.send).toHaveBeenCalledWith(mockStoredFile.buffer);
    });

    it("should throw NotFoundException when file not found", async () => {

      const fileId = "999";
      uploadStorage.getFile.mockResolvedValue(null);


      await expect(controller.getFile(fileId, mockResponse)).rejects.toThrow(
        "File not found"
      );
      expect(uploadStorage.getFile).toHaveBeenCalledWith(fileId);
      expect(mockResponse.set).not.toHaveBeenCalled();
      expect(mockResponse.send).not.toHaveBeenCalled();
    });
  });

  describe("listFiles", () => {
    it("should return paginated files with default parameters", async () => {

      const listFilesDto = new ListFilesDto();
      listFilesDto.page = 1;
      listFilesDto.limit = 10;
      uploadStorage.listFiles.mockResolvedValue(mockListFilesResult);


      const result = await controller.listFiles(listFilesDto);


      expect(result).toEqual({
        files: [
          {
            id: mockStoredFile.id,
            originalName: mockStoredFile.originalName,
            mimetype: mockStoredFile.mimetype,
            size: mockStoredFile.size,
            url: mockStoredFile.url,
            createdAt: mockStoredFile.createdAt,
          },
        ],
        pagination: {
          total: mockListFilesResult.total,
          page: mockListFilesResult.page,
          limit: mockListFilesResult.limit,
          totalPages: mockListFilesResult.totalPages,
        },
        stats: mockListFilesResult.stats,
      });
      expect(uploadStorage.listFiles).toHaveBeenCalledWith({
        limit: 10,
        offset: 0,
        search: undefined,
        mimetype: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
    });

    it("should return paginated files with custom parameters", async () => {

      const listFilesDto = new ListFilesDto();
      listFilesDto.page = 2;
      listFilesDto.limit = 5;
      listFilesDto.search = "test";
      listFilesDto.mimetype = "image/jpeg";
      listFilesDto.sortBy = "size";
      listFilesDto.sortOrder = "asc";
      uploadStorage.listFiles.mockResolvedValue(mockListFilesResult);


      const result = await controller.listFiles(listFilesDto);


      expect(result).toEqual({
        files: [
          {
            id: mockStoredFile.id,
            originalName: mockStoredFile.originalName,
            mimetype: mockStoredFile.mimetype,
            size: mockStoredFile.size,
            url: mockStoredFile.url,
            createdAt: mockStoredFile.createdAt,
          },
        ],
        pagination: {
          total: mockListFilesResult.total,
          page: mockListFilesResult.page,
          limit: mockListFilesResult.limit,
          totalPages: mockListFilesResult.totalPages,
        },
        stats: mockListFilesResult.stats,
      });
      expect(uploadStorage.listFiles).toHaveBeenCalledWith({
        limit: 5,
        offset: 5,
        search: "test",
        mimetype: "image/jpeg",
        sortBy: "size",
        sortOrder: "asc",
      });
    });

    it("should return empty result when no files exist", async () => {

      const listFilesDto = new ListFilesDto();
      listFilesDto.page = 1;
      listFilesDto.limit = 10;
      const emptyResult: ListFilesResult = {
        files: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        stats: {
          totalFiles: 0,
          totalSize: 0,
          totalSizeMB: 0,
        },
      };
      uploadStorage.listFiles.mockResolvedValue(emptyResult);


      const result = await controller.listFiles(listFilesDto);


      expect(result).toEqual({
        files: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
        },
        stats: {
          totalFiles: 0,
          totalSize: 0,
          totalSizeMB: 0,
        },
      });
      expect(uploadStorage.listFiles).toHaveBeenCalledWith({
        limit: 10,
        offset: 0,
        search: undefined,
        mimetype: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      });
    });
  });
});
