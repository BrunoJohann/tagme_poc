import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Db, MongoClient } from "mongodb";
import { MongoMemoryServer } from "mongodb-memory-server";

@Injectable()
export class MemoryDatabaseService implements OnModuleInit, OnModuleDestroy {
  private mongoServer: MongoMemoryServer;
  private mongoClient: MongoClient;
  private db: Db;
  private isConnected = false;

  async onModuleInit() {
    try {
      console.log("Starting MongoDB Memory Server...");

      this.mongoServer = await MongoMemoryServer.create({
        binary: {
          version: "7.0.0",
        },
        instance: {
          dbName: "tagme-memory",
        },
      });

      const uri = this.mongoServer.getUri();
      console.log(`MongoDB Memory Server started at: ${uri}`);

      this.mongoClient = new MongoClient(uri);
      await this.mongoClient.connect();
      this.db = this.mongoClient.db("tagme-memory");
      this.isConnected = true;

      console.log("Connected to MongoDB Memory Server");
    } catch (error) {
      console.error("Failed to start MongoDB Memory Server:", error);
      this.isConnected = false;
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.mongoClient.close();
      await this.mongoServer.stop();
      this.isConnected = false;
      console.log("MongoDB Memory Server stopped");
    }
  }

  getDatabase(): Db {
    if (!this.isConnected) {
      throw new Error("Database not connected");
    }
    return this.db;
  }

  getConnectionUri(): string {
    if (!this.mongoServer) {
      throw new Error("MongoDB Memory Server not started");
    }
    return this.mongoServer.getUri();
  }

  async waitForConnection(): Promise<void> {
    if (!this.isConnected) {
      console.log("Waiting for MongoDB Memory Server to be ready...");

      if (!this.mongoServer) {
        try {
          await this.onModuleInit();
        } catch (error) {
          console.error("Failed to initialize MongoDB Memory Server:", error);
        }
      }

      let attempts = 0;
      const maxAttempts = 60;

      while (!this.isConnected && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;

        if (attempts % 10 === 0) {
          console.log(
            `Still waiting for MongoDB Memory Server... (${attempts}s)`
          );
        }
      }

      if (!this.isConnected) {
        throw new Error(
          "Failed to connect to MongoDB Memory Server after 60 seconds"
        );
      }

      console.log("MongoDB Memory Server is ready!");
    }
  }

  isDatabaseConnected(): boolean {
    return this.isConnected;
  }
}
