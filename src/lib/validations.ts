import { z } from "zod";

export const productCategories = [
  "saas",
  "mobile_app",
  "website",
  "ai_tool",
  "chrome_extension",
  "ui_kit",
  "open_source",
  "game",
  "other",
] as const;

export const pricingTypes = ["free", "freemium", "paid"] as const;

export const productSchema = z.object({
  name: z.string().min(1).max(60),
  tagline: z.string().min(1).max(120),
  description: z.string().max(2000).optional().or(z.literal("")),
  hero_image_url: z.string().url().optional().or(z.literal("")),
  screenshot_urls: z.array(z.string().url()).max(4).optional(),
  video_url: z.string().url().optional().or(z.literal("")),
  website_url: z.string().url().optional().or(z.literal("")),
  github_url: z.string().url().optional().or(z.literal("")),
  pricing_type: z.enum(pricingTypes),
  pricing_amount: z.number().positive().optional().nullable(),
  category: z.enum(productCategories),
  tags: z.array(z.string().max(20)).max(5).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export type ProductFormValues = z.infer<typeof productSchema>;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .slice(0, 80);
}
