import { Injectable } from "@nestjs/common";

type DeviceToken = { token: string; platform: string };
type PushPayload = { title: string; body: string; data?: Record<string, unknown> | null };

@Injectable()
export class FakePushService {
  async send(userId: string, devices: DeviceToken[], payload: PushPayload): Promise<void> {
    for (const device of devices) {
      console.log(`[fake-push] user=${userId} platform=${device.platform} token=${device.token} title=${payload.title} body=${payload.body} data=${JSON.stringify(payload.data ?? {})}`);
    }
  }
}
