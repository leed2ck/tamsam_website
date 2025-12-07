import { type User, type InsertUser, type Problem, type InsertPreregistration, type Preregistration } from "@shared/schema";
import { randomUUID } from "crypto";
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
      columns: true,
      skip_empty_lines: true,
      bom: true,
    }) as CSVRow[];

    return records.map((row) => ({
      subjectId: row.subjectId,
      unitId: row.unitId,
      kind: row.kind as "choice" | "ox",
      q: row.q,
      s1: row.s1 || undefined,
      s2: row.s2 || undefined,
      s3: row.s3 || undefined,
      s4: row.s4 || undefined,
      a: row.a,
      explain: row.explain,
      data: parseCSVData(row.data),
    }));
  } catch (error) {
    console.error(`Error loading CSV from ${filePath}:`, error);
    return [];
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private preregistrations: Map<string, Preregistration>;
  private problems: Map<string, Problem[]>;

  constructor() {
    this.users = new Map();
    this.preregistrations = new Map();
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
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProblems(subject: string, count: number = 5): Promise<Problem[]> {
    const allProblems = this.problems.get(subject) || [];
    if (allProblems.length === 0) return [];

    const problemsWithData = allProblems.filter(p => p.data);
    const problemsWithoutData = allProblems.filter(p => !p.data);

    const shuffledWithData = [...problemsWithData].sort(() => Math.random() - 0.5);
    const shuffledWithoutData = [...problemsWithoutData].sort(() => Math.random() - 0.5);

    const selectedWithData = shuffledWithData.slice(0, Math.min(2, shuffledWithData.length));
    const remaining = count - selectedWithData.length;
    const selectedWithoutData = shuffledWithoutData.slice(0, remaining);

    const selected = [...selectedWithData, ...selectedWithoutData];
    return selected.sort(() => Math.random() - 0.5);
  }

  async createPreregistration(data: InsertPreregistration): Promise<Preregistration> {
    const id = randomUUID();
    const preregistration: Preregistration = {
      ...data,
      id,
      createdAt: new Date(),
    };
    this.preregistrations.set(id, preregistration);
    return preregistration;
  }

  async getPreregistrationByEmail(email: string): Promise<Preregistration | undefined> {
    return Array.from(this.preregistrations.values()).find(
      (p) => p.email === email,
    );
  }
}

export const storage = new MemStorage();
