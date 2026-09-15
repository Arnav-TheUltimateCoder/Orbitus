import { z } from "zod";

export const quizGenerateSchema = z.object({
  text: z.string().max(20000).optional().default(""),
  imageBase64: z.string().max(4_000_000).optional(),
  mimeType: z.string().max(100).optional().default("image/jpeg"),
  subject: z.string().max(80).optional().default("Science"),
  topic: z.string().max(120).optional().default("General Curriculum"),
});

export const attendanceSchema = z.object({
  student_id: z.string().uuid(),
  status: z.enum(["present", "absent", "late", "excused"]),
  session_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().max(500).optional(),
});

export const telemetrySchema = z.object({
  bus_id: z.string().min(1).max(64),
  lat: z.number().gte(-90).lte(90),
  lng: z.number().gte(-180).lte(180),
  speed: z.number().int().gte(0).lte(200),
  heading: z.number().int().gte(0).lt(360),
  delay_minutes: z.number().int().gte(-180).lte(180),
  is_offline: z.boolean(),
});

export const incidentSchema = z.object({
  kind: z.string().min(1).max(64),
  summary: z.string().min(1).max(500),
  details: z.record(z.string(), z.unknown()).optional(),
});

export const quizPublishSchema = z.object({
  title: z.string().min(1).max(160),
  topic: z.string().max(120),
  questions: z.array(z.object({
    question: z.string().min(1).max(2_000),
    options: z.array(z.string().min(1).max(500)).min(2).max(6),
    correctAnswer: z.number().int().nonnegative(),
    explanation: z.string().max(2_000).optional(),
    bloomsTaxonomy: z.string().max(64).optional(),
  }).refine((question) => question.correctAnswer < question.options.length)).min(1).max(30),
});
