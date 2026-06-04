import { z } from "zod";

export const nonEmptyStringSchema = z.string().trim().min(1);
export type NonEmptyString = z.infer<typeof nonEmptyStringSchema>;

export const swapuPlaceholder = {
  project: "SwapU",
  locale: "zh-TW"
} as const;
