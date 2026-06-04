import { Injectable } from "@nestjs/common";

@Injectable()
export class DevMailService {
  async sendVerificationCode(email: string, code: string): Promise<void> {
    console.log(`[SwapU dev mail] verification_code email=${email} code=${code}`);
  }
}
