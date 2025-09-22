import { Injectable } from "@nestjs/common";
import * as sharp from "sharp";

@Injectable()
export class ImageProcessingService {
  async processToSquare(buffer: Buffer, size: number = 512): Promise<Buffer> {
    try {
      const processedImage = await sharp(buffer)
        .resize(size, size, {
          fit: "cover",
          position: "center",
        })
        .jpeg({ quality: 90 })
        .toBuffer();

      return processedImage;
    } catch (error) {
      throw new Error(`Falha ao processar imagem: ${error.message}`);
    }
  }

  async isValidImage(buffer: Buffer): Promise<boolean> {
    try {
      const metadata = await sharp(buffer).metadata();
      return !!(metadata.width && metadata.height);
    } catch (error) {
      return false;
    }
  }
}
