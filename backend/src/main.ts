import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      validateCustomDecorators: true,
    })
  );
  const config = new DocumentBuilder()
    .setTitle("TagMe API")
    .setDescription("API para gerenciamento de itens com upload de imagens")
    .setVersion("1.0")
    .addTag("items", "Operações relacionadas a itens")
    .addTag("files", "Operações relacionadas a arquivos")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(3000);
  console.log("Application is running on: http://localhost:3000");
  console.log(
    "Swagger documentation available at: http://localhost:3000/api/docs"
  );
}
bootstrap();
