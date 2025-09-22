import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateItemDto {
  @ApiProperty({
    description: "Título do item",
    example: "Item atualizado",
    minLength: 3,
    maxLength: 100,
  })
  @IsNotEmpty({ message: "Título é obrigatório" })
  @IsString({ message: "Título deve ser uma string" })
  @MinLength(3, { message: "Título deve ter pelo menos 3 caracteres" })
  @MaxLength(100, { message: "Título deve ter no máximo 100 caracteres" })
  title: string;

  @ApiProperty({
    description: "Descrição detalhada do item",
    example: "Esta é uma descrição atualizada do item",
    minLength: 10,
    maxLength: 500,
  })
  @IsNotEmpty({ message: "Descrição é obrigatória" })
  @IsString({ message: "Descrição deve ser uma string" })
  @MinLength(10, { message: "Descrição deve ter pelo menos 10 caracteres" })
  @MaxLength(500, { message: "Descrição deve ter no máximo 500 caracteres" })
  description: string;
}
