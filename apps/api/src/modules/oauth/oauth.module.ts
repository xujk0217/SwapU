import { Module } from "@nestjs/common";
import { AppleStrategy } from "./apple.strategy";
import { GoogleStrategy } from "./google.strategy";

@Module({ providers: [GoogleStrategy, AppleStrategy], exports: [GoogleStrategy, AppleStrategy] })
export class OAuthModule {}
