import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const preregistrations = pgTable("preregistrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPreregistrationSchema = createInsertSchema(preregistrations).pick({
  email: true,
});

export type InsertPreregistration = z.infer<typeof insertPreregistrationSchema>;
export type Preregistration = typeof preregistrations.$inferSelect;

export const materialSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("text_box"),
    title: z.string().optional(),
    content: z.string(),
  }),
  z.object({
    type: z.literal("conversation"),
    title: z.string().optional(),
    lines: z.array(z.object({
      speaker: z.string(),
      text: z.string(),
    })),
  }),
  z.object({
    type: z.literal("table"),
    title: z.string().optional(),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
    note: z.string().optional(),
  }),
  z.object({
    type: z.literal("chart"),
    title: z.string().optional(),
    data: z.object({
      labels: z.array(z.string()),
      values: z.array(z.number()),
    }),
  }),
  z.object({
    type: z.literal("image"),
    url: z.string(),
    alt_text: z.string().optional(),
  }),
]);

export type ProblemMaterial = z.infer<typeof materialSchema>;

export const problemSchema = z.object({
  subjectId: z.string(),
  unitId: z.string(),
  kind: z.enum(["choice", "ox"]),
  q: z.string(),
  s1: z.string().optional(),
  s2: z.string().optional(),
  s3: z.string().optional(),
  s4: z.string().optional(),
  a: z.string(),
  explain: z.string(),
  data: materialSchema.optional(),
});

export type Problem = z.infer<typeof problemSchema>;

export const quizSessionSchema = z.object({
  subject: z.string(),
  problems: z.array(problemSchema),
  currentIndex: z.number(),
  answers: z.array(z.object({
    problemIndex: z.number(),
    userAnswer: z.string(),
    isCorrect: z.boolean(),
  })),
});

export type QuizSession = z.infer<typeof quizSessionSchema>;

export const quizResultSchema = z.object({
  subject: z.string(),
  totalQuestions: z.number(),
  correctAnswers: z.number(),
  unitStats: z.array(z.object({
    unitId: z.string(),
    total: z.number(),
    correct: z.number(),
    percentage: z.number(),
  })),
});

export type QuizResult = z.infer<typeof quizResultSchema>;
