import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ConsoleModule } from "../../console/console.module";
import { SchoolsModule } from "../schools/schools.module";
import { UsersModule } from "../users/users.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";

@Module({
  imports: [JwtModule.register({}), SchoolsModule, UsersModule, ConsoleModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService]
})
export class AuthModule {}
