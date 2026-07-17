import { z } from "zod";

export const getAnnouncementsSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val, 10) : 1)),
  search: z.string().optional(),
  sort: z.enum(["newest", "oldest"]).optional().default("newest"),
});

export const announcementIdSchema = z.object({
  id: z.string().transform((val) => parseInt(val, 10)),
});

export const createAnnouncementSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10),
  price: z.number().positive(),
  category: z.string().min(1),
});

export const updateAnnouncementSchema = createAnnouncementSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Body must contain at least one field to update",
  });
