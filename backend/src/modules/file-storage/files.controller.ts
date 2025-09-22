import {
  Controller,
  Get,
  Inject,
  NotFoundException,
  Param,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";
import {
  IUploadStorage,
  UPLOAD_STORAGE_TOKEN,
} from "src/infra/object-storage/interfaces/upload-storage.interface";
import { ListFilesDto } from "./dto/list-files.dto";

@ApiTags("files")
@Controller("files")
export class FilesController {
  constructor(
    @Inject(UPLOAD_STORAGE_TOKEN)
    private readonly uploadStorage: IUploadStorage
  ) {}

  @Get(":id")
  @ApiOperation({ summary: "Baixar arquivo por ID" })
  @ApiParam({
    name: "id",
    description: "ID do arquivo",
    example: "507f1f77bcf86cd799439011",
  })
  @ApiResponse({
    status: 200,
    description: "Arquivo retornado com sucesso",
    content: {
      "image/*": {
        schema: {
          type: "string",
          format: "binary",
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: "Arquivo não encontrado" })
  async getFile(@Param("id") id: string, @Res() res: Response) {
    const file = await this.uploadStorage.getFile(id);

    if (!file) {
      throw new NotFoundException("File not found");
    }

    res.set({
      "Content-Type": file.mimetype,
      "Content-Length": file.size.toString(),
      "Content-Disposition": `inline; filename="${file.originalName}"`,
    });

    res.send(file.buffer);
  }

  @Get()
  @ApiOperation({
    summary: "Listar todos os arquivos com paginação, filtro e ordenação",
  })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Número da página (começando em 1)",
    example: 1,
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Número de arquivos por página",
    example: 10,
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description: "Filtrar por nome do arquivo",
    example: "photo",
  })
  @ApiQuery({
    name: "mimetype",
    required: false,
    type: String,
    description: "Filtrar por tipo MIME",
    example: "image/jpeg",
  })
  @ApiQuery({
    name: "sortBy",
    required: false,
    type: String,
    description: "Campo para ordenação",
    example: "createdAt",
  })
  @ApiQuery({
    name: "sortOrder",
    required: false,
    type: String,
    description: "Direção da ordenação",
    example: "desc",
  })
  @ApiResponse({
    status: 200,
    description: "Lista de arquivos retornada com sucesso",
    schema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string", example: "507f1f77bcf86cd799439011" },
              originalName: { type: "string", example: "photo.jpg" },
              mimetype: { type: "string", example: "image/jpeg" },
              size: { type: "number", example: 1024 },
              url: {
                type: "string",
                example: "http://localhost:3000/api/files/photo.jpg",
              },
              createdAt: { type: "string", format: "date-time" },
            },
          },
        },
        pagination: {
          type: "object",
          properties: {
            total: { type: "number", example: 100 },
            page: { type: "number", example: 1 },
            limit: { type: "number", example: 10 },
            totalPages: { type: "number", example: 10 },
          },
        },
        stats: {
          type: "object",
          properties: {
            totalFiles: { type: "number", example: 10 },
            totalSize: { type: "number", example: 1048576 },
            totalSizeMB: { type: "number", example: 1.0 },
          },
        },
      },
    },
  })
  async listFiles(@Query() listFilesDto: ListFilesDto) {
    const params = {
      limit: listFilesDto.limit || 10,
      offset: listFilesDto.offset,
      search: listFilesDto.search,
      mimetype: listFilesDto.mimetype,
      sortBy: listFilesDto.sortBy || "createdAt",
      sortOrder: listFilesDto.sortOrder || "desc",
    };

    const result = await this.uploadStorage.listFiles(params);

    return {
      files: result.files.map((file) => ({
        id: file.id,
        originalName: file.originalName,
        mimetype: file.mimetype,
        size: file.size,
        url: file.url,
        createdAt: file.createdAt,
      })),
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      stats: result.stats,
    };
  }
}
