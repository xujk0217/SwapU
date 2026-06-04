import { Body, Controller, Param, Post } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { Auth } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import { TransactionsService } from "./transactions.service";

@Auth()
@Verified()
@Controller()
export class TransactionsController {
  constructor(private readonly transactions: TransactionsService) {}

  @Post("products/:id/reserve")
  reserve(@Param("id") productId: string, @Body() body: Parameters<TransactionsService["reserve"]>[1], @CurrentUser() user: AuthUser) {
    return this.transactions.reserve(productId, body, user);
  }

  @Post("products/:id/unreserve")
  unreserve(@Param("id") productId: string, @CurrentUser() user: AuthUser) {
    return this.transactions.unreserve(productId, user);
  }

  @Post("products/:id/sell")
  sell(@Param("id") productId: string, @Body() body: Parameters<TransactionsService["sell"]>[1] = {}, @CurrentUser() user: AuthUser) {
    return this.transactions.sell(productId, body, user);
  }

  @Post("transactions/:id/complete")
  complete(@Param("id") transactionId: string, @CurrentUser() user: AuthUser) {
    return this.transactions.complete(transactionId, user);
  }
}
