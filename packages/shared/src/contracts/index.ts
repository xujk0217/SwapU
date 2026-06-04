import { z } from "zod";

const uuidSchema = z.string().uuid();
const nonEmptyString = z.string().trim().min(1);
const priceSchema = z.coerce.number().min(0).finite().multipleOf(0.01);

export const productCategorySchema = z.enum([
  "textbooks",
  "electronics",
  "furniture",
  "clothing",
  "sports",
  "tickets",
  "dorm",
  "other"
]);

export const productStatusSchema = z.enum(["active", "reserved", "sold", "completed", "delisted"]);
export const chatStatusSchema = z.enum(["active", "closed"]);
export const messageTypeSchema = z.enum(["text", "image", "quick_reply", "product_card", "system"]);
export const messageStatusSchema = z.enum(["sent", "read"]);
export const transactionStatusSchema = z.enum(["reserved", "sold", "completed"]);
export const reportTargetTypeSchema = z.enum(["user", "product", "message"]);
export const reportReasonSchema = z.enum(["scam", "fake_product", "inappropriate", "spam"]);
export const reportStatusSchema = z.enum(["pending", "resolved", "dismissed"]);
export const notificationTypeSchema = z.enum([
  "email_verification",
  "product_reserved",
  "product_sold",
  "chat_message",
  "transaction_update",
  "review_received",
  "report_update",
  "system"
]);
export const devicePlatformSchema = z.enum(["ios", "android"]);

export const schoolSchema = z
  .object({
    id: uuidSchema,
    name: nonEmptyString,
    coordinate_lat: z.number().finite().nullable().optional(),
    coordinate_lng: z.number().finite().nullable().optional(),
    createdAt: z.coerce.date()
  })
  .strict();

export const schoolDomainSchema = z
  .object({
    id: uuidSchema,
    schoolId: uuidSchema,
    domain: nonEmptyString.toLowerCase(),
    isActive: z.boolean().default(true),
    createdAt: z.coerce.date()
  })
  .strict();

export const createUserDtoSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).max(128),
    nickname: nonEmptyString.max(40),
    avatarUrl: z.string().url().optional(),
    schoolId: uuidSchema,
    year: z.number().int().min(1).max(10).optional(),
    department: nonEmptyString.max(80).optional()
  })
  .strict();

export const loginDtoSchema = z
  .object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1)
  })
  .strict();

export const userSchema = z
  .object({
    id: uuidSchema,
    email: z.string().email(),
    passwordHash: nonEmptyString,
    nickname: nonEmptyString,
    avatarUrl: z.string().url().nullable().optional(),
    schoolId: uuidSchema,
    year: z.number().int().nullable().optional(),
    department: z.string().nullable().optional(),
    isVerified: z.boolean(),
    isAdmin: z.boolean(),
    isBlocked: z.boolean(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date()
  })
  .strict();

export const emailVerificationCodeSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    code: nonEmptyString,
    expiresAt: z.coerce.date(),
    usedAt: z.coerce.date().nullable().optional(),
    createdAt: z.coerce.date()
  })
  .strict();

export const refreshTokenSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    tokenHash: nonEmptyString,
    expiresAt: z.coerce.date(),
    isRevoked: z.boolean(),
    createdAt: z.coerce.date()
  })
  .strict();

export const createProductDtoSchema = z
  .object({
    title: nonEmptyString.max(120),
    description: nonEmptyString.max(5000),
    price: priceSchema,
    category: productCategorySchema,
    schoolId: uuidSchema,
    imageUrls: z.array(z.string().url()).max(8).default([])
  })
  .strict();

export const updateProductDtoSchema = z
  .object({
    title: nonEmptyString.max(120).optional(),
    description: nonEmptyString.max(5000).optional(),
    price: priceSchema.optional(),
    category: productCategorySchema.optional(),
    status: productStatusSchema.optional(),
    imageUrls: z.array(z.string().url()).max(8).optional()
  })
  .strict();

export const productFiltersSchema = z
  .object({
    schoolId: uuidSchema.optional(),
    category: productCategorySchema.optional(),
    status: productStatusSchema.optional(),
    minPrice: priceSchema.optional(),
    maxPrice: priceSchema.optional(),
    query: z.string().trim().max(120).optional(),
    sellerId: uuidSchema.optional()
  })
  .strict()
  .refine((value) => value.minPrice === undefined || value.maxPrice === undefined || value.minPrice <= value.maxPrice, {
    path: ["maxPrice"],
    message: "maxPrice must be greater than or equal to minPrice"
  });

const allowedProductStatusTransitions: Record<z.infer<typeof productStatusSchema>, z.infer<typeof productStatusSchema>[]> = {
  active: ["reserved", "sold", "delisted"],
  reserved: ["active", "sold", "delisted"],
  sold: ["completed"],
  completed: [],
  delisted: ["active"]
};

export const productStatusTransitionSchema = z
  .object({
    from: productStatusSchema,
    to: productStatusSchema
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.from === value.to) {
      return;
    }
    if (!allowedProductStatusTransitions[value.from].includes(value.to)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["to"],
        message: `Invalid product status transition from ${value.from} to ${value.to}`
      });
    }
  });

export const productImageSchema = z
  .object({
    id: uuidSchema,
    productId: uuidSchema,
    imageUrl: z.string().url(),
    order: z.number().int().min(0),
    createdAt: z.coerce.date()
  })
  .strict();

export const productSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    title: nonEmptyString,
    description: nonEmptyString,
    price: priceSchema,
    category: productCategorySchema,
    status: productStatusSchema,
    schoolId: uuidSchema,
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date()
  })
  .strict();

export const favoriteSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    productId: uuidSchema.nullable().optional(),
    sellerId: uuidSchema.nullable().optional(),
    createdAt: z.coerce.date()
  })
  .strict()
  .refine((value) => Boolean(value.productId) !== Boolean(value.sellerId), {
    message: "Exactly one of productId or sellerId is required"
  });

export const createChatDtoSchema = z
  .object({
    productId: uuidSchema,
    buyerId: uuidSchema,
    sellerId: uuidSchema
  })
  .strict();

export const chatSchema = z
  .object({
    id: uuidSchema,
    productId: uuidSchema,
    buyerId: uuidSchema,
    sellerId: uuidSchema,
    status: chatStatusSchema,
    createdAt: z.coerce.date()
  })
  .strict();

export const sendMessageDtoSchema = z
  .object({
    chatId: uuidSchema,
    senderId: uuidSchema,
    type: messageTypeSchema,
    content: nonEmptyString.max(4000),
    imageUrl: z.string().url().optional(),
    productSnapshot: z.record(z.unknown()).optional()
  })
  .strict();

export const messageSchema = z
  .object({
    id: uuidSchema,
    chatId: uuidSchema,
    senderId: uuidSchema,
    type: messageTypeSchema,
    content: z.string(),
    imageUrl: z.string().url().nullable().optional(),
    productSnapshot: z.record(z.unknown()).nullable().optional(),
    status: messageStatusSchema,
    createdAt: z.coerce.date()
  })
  .strict();

export const transactionSchema = z
  .object({
    id: uuidSchema,
    productId: uuidSchema,
    buyerId: uuidSchema,
    sellerId: uuidSchema,
    status: transactionStatusSchema,
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date()
  })
  .strict();

export const createReviewDtoSchema = z
  .object({
    transactionId: uuidSchema,
    reviewerId: uuidSchema,
    revieweeId: uuidSchema,
    score: z.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).optional()
  })
  .strict();

export const reviewSchema = z
  .object({
    id: uuidSchema,
    transactionId: uuidSchema,
    reviewerId: uuidSchema,
    revieweeId: uuidSchema,
    score: z.number().int().min(1).max(5),
    comment: z.string().nullable().optional(),
    createdAt: z.coerce.date()
  })
  .strict();

export const createReportDtoSchema = z
  .object({
    reporterId: uuidSchema,
    targetType: reportTargetTypeSchema,
    targetId: uuidSchema,
    reason: reportReasonSchema,
    description: nonEmptyString.max(2000)
  })
  .strict();

export const reportSchema = z
  .object({
    id: uuidSchema,
    reporterId: uuidSchema,
    targetType: reportTargetTypeSchema,
    targetId: uuidSchema,
    reason: reportReasonSchema,
    description: z.string(),
    status: reportStatusSchema,
    resolvedById: uuidSchema.nullable().optional(),
    resolvedAt: z.coerce.date().nullable().optional(),
    createdAt: z.coerce.date()
  })
  .strict();

export const notificationSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    type: notificationTypeSchema,
    title: nonEmptyString,
    body: nonEmptyString,
    data: z.record(z.unknown()).nullable().optional(),
    isRead: z.boolean(),
    createdAt: z.coerce.date()
  })
  .strict();

export const deviceTokenSchema = z
  .object({
    id: uuidSchema,
    userId: uuidSchema,
    token: nonEmptyString,
    platform: devicePlatformSchema,
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date()
  })
  .strict();

export const adminAuditLogSchema = z
  .object({
    id: uuidSchema,
    adminId: uuidSchema,
    action: nonEmptyString,
    targetType: nonEmptyString,
    targetId: nonEmptyString,
    reason: z.string(),
    createdAt: z.coerce.date()
  })
  .strict();

export const createFavoriteDtoSchema = z
  .object({
    userId: uuidSchema,
    productId: uuidSchema.optional(),
    sellerId: uuidSchema.optional()
  })
  .strict()
  .refine((value) => Boolean(value.productId) !== Boolean(value.sellerId), {
    message: "Exactly one of productId or sellerId is required"
  });

export const registerDeviceTokenDtoSchema = z
  .object({
    userId: uuidSchema,
    token: nonEmptyString,
    platform: devicePlatformSchema
  })
  .strict();

export type ProductCategory = z.infer<typeof productCategorySchema>;
export type ProductStatus = z.infer<typeof productStatusSchema>;
export type School = z.infer<typeof schoolSchema>;
export type SchoolDomain = z.infer<typeof schoolDomainSchema>;
export type User = z.infer<typeof userSchema>;
export type EmailVerificationCode = z.infer<typeof emailVerificationCodeSchema>;
export type RefreshToken = z.infer<typeof refreshTokenSchema>;
export type Product = z.infer<typeof productSchema>;
export type ProductImage = z.infer<typeof productImageSchema>;
export type Favorite = z.infer<typeof favoriteSchema>;
export type Chat = z.infer<typeof chatSchema>;
export type Message = z.infer<typeof messageSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Report = z.infer<typeof reportSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type DeviceToken = z.infer<typeof deviceTokenSchema>;
export type AdminAuditLog = z.infer<typeof adminAuditLogSchema>;
export type CreateUserDto = z.infer<typeof createUserDtoSchema>;
export type LoginDto = z.infer<typeof loginDtoSchema>;
export type CreateProductDto = z.infer<typeof createProductDtoSchema>;
export type UpdateProductDto = z.infer<typeof updateProductDtoSchema>;
export type ProductFilters = z.infer<typeof productFiltersSchema>;
export type CreateChatDto = z.infer<typeof createChatDtoSchema>;
export type SendMessageDto = z.infer<typeof sendMessageDtoSchema>;
export type CreateReviewDto = z.infer<typeof createReviewDtoSchema>;
export type CreateReportDto = z.infer<typeof createReportDtoSchema>;
