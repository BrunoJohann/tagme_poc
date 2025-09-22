import { IsMongoId, IsNotEmpty } from "class-validator";

export class ParamsDto {
  @IsNotEmpty({ message: "ID é obrigatório" })
  @IsMongoId({ message: "ID deve ser um ObjectId válido do MongoDB" })
  id: string;
}
