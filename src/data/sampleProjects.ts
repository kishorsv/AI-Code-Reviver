import { Project } from "../types";

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: "payment-service-demo",
    name: "payment-service",
    description: "Production payment processing webhook and ledger microservice.",
    language: "typescript",
    healthScore: 68,
    securityScore: 62,
    status: "at_risk",
    createdAt: "2026-08-20T10:15:00Z",
    updatedAt: "2026-08-29T08:00:00Z",
    activeFile: "src/payment.ts",
    history: [],
    files: [
      {
        name: "payment.ts",
        path: "src/payment.ts",
        language: "typescript",
        content: `import { Request, Response } from 'express';
import { db } from './database';
import { logger } from './utils';

// Hardcoded secret credential (HIGH SECURITY RISK)
const STRIPE_SECRET_KEY = "sk_live_51M0019283749281726354819203817";

interface PaymentPayload {
  customerId: string;
  amount: number;
  currency: string;
  idempotencyKey?: string;
}

export class PaymentController {
  // Loose equality and unhandled async exceptions
  async processPayment(req: Request, res: Response): Promise<void> {
    const { customerId, amount, currency } = req.body as PaymentPayload;

    if (amount == 0 || amount == null) {
      res.status(400).json({ error: "Invalid payment amount" });
      return;
    }

    // SQL Injection Risk: Direct string template interpolation inside query
    const customerQuery = \`SELECT * FROM customers WHERE id = '\${customerId}'\`;
    const customer = await db.query(customerQuery);

    if (!customer || customer.length == 0) {
      res.status(404).json({ error: "Customer not found" });
      return;
    }

    // Performance Issue: Quadratic lookup inside nested iteration (O(N^2))
    const recentTransactions = await db.query("SELECT * FROM transactions LIMIT 500");
    const allUsers = await db.query("SELECT * FROM users");
    
    const matchedAudits = recentTransactions.map((tx: any) => {
      // Inefficient linear search inside map
      const matchedUser = allUsers.find((u: any) => u.id == tx.userId);
      return { ...tx, userEmail: matchedUser ? matchedUser.email : 'unknown' };
    });

    // Unsafe external API dispatch without retry or circuit breaker
    const chargeResult = await this.dispatchStripeCharge(customerId, amount, currency);

    // Missing error boundary wrapper
    await db.query(\`INSERT INTO audit_logs (event, data) VALUES ('payment_success', '\${JSON.stringify(chargeResult)}')\`);

    res.status(200).json({
      success: true,
      transactionId: chargeResult.id,
      auditsProcessed: matchedAudits.length
    });
  }

  private async dispatchStripeCharge(customerId: string, amount: number, currency: string): Promise<any> {
    // Simulated charge
    return { id: "ch_" + Math.random().toString(36).substring(2, 10), amount, status: "succeeded" };
  }
}
`,
      },
      {
        name: "auth.ts",
        path: "src/auth.ts",
        language: "typescript",
        content: `import jwt from 'jsonwebtoken';

const JWT_SECRET = "temp_default_secret_key_12345";

export function verifySessionToken(token: string): any {
  try {
    if (token == "") return null;
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (err) {
    // Silent error swallowing without diagnostic telemetry
    return null;
  }
}

export function checkRole(user: any, requiredRole: string): boolean {
  // Vulnerable loose role check
  return user && user.role == requiredRole;
}
`,
      },
      {
        name: "utils.ts",
        path: "src/utils.ts",
        language: "typescript",
        content: `export const logger = {
  info: (msg: string, meta?: any) => console.log(\`[INFO] \${msg}\`, meta || ''),
  error: (msg: string, meta?: any) => console.error(\`[ERROR] \${msg}\`, meta || ''),
};

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount / 100);
}
`,
      },
    ],
  },
  {
    id: "auth-gateway-py",
    name: "auth-gateway-api",
    description: "OAuth2 authentication token validator and user permissions service.",
    language: "python",
    healthScore: 74,
    securityScore: 68,
    status: "at_risk",
    createdAt: "2026-08-22T14:30:00Z",
    updatedAt: "2026-08-28T16:00:00Z",
    activeFile: "gateway/auth.py",
    history: [],
    files: [
      {
        name: "auth.py",
        path: "gateway/auth.py",
        language: "python",
        content: `import hashlib
import time

# Hardcoded static salt
SALT = "static_insecure_salt"

def hash_password(password: str) -> str:
    # Weak MD5 / unsalted SHA1 cryptographic practice
    hasher = hashlib.md5()
    hasher.update((password + SALT).encode('utf-8'))
    return hasher.hexdigest()

def validate_user_login(cursor, username, password):
    pwd_hash = hash_password(password)
    # SQL query concatenation vulnerability
    query = "SELECT * FROM users WHERE username = '" + username + "' AND password_hash = '" + pwd_hash + "'"
    cursor.execute(query)
    user = cursor.fetchone()
    return user
`,
      },
    ],
  },
  {
    id: "fast-api-crawler",
    name: "distributed-crawler",
    description: "High-throughput web document parser and indexing worker.",
    language: "typescript",
    healthScore: 92,
    securityScore: 95,
    status: "revived",
    createdAt: "2026-08-25T09:00:00Z",
    updatedAt: "2026-08-29T04:20:00Z",
    activeFile: "src/worker.ts",
    history: [],
    files: [
      {
        name: "worker.ts",
        path: "src/worker.ts",
        language: "typescript",
        content: `export interface CrawlerConfig {
  maxConcurrency: number;
  timeoutMs: number;
  rateLimitPerHost: number;
}

export class DistributedCrawler {
  private readonly hostLocks = new Map<string, number>();

  constructor(private readonly config: CrawlerConfig) {}

  async processQueue(urls: string[]): Promise<string[]> {
    const results: string[] = [];
    for (const url of urls) {
      if (this.canFetch(url)) {
        results.push(await this.fetchSafely(url));
      }
    }
    return results;
  }

  private canFetch(targetUrl: string): boolean {
    const host = new URL(targetUrl).hostname;
    const lastAccess = this.hostLocks.get(host) || 0;
    return Date.now() - lastAccess >= this.config.rateLimitPerHost;
  }

  private async fetchSafely(targetUrl: string): Promise<string> {
    const host = new URL(targetUrl).hostname;
    this.hostLocks.set(host, Date.now());
    return \`Fetched \${targetUrl}\`;
  }
}
`,
      },
    ],
  },
];

export const SUPPORTED_LANGUAGES = [
  { id: "typescript", name: "TypeScript", ext: ".ts", category: "Web & Server", icon: "TS" },
  { id: "javascript", name: "JavaScript", ext: ".js", category: "Web & Server", icon: "JS" },
  { id: "python", name: "Python", ext: ".py", category: "Data & AI", icon: "PY" },
  { id: "go", name: "Go (Golang)", ext: ".go", category: "Systems & Cloud", icon: "GO" },
  { id: "rust", name: "Rust", ext: ".rs", category: "Systems & Safety", icon: "RS" },
  { id: "java", name: "Java", ext: ".java", category: "Enterprise", icon: "JV" },
  { id: "csharp", name: "C# (.NET)", ext: ".cs", category: "Enterprise", icon: "C#" },
  { id: "cpp", name: "C++", ext: ".cpp", category: "High Performance", icon: "C++" },
  { id: "c", name: "C", ext: ".c", category: "Embedded & Systems", icon: "C" },
  { id: "php", name: "PHP", ext: ".php", category: "Web Backend", icon: "PHP" },
  { id: "ruby", name: "Ruby", ext: ".rb", category: "Web Application", icon: "RB" },
  { id: "kotlin", name: "Kotlin", ext: ".kt", category: "Mobile & JVM", icon: "KT" },
  { id: "swift", name: "Swift", ext: ".swift", category: "Apple Platform", icon: "SW" },
  { id: "sql", name: "SQL", ext: ".sql", category: "Databases", icon: "SQL" },
  { id: "html", name: "HTML5", ext: ".html", category: "Frontend", icon: "HT" },
  { id: "css", name: "CSS / SCSS", ext: ".css", category: "Frontend", icon: "CSS" },
  { id: "bash", name: "Shell / Bash", ext: ".sh", category: "DevOps & CLI", icon: "SH" },
];
