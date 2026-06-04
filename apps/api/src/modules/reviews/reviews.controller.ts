import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import type { AuthUser } from "../../common/auth.types";
import { Auth } from "../../common/decorators/auth.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Verified } from "../../common/decorators/verified.decorator";
import { ReviewsService } from "./reviews.service";

@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Auth()
  @Verified()
  @Post("transactions/:id/reviews")
  create(@Param("id") transactionId: string, @Body() body: Parameters<ReviewsService["create"]>[1], @CurrentUser() user: AuthUser) {
    return this.reviews.create(transactionId, body, user);
  }

  @Get("users/:id/reviews")
  listForUser(@Param("id") userId: string) {
    return this.reviews.listForUser(userId);
  }
}
