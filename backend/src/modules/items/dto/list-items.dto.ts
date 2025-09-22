import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString } from "class-validator";
import { PaginationDto } from "src/shared/dto/pagination.dto";

export class ListItemsDto extends PaginationDto {
  @ApiPropertyOptional({
    description: "Filtrar por termo de busca (busca em título e descrição)",
    example: "exemplo",
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: "Campo para ordenação",
    example: "createdAt",
    enum: ["title", "description", "createdAt", "updatedAt"],
  })
  @IsOptional()
  @IsIn(["title", "description", "createdAt", "updatedAt"])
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
