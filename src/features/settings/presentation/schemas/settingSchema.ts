import { z } from "zod";
import { stripHtml } from "../../../../utility/sanitizer";

export const settingSchema = z.object({
  settingGroup: z
    .string()
    .transform(stripHtml)
    .pipe(z.string().min(1).max(80)),
  settingKey: z.string().trim().min(1).max(100),
  settingValue: z.string().max(4000),
});

export type SettingForm = z.infer<typeof settingSchema>;
