import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/shared/dto/pagination.dto";

export class ListFilesDto extends PaginationDto {
  @ApiPropertyOptional({
    description: "Filtrar por nome do arquivo",
    example: "photo",
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: "Filtrar por tipo MIME",
    example: "image/jpeg",
  })
  @IsOptional()
  @IsString()
  mimetype?: string;

  @ApiPropertyOptional({
    description: "Campo para ordenação",
    example: "createdAt",
    enum: ["originalName", "mimetype", "size", "createdAt"],
  })
  @IsOptional()
  @IsIn(["originalName", "mimetype", "size", "createdAt"])
  sortBy?: string = "createdAt";

  @ApiPropertyOptional({
    description: "Direção da ordenação",
    example: "desc",
    enum: ["asc", "desc"],
  })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc";
}
