import { type User, type InsertUser, type Problem, type InsertPreregistration, type Preregistration, users, preregistrations } from "@shared/schema";
import { eq } from "drizzle-orm";
import { db } from "./db";
import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getProblems(subject: string, count?: number): Promise<Problem[]>;
  createPreregistration(data: InsertPreregistration): Promise<Preregistration>;
  getPreregistrationByEmail(email: string): Promise<Preregistration | undefined>;
  getAllPreregistrations(): Promise<Preregistration[]>;
}

interface CSVRow {
  subjectId: string;
  unitId: string;
  kind: string;
  q: string;
  s1: string;
  s2: string;
  s3: string;
  s4: string;
  a: string;
  explain: string;
  data: string;
}

function parseCSVData(dataString: string): Problem["data"] {
  if (!dataString || dataString.trim() === "") return undefined;
  try {
    return JSON.parse(dataString);
  } catch {
    return undefined;
  }
}

function loadProblemsFromCSV(filePath: string): Problem[] {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const records = parse(content, {
      columns: (headers: string[]) => headers.map(h => h.trim()),
      skip_empty_lines: true,
      bom: true,
      trim: true,
    }) as CSVRow[];

    return records.map((row) => ({
      subjectId: row.subjectId?.trim() || "",
      unitId: row.unitId?.trim() || "",
      kind: (row.kind?.trim() || "ox") as "choice" | "ox",
      q: row.q?.trim() || "",
      s1: row.s1?.trim() || undefined,
      s2: row.s2?.trim() || undefined,
      s3: row.s3?.trim() || undefined,
      s4: row.s4?.trim() || undefined,
      a: row.a?.trim() || "",
      explain: row.explain?.trim() || "",
      data: parseCSVData(row.data),
    })).filter(p => p.q && p.a);
  } catch (error) {
    console.error(`Error loading CSV from ${filePath}:`, error);
    return [];
  }
}

export class DatabaseStorage implements IStorage {
  private problems: Map<string, Problem[]>;

  constructor() {
    this.problems = new Map();
    this.loadAllProblems();
  }

  private loadAllProblems() {
    const assetsPath = path.join(process.cwd(), "attached_assets");
    
    const csvFiles: { subject: string; file: string }[] = [
      { subject: "윤리와사상", file: "윤리와_사상_문제은행_-_data_변환_1765080249188.csv" },
      { subject: "생활과윤리", file: "생활과_윤리_문제은행_-_컬럼_매칭_-_복사본_1765080587103.csv" },
      { subject: "사회문화", file: "사회문화_문제은행_-_컬럼_매칭_1765080587104.csv" },
    ];

    for (const { subject, file } of csvFiles) {
      const filePath = path.join(assetsPath, file);
      const problems = loadProblemsFromCSV(filePath);
      this.problems.set(subject, problems);
      console.log(`Loaded ${problems.length} problems for ${subject}`);
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getProblems(subject: string, count: number = 5): Promise<Problem[]> {
    const allProblems = this.problems.get(subject) || [];
    if (allProblems.length === 0) return [];

    const hasMeaningfulData = (p: Problem): boolean => {
      if (!p.data) return false;
      if (p.data.type === "text_box" && (!p.data.content || p.data.content.trim() === "")) return false;
      if (p.data.type === "conversation" && (!p.data.lines || p.data.lines.length === 0)) return false;
      if (p.data.type === "table" && (!p.data.rows || p.data.rows.length === 0)) return false;
      return true;
    };

    const problemsWithData = allProblems.filter(hasMeaningfulData);
    const problemsWithoutData = allProblems.filter(p => !hasMeaningfulData(p));

    const shuffledWithData = [...problemsWithData].sort(() => Math.random() - 0.5);
    const shuffledWithoutData = [...problemsWithoutData].sort(() => Math.random() - 0.5);

    const targetWithData = Math.min(2, shuffledWithData.length);
    const selectedWithData = shuffledWithData.slice(0, targetWithData);
    
    const remaining = count - selectedWithData.length;
    const selectedWithoutData = shuffledWithoutData.slice(0, remaining);

    let selected = [...selectedWithData, ...selectedWithoutData];
    
    if (selected.length < count && shuffledWithData.length > targetWithData) {
      const additional = shuffledWithData.slice(targetWithData, targetWithData + (count - selected.length));
      selected = [...selected, ...additional];
    }
    
    return selected.sort(() => Math.random() - 0.5).slice(0, count);
  }

  async createPreregistration(data: InsertPreregistration): Promise<Preregistration> {
    const result = await db.insert(preregistrations).values(data).returning();
    return result[0];
  }

  async getPreregistrationByEmail(email: string): Promise<Preregistration | undefined> {
    const result = await db.select().from(preregistrations).where(eq(preregistrations.email, email));
    return result[0];
  }

  async getAllPreregistrations(): Promise<Preregistration[]> {
    return await db.select().from(preregistrations);
  }
}

export const storage = new DatabaseStorage();
