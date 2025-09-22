import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { CreateItemDto } from "./dto/create-item.dto";
import { ListItemsDto } from "./dto/list-items.dto";
import { ParamsDto } from "./dto/params.dto";
import { UpdateItemDto } from "./dto/update-item.dto";
import { ItemsService } from "./items.service";

@ApiTags("items")
@Controller("items")
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @ApiOperation({ summary: "Criar um novo item" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Dados do item e arquivo de imagem (opcional)",
    schema: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Título do item",
          example: "Item de exemplo",
        },
        description: {
          type: "string",
          description: "Descrição do item",
          example: "Esta é uma descrição detalhada do item",
        },
        photo: {
          type: "string",
          format: "binary",
          description: "Imagem do item (opcional, máximo 5MB)",
        },
      },
      required: ["title", "description", "photo"],
    },
  })
  @ApiResponse({
    status: 201,
    description: "Item criado com sucesso",
    schema: {
      type: "object",
      properties: {
        id: { type: "string", example: "507f1f77bcf86cd799439011" },
        title: { type: "string", example: "Item de exemplo" },
        description: { type: "string", example: "Descrição do item" },
        photoUrl: {
          type: "string",
          example: "http://localhost:3000/api/files/photo.jpg",
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
  })
  @ApiResponse({ status: 400, description: "Dados inválidos" })
  @UseInterceptors(FileInterceptor("photo"))
  create(
    @Body() createItemDto: CreateItemDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({
            fileType: /^(image\/jpeg|image\/jpg|image\/png)$/,
          }),
        ],
        fileIsRequired: true,
      })
    )
    file: Express.Multer.File
  ) {
    return this.itemsService.create(createItemDto, file);
  }

  @Get()
  @ApiOperation({
    summary: "Listar todos os itens com paginação, filtro e ordenação",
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
    description: "Número de itens por página",
    example: 10,
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description: "Filtrar por termo de busca",
    example: "exemplo",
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
    description: "Lista de itens retornada com sucesso",
    schema: {
      type: "object",
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string", example: "507f1f77bcf86cd799439011" },
              title: { type: "string", example: "Item de exemplo" },
              description: { type: "string", example: "Descrição do item" },
              photoUrl: {
                type: "string",
                example: "http://localhost:3000/api/files/photo.jpg",
              },
              createdAt: { type: "string", format: "date-time" },
              updatedAt: { type: "string", format: "date-time" },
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
      },
    },
  })
  findAll(@Query() listItemsDto: ListItemsDto) {
    return this.itemsService.findAll(listItemsDto);
  }

  @Get(":id")
  @ApiOperation({ summary: "Buscar item por ID" })
  @ApiParam({
    name: "id",
    description: "ID do item",
    example: "507f1f77bcf86cd799439011",
  })
  @ApiResponse({
    status: 200,
    description: "Item encontrado com sucesso",
    schema: {
      type: "object",
      properties: {
        id: { type: "string", example: "507f1f77bcf86cd799439011" },
        title: { type: "string", example: "Item de exemplo" },
        description: { type: "string", example: "Descrição do item" },
        photoUrl: {
          type: "string",
          example: "http://localhost:3000/api/files/photo.jpg",
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
  })
  @ApiResponse({ status: 404, description: "Item não encontrado" })
  findOne(@Param() params: ParamsDto) {
    return this.itemsService.findOne(params.id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Atualizar item por ID" })
  @ApiParam({
    name: "id",
    description: "ID do item",
    example: "507f1f77bcf86cd799439011",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    description: "Dados do item e arquivo de imagem (opcional)",
    schema: {
      type: "object",
      properties: {
        title: {
          type: "string",
          description: "Título do item",
          example: "Item atualizado",
        },
        description: {
          type: "string",
          description: "Descrição do item",
          example: "Esta é uma descrição atualizada do item",
        },
        photo: {
          type: "string",
          format: "binary",
          description: "Nova imagem do item (opcional, máximo 5MB)",
        },
      },
      required: ["title", "description"],
    },
  })
  @ApiResponse({
    status: 200,
    description: "Item atualizado com sucesso",
    schema: {
      type: "object",
      properties: {
        id: { type: "string", example: "507f1f77bcf86cd799439011" },
        title: { type: "string", example: "Item atualizado" },
        description: { type: "string", example: "Descrição atualizada" },
        photoUrl: {
          type: "string",
          example: "http://localhost:3000/api/files/photo.jpg",
        },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
      },
    },
  })
  @ApiResponse({ status: 404, description: "Item não encontrado" })
  @ApiResponse({ status: 400, description: "Dados inválidos" })
  @UseInterceptors(FileInterceptor("photo"))
  update(
    @Param() params: ParamsDto,
    @Body() updateItemDto: UpdateItemDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({
            fileType: /^(image\/jpeg|image\/jpg|image\/png)$/,
          }),
        ],
        fileIsRequired: false,
      })
    )
    file?: Express.Multer.File
  ) {
    return this.itemsService.update(params.id, updateItemDto, file);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Deletar item por ID" })
  @ApiParam({
    name: "id",
    description: "ID do item",
    example: "507f1f77bcf86cd799439011",
  })
  @ApiResponse({ status: 200, description: "Item deletado com sucesso" })
  @ApiResponse({ status: 404, description: "Item não encontrado" })
  remove(@Param() params: ParamsDto) {
    return this.itemsService.remove(params.id);
  }
}
