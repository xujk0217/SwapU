import { describe, expect, it } from "vitest";
import {
  createProductDtoSchema,
  createReportDtoSchema,
  createReviewDtoSchema,
  productFiltersSchema,
  productStatusTransitionSchema,
  updateProductDtoSchema
} from "../index";

const uuid = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

describe("SwapU shared contracts", () => {
  it("rejects invalid product status transitions", () => {
    expect(productStatusTransitionSchema.safeParse({ from: "active", to: "reserved" }).success).toBe(true);
    expect(productStatusTransitionSchema.safeParse({ from: "completed", to: "active" }).success).toBe(false);
    expect(productStatusTransitionSchema.safeParse({ from: "sold", to: "reserved" }).success).toBe(false);
  });

  it("rejects invalid report payloads", () => {
    expect(
      createReportDtoSchema.safeParse({
        reporterId: uuid,
        targetType: "product",
        targetId: uuid,
        reason: "fake_product",
        description: "The listing uses stolen images."
      }).success
    ).toBe(true);
    expect(
      createReportDtoSchema.safeParse({
        reporterId: uuid,
        targetType: "listing",
        targetId: uuid,
        reason: "payment_dispute",
        description: "bad"
      }).success
    ).toBe(false);
  });

  it("rejects invalid review scores", () => {
    expect(createReviewDtoSchema.safeParse({ transactionId: uuid, reviewerId: uuid, revieweeId: uuid, score: 5 }).success).toBe(true);
    expect(createReviewDtoSchema.safeParse({ transactionId: uuid, reviewerId: uuid, revieweeId: uuid, score: 0 }).success).toBe(false);
    expect(createReviewDtoSchema.safeParse({ transactionId: uuid, reviewerId: uuid, revieweeId: uuid, score: 6 }).success).toBe(false);
  });

  it("rejects payment and GPS fields across public DTO schemas", () => {
    const forbiddenPayload = {
      title: "Desk lamp",
      description: "Works well",
      price: 120,
      category: "dorm",
      schoolId: uuid,
      latitude: 25.01,
      longitude: 121.53,
      address: "Nope",
      paymentIntentId: "pi_123",
      escrowStatus: "held",
      refundId: "re_123",
      payoutId: "po_123",
      fee: 10
    };

    expect(createProductDtoSchema.safeParse(forbiddenPayload).success).toBe(false);
    expect(updateProductDtoSchema.safeParse({ status: "active", latitude: 25.01 }).success).toBe(false);
    expect(productFiltersSchema.safeParse({ schoolId: uuid, paymentMethod: "card" }).success).toBe(false);
  });
});
