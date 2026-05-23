import { z } from "zod";

export const transactionSchema = z.object({
  amount: z.coerce.number().int().positive(),
  type: z.enum(["INCOME", "EXPENSE"]),
  date: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.string().min(1),
});

export const budgetSchema = z.object({
  categoryId: z.string().min(1),
  year: z.coerce.number().int(),
  month: z.coerce.number().int().min(1).max(12),
  amount: z.coerce.number().int().nonnegative(),
});

export const notificationSchema = z.object({
  budgetAlertEnabled: z.boolean(),
  budgetThresholdPercent: z.coerce.number().int().min(50).max(100),
  weeklyReportEnabled: z.boolean(),
  reminderEnabled: z.boolean(),
  reminderDayOfWeek: z.coerce.number().int().min(0).max(6),
  pushEnabled: z.boolean(),
  emailEnabled: z.boolean(),
  emailAddress: z.string().email().optional().or(z.literal("")),
});

export const receiptProcessSchema = z.object({
  storeName: z.string().optional(),
  purchasedAt: z.string().optional(),
  totalAmount: z.coerce.number().int().positive().optional(),
  categoryId: z.string().min(1),
  description: z.string().optional(),
});
