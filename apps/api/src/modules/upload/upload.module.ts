import { Module } from "@nestjs/common";
import { PrismaModule } from "../../prisma/prisma.module";
import { LocalStorageAdapter } from "./local-storage.adapter";
import { R2StorageAdapter } from "./r2-storage.adapter";
import { STORAGE_ADAPTER } from "./storage.adapter";
import { UploadController } from "./upload.controller";
import { UploadService } from "./upload.service";

@Module({
  imports: [PrismaModule],
  controllers: [UploadController],
  providers: [
    UploadService,
    LocalStorageAdapter,
    {
      provide: STORAGE_ADAPTER,
      inject: [LocalStorageAdapter],
      useFactory: (local: LocalStorageAdapter) => (process.env.UPLOAD_STORAGE === "r2" ? new R2StorageAdapter() : local)
    }
  ],
  exports: [UploadService]
})
export class UploadModule {}
