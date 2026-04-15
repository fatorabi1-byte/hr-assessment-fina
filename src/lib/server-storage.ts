// ═══════════════════════════════════════════════════════════════════
// Server-Side Storage - Dual Mode
//   • Local dev  → JSON file on disk
//   • Vercel deploy → Vercel KV (free Redis)
//   • Other VPS  → JSON file on disk
// ═══════════════════════════════════════════════════════════════════

import { promises as fs } from 'fs';
import path from 'path';

export interface StoredTestLink {
  token: string;
  candidateName: string;
  mobile: string;
  jobTitle?: string;
  orgLevel?: string;
  education?: string;
  createdAt: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'expired';
  expiresAt?: string;
}

export interface StoredTestResult {
  token: string;
  candidateName: string;
  mobile: string;
  answers: Record<string, number>;
  scores: { IQ: number; EQ: number; DISC: number; MBTI: number };
  overallScore: number;
  completedAt: string;
  durationSeconds?: number;
}

interface TestsData {
  links: StoredTestLink[];
  results: StoredTestResult[];
}

// ─── Detect environment ────────────────────────────────────
const isVercel = !!process.env.KV_REST_API_URL || !!process.env.KV_URL;

// ─── Vercel KV helpers ─────────────────────────────────────
let kvGet: ((key: string) => Promise<string | null>) | null = null;
let kvSet: ((key: string, value: string, ex?: number) => Promise<void>) | null = null;
let kvInitDone = false;

async function initKV() {
  if (kvInitDone) return;
  kvInitDone = true;
  try {
    if (process.env.KV_REST_API_URL) {
      // Vercel KV REST API (built-in)
      const { createClient } = await import('@vercel/kv');
      const client = createClient({ url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN || '' });
      kvGet = (key) => client.get(key);
      kvSet = (key, val, ex) => client.set(key, val, ...(ex ? ['EX', ex] : []));
    }
  } catch (e) {
    console.warn('KV init failed, falling back to file storage:', e);
  }
}

async function kvRead(): Promise<TestsData> {
  await initKV();
  if (kvGet) {
    try {
      const raw = await kvGet('hr-tests-data');
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
  }
  return { links: [], results: [] };
}

async function kvWrite(data: TestsData): Promise<void> {
  await initKV();
  if (kvSet) {
    await kvSet('hr-tests-data', JSON.stringify(data));
    return;
  }
  throw new Error('KV not available');
}

// ─── File storage helpers ──────────────────────────────────
const DATA_DIR = path.join(process.cwd(), 'src', 'data');
const TESTS_FILE = path.join(DATA_DIR, 'tests-data.json');

async function ensureDataFile(): Promise<void> {
  try { await fs.access(DATA_DIR); } catch { await fs.mkdir(DATA_DIR, { recursive: true }); }
  try { await fs.access(TESTS_FILE); } catch {
    await fs.writeFile(TESTS_FILE, JSON.stringify({ links: [], results: [] }, null, 2), 'utf-8');
  }
}

async function fileRead(): Promise<TestsData> {
  await ensureDataFile();
  try {
    const raw = await fs.readFile(TESTS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch { return { links: [], results: [] }; }
}

async function fileWrite(data: TestsData): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(TESTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// ─── Unified read / write ─────────────────────────────────
async function readData(): Promise<TestsData> {
  if (isVercel) return kvRead();
  return fileRead();
}

async function writeData(data: TestsData): Promise<void> {
  if (isVercel) return kvWrite(data);
  return fileWrite(data);
}

// ─── Token generator ──────────────────────────────────────
function generateToken(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 12; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// ═══════════════════════════════════════════════════════════════
// Public API
// ═══════════════════════════════════════════════════════════════

export async function createTestLink(input: {
  candidateName: string;
  mobile: string;
  jobTitle?: string;
  orgLevel?: string;
  education?: string;
  expiresInHours?: number;
}): Promise<StoredTestLink> {
  const data = await readData();
  const token = generateToken();
  const now = new Date();
  const hours = input.expiresInHours || 72;

  const link: StoredTestLink = {
    token,
    candidateName: input.candidateName.trim(),
    mobile: input.mobile.trim(),
    jobTitle: input.jobTitle?.trim(),
    orgLevel: input.orgLevel?.trim(),
    education: input.education?.trim(),
    createdAt: now.toISOString(),
    status: 'waiting',
    expiresAt: new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString(),
  };

  data.links.unshift(link);
  await writeData(data);
  return link;
}

export async function getAllTestLinks(): Promise<StoredTestLink[]> {
  const data = await readData();
  return data.links;
}

export async function getTestLinkByToken(token: string): Promise<StoredTestLink | null> {
  const data = await readData();
  return data.links.find((l) => l.token === token) || null;
}

export async function updateTestLinkStatus(token: string, status: StoredTestLink['status']): Promise<StoredTestLink | null> {
  const data = await readData();
  const idx = data.links.findIndex((l) => l.token === token);
  if (idx === -1) return null;
  data.links[idx].status = status;
  await writeData(data);
  return data.links[idx];
}

export async function deleteTestLink(token: string): Promise<boolean> {
  const data = await readData();
  const len = data.links.length;
  data.links = data.links.filter((l) => l.token !== token);
  if (data.links.length < len) {
    await writeData(data);
    return true;
  }
  return false;
}

export async function saveTestResult(result: StoredTestResult): Promise<void> {
  const data = await readData();
  data.results = data.results.filter((r) => r.token !== result.token);
  data.results.unshift(result);
  const linkIdx = data.links.findIndex((l) => l.token === result.token);
  if (linkIdx !== -1) data.links[linkIdx].status = 'completed';
  await writeData(data);
}

export async function getAllResults(): Promise<StoredTestResult[]> {
  const data = await readData();
  return data.results;
}

export async function getResultByToken(token: string): Promise<StoredTestResult | null> {
  const data = await readData();
  return data.results.find((r) => r.token === token) || null;
}

export async function getResultsSummary(): Promise<{
  totalCandidates: number;
  completedTests: number;
  activeTests: number;
  waitingTests: number;
  averageScore: number;
}> {
  const data = await readData();
  const completed = data.results.length;
  const active = data.links.filter((l) => l.status === 'in_progress').length;
  const waiting = data.links.filter((l) => l.status === 'waiting').length;
  const avgScore = completed > 0
    ? Math.round(data.results.reduce((sum, r) => sum + r.overallScore, 0) / completed)
    : 0;
  return { totalCandidates: data.links.length, completedTests: completed, activeTests: active, waitingTests: waiting, averageScore: avgScore };
}
