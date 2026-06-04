import { Module } from "@nestjs/common";
import { DevMailService } from "./dev-mail.service";

@Module({ providers: [DevMailService], exports: [DevMailService] })
export class ConsoleModule {}
