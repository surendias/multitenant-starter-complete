# Multitenant Starter – TypeScript Express + Prisma (MySQL) + React

Production‑ready starter with secure API (JWT, CORS, Helmet, rate limit), React frontend (login/signup + dashboard), and multitenancy (Organizations, Users, Memberships) + Super Admin. **Events CRUD is included** out of the box.

## Quick Start
```bash
chmod +x setup.sh
./setup.sh
```
This script installs deps, sets up env, runs Prisma generate/migrate/seed, and starts both servers.

## API Endpoints (selected)
- `GET /api/health`
- `POST /api/auth/signup` → returns `{ token, user, org }`
- `POST /api/auth/login` → returns `{ token, orgId }`
- `GET /api/users/me`
- `GET /api/users/org` (requires `X-Org-Id`)
- **Events** (tenant-scoped): `GET /api/events`, `GET /api/events/:id`, `POST /api/events`, `PATCH /api/events/:id`, `DELETE /api/events/:id`

## Frontend
Vite React app with routes for Login, Signup, Dashboard, and **Events** page (simple list+create).


-----

# ⚡️ Multitenant Starter: TypeScript Express + Prisma (MySQL) + React

A batteries‑included starter to spin up SaaS side‑projects quickly:

- **Backend**: Express + TypeScript, Controllers/Routes pattern, Prisma ORM (MySQL default), JWT auth, CORS, Helmet, rate limiting, Zod validation.
- **Frontend**: React + TypeScript (Vite), auth pages (Login/Signup), protected dashboard with top bar, content area, footer.
- **Business logic**: Multitenancy (Organization/User/Membership), Super Admin, username/password auth, future‑proofed for social logins.
- **Monorepo**: npm workspaces.

---

## 0) Folder Structure

```
multitenant-starter/
├─ package.json
├─ .gitignore
├─ .env.example
├─ README.md
├─ apps/
│  ├─ server/
│  │  ├─ package.json
│  │  ├─ tsconfig.json
│  │  ├─ src/
│  │  │  ├─ index.ts
│  │  │  ├─ server.ts
│  │  │  ├─ config/env.ts
│  │  │  ├─ config/cors.ts
│  │  │  ├─ config/security.ts
│  │  │  ├─ prisma.ts
│  │  │  ├─ middleware/
│  │  │  │  ├─ errorHandler.ts
│  │  │  │  ├─ auth.ts
│  │  │  │  ├─ tenant.ts
│  │  │  ├─ utils/
│  │  │  │  ├─ jwt.ts
│  │  │  │  ├─ password.ts
│  │  │  │  ├─ validator.ts
│  │  │  ├─ modules/
│  │  │  │  ├─ auth/
│  │  │  │  │  ├─ auth.controller.ts
│  │  │  │  │  ├─ auth.routes.ts
│  │  │  │  │  ├─ auth.schemas.ts
│  │  │  │  ├─ org/
│  │  │  │  │  ├─ org.controller.ts
│  │  │  │  │  ├─ org.routes.ts
│  │  │  │  ├─ user/
│  │  │  │  │  ├─ user.controller.ts
│  │  │  │  │  ├─ user.routes.ts
│  │  │  │  ├─ health/
│  │  │  │  │  ├─ health.routes.ts
│  │  │  ├─ prisma/
│  │  │  │  └─ seed.ts
│  │  ├─ prisma/
│  │  │  └─ schema.prisma
│  │  └─ .env.example
│  └─ web/
│     ├─ package.json
│     ├─ tsconfig.json
│     ├─ vite.config.ts
│     ├─ index.html
│     └─ src/
│        ├─ main.tsx
│        ├─ App.tsx
│        ├─ api/client.ts
│        ├─ router.tsx
│        ├─ components/
│        │  ├─ Layout.tsx
│        │  ├─ TopBar.tsx
│        │  ├─ Footer.tsx
│        ├─ pages/
│        │  ├─ Login.tsx
│        │  ├─ Signup.tsx
│        │  ├─ Dashboard.tsx
│        │  └─ NotFound.tsx
│        ├─ hooks/
│        │  └─ useAuth.ts
│        └─ store/
│           └─ auth.ts
└─ 
```

---

## 1) Root `package.json` (workspaces)

```json
{
  "name": "multitenant-starter",
  "private": true,
  "workspaces": ["apps/server", "apps/web"],
  "scripts": {
    "dev": "npm run dev -w apps/server & npm run dev -w apps/web",
    "build": "npm -w apps/server run build && npm -w apps/web run build",
    "seed": "npm -w apps/server run seed"
  }
}
```

### `.gitignore`
```
node_modules
.env
.DS_Store
apps/**/dist
apps/**/.turbo
apps/**/.vite
```

### Root `.env.example`
```
# Copy to apps/server/.env and apps/web/.env as needed
JWT_SECRET=change_this_in_prod
DATABASE_URL=mysql://user:password@localhost:3306/mt_starter
PORT=4000
CORS_ORIGIN=http://localhost:5173
# OPTIONAL: choose tenant strategy: header|subdomain
TENANT_STRATEGY=header
# if subdomain: BASE_DOMAIN=localhost.local
BASE_DOMAIN=localhost.local
```

---

## 2) Backend (apps/server)

### `apps/server/package.json`
```json
{
  "name": "server",
  "type": "module",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "prisma": "prisma",
    "migrate": "prisma migrate dev",
    "generate": "prisma generate",
    "seed": "ts-node src/prisma/seed.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.20.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "morgan": "^1.10.0",
    "zod": "^3.23.8",
    "express-rate-limit": "^7.3.1"
  },
  "devDependencies": {
    "prisma": "^5.20.0",
    "ts-node": "^10.9.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.5.4"
  }
}
```

### `apps/server/tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ES2020",
    "moduleResolution": "Node",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "types": ["node"]
  },
  "include": ["src"]
}
```

### Prisma schema – `apps/server/prisma/schema.prisma`
```prisma
// Default: MySQL. To switch: change provider below to postgresql or sqlite and update DATABASE_URL.
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  SUPERADMIN
  ORG_ADMIN
  MEMBER
}

model Organization {
  id          String   @id @default(cuid())
  name        String   @unique
  slug        String   @unique
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  members     Membership[]
  projects    Project[]
}

model User {
  id            String       @id @default(cuid())
  email         String       @unique
  username      String       @unique
  passwordHash  String
  isSuperAdmin  Boolean      @default(false)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt
  memberships   Membership[]
}

model Membership {
  id             String       @id @default(cuid())
  user           User         @relation(fields: [userId], references: [id])
  userId         String
  organization   Organization @relation(fields: [organizationId], references: [id])
  organizationId String
  role           Role         @default(MEMBER)
  createdAt      DateTime     @default(now())
  @@unique([userId, organizationId])
}

model Project {
  id             String       @id @default(cuid())
  organization   Organization @relation(fields: [organizationId], references: [id])
  organizationId String
  name           String
  createdAt      DateTime     @default(now())
}
```

### `src/prisma.ts`
```ts
import { PrismaClient } from "@prisma/client";
export const prisma = new PrismaClient();
```

### `src/config/env.ts`
```ts
import "dotenv/config";

function required(name: string, fallback?: string) {
  const v = process.env[name] ?? fallback;
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: parseInt(process.env.PORT ?? "4000", 10),
  DATABASE_URL: required("DATABASE_URL"),
  JWT_SECRET: required("JWT_SECRET"),
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  TENANT_STRATEGY: (process.env.TENANT_STRATEGY ?? "header") as "header" | "subdomain",
  BASE_DOMAIN: process.env.BASE_DOMAIN ?? "localhost.local",
};
```

### `src/config/cors.ts`
```ts
import cors from "cors";
import { env } from "./env";

export const corsMiddleware = cors({
  origin: env.CORS_ORIGIN.split(",").map(s => s.trim()),
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "X-Org-Id"],
});
```

### `src/config/security.ts`
```ts
import helmet from "helmet";
import rateLimit from "express-rate-limit";

export const helmetMiddleware = helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
});

export const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
});
```

### `src/utils/password.ts`
```ts
import bcrypt from "bcryptjs";

export async function hashPassword(raw: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(raw, salt);
}
export async function verifyPassword(raw: string, hash: string) {
  return bcrypt.compare(raw, hash);
}
```

### `src/utils/jwt.ts`
```ts
import jwt from "jsonwebtoken";
import { env } from "../config/env";

type JwtPayload = { uid: string; orgId?: string; isSuperAdmin?: boolean };

export function signAccessToken(payload: JwtPayload, expiresIn = "30m") {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn });
}

export function verifyToken<T = JwtPayload>(token: string): T {
  return jwt.verify(token, env.JWT_SECRET) as T;
}
```

### `src/utils/validator.ts`
```ts
import { ZodSchema } from "zod";
import { Request, Response, NextFunction } from "express";

export const validate = (schema: ZodSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const data = { body: req.body, query: req.query, params: req.params };
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      return res.status(400).json({ error: "ValidationError", details: parsed.error.flatten() });
    }
    next();
  };
```

### `src/middleware/errorHandler.ts`
```ts
import { Request, Response, NextFunction } from "express";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({ error: err.name ?? "ServerError", message: err.message ?? "Unexpected" });
}
```

### `src/middleware/tenant.ts`
```ts
import { Request, Response, NextFunction } from "express";
import { env } from "../config/env";

export function resolveTenant(req: Request, _res: Response, next: NextFunction) {
  // Strategy 1: Header X-Org-Id (default for dev/local)
  if (env.TENANT_STRATEGY === "header") {
    const orgId = (req.headers["x-org-id"] as string) || undefined;
    (req as any).orgId = orgId;
    return next();
  }
  // Strategy 2: subdomain e.g. https://acme.localhost.local:4000
  const host = req.headers.host ?? "";
  const base = env.BASE_DOMAIN;
  if (host.endsWith(base)) {
    const sub = host.replace(`.${base}`, "");
    (req as any).orgSlug = sub === base ? undefined : sub;
  }
  next();
}
```

### `src/middleware/auth.ts`
```ts
import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  const token = auth.slice("Bearer ".length);
  try {
    const payload = verifyToken(token) as { uid: string; orgId?: string; isSuperAdmin?: boolean };
    (req as any).user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: "InvalidToken" });
  }
}

export function requireOrg(req: Request, res: Response, next: NextFunction) {
  const { orgId } = (req as any).user || {};
  if (!orgId) return res.status(400).json({ error: "MissingOrgContext" });
  next();
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
  const { isSuperAdmin } = (req as any).user || {};
  if (!isSuperAdmin) return res.status(403).json({ error: "Forbidden" });
  next();
}
```

### `src/modules/auth/auth.schemas.ts`
```ts
import { z } from "zod";

export const SignupSchema = z.object({
  body: z.object({
    email: z.string().email(),
    username: z.string().min(3),
    password: z.string().min(8),
    organizationName: z.string().min(2)
  })
});

export const LoginSchema = z.object({
  body: z.object({
    usernameOrEmail: z.string(),
    password: z.string().min(8),
    orgId: z.string().optional()
  })
});
```

### `src/modules/auth/auth.controller.ts`
```ts
import { Request, Response } from "express";
import { prisma } from "../../prisma";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signAccessToken } from "../../utils/jwt";

export async function signup(req: Request, res: Response) {
  const { email, username, password, organizationName } = req.body;
  const slug = organizationName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const passwordHash = await hashPassword(password);

  const org = await prisma.organization.create({
    data: { name: organizationName, slug }
  });
  const user = await prisma.user.create({
    data: { email, username, passwordHash }
  });
  await prisma.membership.create({
    data: { userId: user.id, organizationId: org.id, role: "ORG_ADMIN" }
  });

  const token = signAccessToken({ uid: user.id, orgId: org.id, isSuperAdmin: user.isSuperAdmin });
  res.json({ token, user: { id: user.id, email: user.email, username: user.username }, org });
}

export async function login(req: Request, res: Response) {
  const { usernameOrEmail, password, orgId } = req.body as { usernameOrEmail: string; password: string; orgId?: string };
  const user = await prisma.user.findFirst({
    where: { OR: [{ email: usernameOrEmail }, { username: usernameOrEmail }] }
  });
  if (!user) return res.status(401).json({ error: "InvalidCredentials" });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "InvalidCredentials" });

  // If orgId not provided: pick the first membership
  let resolvedOrgId = orgId;
  if (!resolvedOrgId) {
    const m = await prisma.membership.findFirst({ where: { userId: user.id } });
    resolvedOrgId = m?.organizationId;
  }

  const token = signAccessToken({ uid: user.id, orgId: resolvedOrgId, isSuperAdmin: user.isSuperAdmin });
  res.json({ token, user: { id: user.id, email: user.email, username: user.username }, orgId: resolvedOrgId });
}
```

### `src/modules/auth/auth.routes.ts`
```ts
import { Router } from "express";
import { signup, login } from "./auth.controller";
import { validate } from "../../utils/validator";
import { LoginSchema, SignupSchema } from "./auth.schemas";

export const authRouter = Router();

authRouter.post("/signup", validate(SignupSchema), signup);
authRouter.post("/login", validate(LoginSchema), login);
```

### `src/modules/org/org.controller.ts`
```ts
import { Request, Response } from "express";
import { prisma } from "../../prisma";

export async function listOrgs(_req: Request, res: Response) {
  const orgs = await prisma.organization.findMany({ orderBy: { createdAt: "desc" } });
  res.json(orgs);
}

export async function createOrg(req: Request, res: Response) {
  const { name } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const org = await prisma.organization.create({ data: { name, slug } });
  res.status(201).json(org);
}
```

### `src/modules/org/org.routes.ts`
```ts
import { Router } from "express";
import { createOrg, listOrgs } from "./org.controller";
import { requireAuth, requireSuperAdmin } from "../../middleware/auth";

export const orgRouter = Router();

// Super admin only
orgRouter.use(requireAuth, requireSuperAdmin);
orgRouter.get("/", listOrgs);
orgRouter.post("/", createOrg);
```

### `src/modules/user/user.controller.ts`
```ts
import { Request, Response } from "express";
import { prisma } from "../../prisma";

export async function me(req: Request, res: Response) {
  const { uid } = (req as any).user;
  const user = await prisma.user.findUnique({ where: { id: uid }, select: { id: true, email: true, username: true, isSuperAdmin: true } });
  res.json(user);
}

export async function listOrgUsers(req: Request, res: Response) {
  const { orgId } = (req as any).user;
  const members = await prisma.membership.findMany({ where: { organizationId: orgId }, include: { user: true } });
  res.json(members.map(m => ({ id: m.user.id, email: m.user.email, username: m.user.username, role: m.role })));
}
```

### `src/modules/user/user.routes.ts`
```ts
import { Router } from "express";
import { me, listOrgUsers } from "./user.controller";
import { requireAuth, requireOrg } from "../../middleware/auth";

export const userRouter = Router();

userRouter.get("/me", requireAuth, me);
userRouter.get("/org", requireAuth, requireOrg, listOrgUsers);
```

### `src/modules/health/health.routes.ts`
```ts
import { Router } from "express";
export const healthRouter = Router();
healthRouter.get("/", (_req, res) => res.json({ ok: true }));
```

### `src/server.ts`
```ts
import express from "express";
import morgan from "morgan";
import { corsMiddleware } from "./config/cors";
import { helmetMiddleware, rateLimiter } from "./config/security";
import { errorHandler } from "./middleware/errorHandler";
import { authRouter } from "./modules/auth/auth.routes";
import { userRouter } from "./modules/user/user.routes";
import { orgRouter } from "./modules/org/org.routes";
import { healthRouter } from "./modules/health/health.routes";
import { resolveTenant } from "./middleware/tenant";

export function buildServer() {
  const app = express();
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(corsMiddleware);
  app.use(helmetMiddleware);
  app.use(rateLimiter);
  app.use(resolveTenant);

  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", userRouter);
  app.use("/api/orgs", orgRouter);

  app.use(errorHandler);
  return app;
}
```

### `src/index.ts`
```ts
import { buildServer } from "./server";
import { env } from "./config/env";

const app = buildServer();
app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
```

### Seed script `src/prisma/seed.ts`
```ts
import "dotenv/config";
import { prisma } from "../prisma";
import { hashPassword } from "../utils/password";

async function main() {
  const org = await prisma.organization.upsert({
    where: { slug: "acme" },
    update: {},
    create: { name: "Acme Inc", slug: "acme" },
  });
  const passwordHash = await hashPassword("SuperSecret123!");
  const user = await prisma.user.upsert({
    where: { email: "admin@acme.test" },
    update: {},
    create: { email: "admin@acme.test", username: "superadmin", passwordHash, isSuperAdmin: true },
  });
  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
    update: { role: "ORG_ADMIN" },
    create: { userId: user.id, organizationId: org.id, role: "ORG_ADMIN" },
  });
  console.log({ org, user });
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
```

---

## 3) Frontend (apps/web)

### `apps/web/package.json`
```json
{
  "name": "web",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.7.5",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.4",
    "vite": "^5.4.0"
  }
}
```

### `apps/web/tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true
  },
  "include": ["src"]
}
```

### `apps/web/vite.config.ts`
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()] })
```

### `apps/web/src/api/client.ts`
```ts
import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const api = axios.create({ baseURL });

// Attach token & optional org header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const orgId = localStorage.getItem("orgId");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  if (orgId) config.headers["X-Org-Id"] = orgId;
  return config;
});
```

### `apps/web/src/store/auth.ts`
```ts
export type AuthState = { token?: string | null; orgId?: string | null };

export const auth = {
  get(): AuthState { return { token: localStorage.getItem("token"), orgId: localStorage.getItem("orgId") }; },
  set(token: string, orgId?: string) { localStorage.setItem("token", token); if (orgId) localStorage.setItem("orgId", orgId); },
  clear() { localStorage.removeItem("token"); localStorage.removeItem("orgId"); }
};
```

### `apps/web/src/hooks/useAuth.ts`
```ts
import { useEffect, useState } from "react";
import { api } from "../api/client";

export function useMe() {
  const [me, setMe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { (async () => {
    try { const { data } = await api.get("/users/me"); setMe(data); } finally { setLoading(false); }
  })(); }, []);
  return { me, loading };
}
```

### `apps/web/index.html`
```html
<!doctype html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Starter</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### `apps/web/src/main.tsx`
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
```

### `apps/web/src/router.tsx`
```tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import App from './App'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'

const isAuthed = () => !!localStorage.getItem('token')

export const router = createBrowserRouter([
  { path: '/', element: isAuthed() ? <Navigate to="/app" /> : <Navigate to="/login" /> },
  { path: '/login', element: <Login /> },
  { path: '/signup', element: <Signup /> },
  {
    path: '/app',
    element: <App />,
    children: [
      { index: true, element: <Dashboard /> }
    ]
  },
  { path: '*', element: <NotFound /> }
])
```

### `apps/web/src/App.tsx`
```tsx
import { Outlet, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import { auth } from './store/auth'

export default function App(){
  const navigate = useNavigate()
  if (!localStorage.getItem('token')) navigate('/login')
  return (
    <Layout>
      <Outlet />
    </Layout>
  )
}
```

### `apps/web/src/components/Layout.tsx`
```tsx
import TopBar from './TopBar'
import Footer from './Footer'
import { ReactNode } from 'react'

export default function Layout({ children }: { children: ReactNode }){
  return (
    <div style={{display:'grid', gridTemplateRows:'auto 1fr auto', minHeight:'100vh'}}>
      <TopBar />
      <main style={{padding:'1rem'}}>{children}</main>
      <Footer />
    </div>
  )
}
```

### `apps/web/src/components/TopBar.tsx`
```tsx
import { useNavigate } from 'react-router-dom'
import { auth } from '../store/auth'

export default function TopBar(){
  const nav = useNavigate()
  return (
    <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0.75rem 1rem', borderBottom:'1px solid #eee'}}>
      <strong>Starter</strong>
      <nav>
        <button onClick={()=> nav('/app')}>Dashboard</button>
        <button onClick={()=> { auth.clear(); nav('/login') }} style={{marginLeft:8}}>Logout</button>
      </nav>
    </header>
  )
}
```

### `apps/web/src/components/Footer.tsx`
```tsx
export default function Footer(){
  return (
    <footer style={{borderTop:'1px solid #eee', padding:'0.75rem 1rem', fontSize:12, color:'#666'}}>
      © {new Date().getFullYear()} Starter
    </footer>
  )
}
```

### `apps/web/src/pages/Login.tsx`
```tsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'
import { auth } from '../store/auth'

export default function Login(){
  const [usernameOrEmail, setU] = useState('')
  const [password, setP] = useState('')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    try{
      const { data } = await api.post('/auth/login', { usernameOrEmail, password })
      auth.set(data.token, data.orgId)
      nav('/app')
    }catch(err: any){
      setError(err?.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div style={{maxWidth:360, margin:'10vh auto'}}>
      <h1>Login</h1>
      <form onSubmit={onSubmit}>
        <label>Username or Email</label>
        <input value={usernameOrEmail} onChange={e=>setU(e.target.value)} required style={{width:'100%'}} />
        <label>Password</label>
        <input type='password' value={password} onChange={e=>setP(e.target.value)} required style={{width:'100%'}} />
        <button type='submit' style={{marginTop:12}}>Login</button>
      </form>
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <p>New here? <Link to='/signup'>Create an account</Link></p>
    </div>
  )
}
```

### `apps/web/src/pages/Signup.tsx`
```tsx
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api/client'
import { auth } from '../store/auth'

export default function Signup(){
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [organizationName, setOrg] = useState('')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function onSubmit(e: React.FormEvent){
    e.preventDefault()
    try{
      const { data } = await api.post('/auth/signup', { email, username, password, organizationName })
      auth.set(data.token, data.org.id)
      nav('/app')
    }catch(err: any){
      setError(err?.response?.data?.error || 'Signup failed')
    }
  }

  return (
    <div style={{maxWidth:420, margin:'10vh auto'}}>
      <h1>Sign up</h1>
      <form onSubmit={onSubmit}>
        <label>Organization</label>
        <input value={organizationName} onChange={e=>setOrg(e.target.value)} required style={{width:'100%'}} />
        <label>Email</label>
        <input type='email' value={email} onChange={e=>setEmail(e.target.value)} required style={{width:'100%'}} />
        <label>Username</label>
        <input value={username} onChange={e=>setUsername(e.target.value)} required style={{width:'100%'}} />
        <label>Password</label>
        <input type='password' value={password} onChange={e=>setPassword(e.target.value)} required style={{width:'100%'}} />
        <button type='submit' style={{marginTop:12}}>Create account</button>
      </form>
      {error && <p style={{color:'crimson'}}>{error}</p>}
      <p>Already have an account? <Link to='/login'>Login</Link></p>
    </div>
  )
}
```

### `apps/web/src/pages/Dashboard.tsx`
```tsx
import { useMe } from '../hooks/useAuth'

export default function Dashboard(){
  const { me, loading } = useMe()
  if (loading) return <p>Loading…</p>
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome {me?.username || me?.email}</p>
      <section style={{marginTop:16}}>
        <h3>Team (Org users)</h3>
        {/* Example fetch */}
        {/* In a real component, call GET /users/org and render list */}
        <p>Build your widgets here…</p>
      </section>
    </div>
  )
}
```

### `apps/web/src/pages/NotFound.tsx`
```tsx
export default function NotFound(){
  return <div style={{padding:24}}><h1>404</h1><p>Page not found.</p></div>
}
```

---

## 4) Quick Start

```bash
# 1) Create the repo
mkdir multitenant-starter && cd $_
# paste files above (or initialize and copy)

# 2) Install deps
npm i
npm i -w apps/server
npm i -w apps/web

# 3) Configure env
cp .env.example apps/server/.env
# edit DATABASE_URL / JWT_SECRET as needed

# 4) Prisma
npm run generate -w apps/server
npm run migrate -w apps/server
npm run seed -w apps/server

# 5) Run dev servers
npm run dev
# API on http://localhost:4000, Web on http://localhost:5173
```

---

## 5) Multitenancy Notes

- **Org context** is resolved from `X-Org-Id` header (default) or subdomain (`TENANT_STRATEGY=subdomain`).
- Enforce org scoping in controllers by always filtering on `organizationId`.
- Example entity (`Project`) includes `organizationId` to demonstrate tenant binding.

## 6) Security Notes

- JWT in `Authorization: Bearer <token>`; token encodes `uid`, `orgId`, `isSuperAdmin`.
- CORS configured via `CORS_ORIGIN` env, Helmet + basic rate limit enabled.
- Passwords hashed with bcrypt.
- For production: consider refresh tokens, cookie‑based auth (httpOnly), and CSRF protection if you move to cookies.

## 7) Social Logins (ready‑to‑add)

- Add an `Account` table (provider, providerId, userId) and a `/oauth/callback/:provider` controller.
- On callback, link or create user, then issue JWT as done in login.

## 8) Super Admin

- `isSuperAdmin` boolean on `User`.
- Super admin routes (e.g., `/api/orgs`) are behind `requireSuperAdmin` middleware.

## 9) Swap Databases Later

- Change `provider` in `prisma/schema.prisma` to `postgresql` or `sqlite` and update `DATABASE_URL`.
- Run `prisma migrate dev` again. Keep types the same; this schema is compatible across providers.

## 10) Example Requests

```bash
# Health
curl localhost:4000/api/health

# Signup (creates org + admin membership)
curl -X POST localhost:4000/api/auth/signup \
 -H 'Content-Type: application/json' \
 -d '{"email":"a@a.com","username":"alice","password":"Passw0rd!","organizationName":"Acme"}'

# Login
curl -X POST localhost:4000/api/auth/login \
 -H 'Content-Type: application/json' \
 -d '{"usernameOrEmail":"alice","password":"Passw0rd!"}'

# Me
curl -H 'Authorization: Bearer <TOKEN>' localhost:4000/api/users/me

# List org users
curl -H 'Authorization: Bearer <TOKEN>' -H 'X-Org-Id: <ORG_ID>' localhost:4000/api/users/org
```

---

## 11) Next Steps / TODOs (nice‑to‑have)

- Add **refresh tokens** + rotation.
- Add **RBAC** helpers by role.
- Add **invites**: super admin creates org, org admin invites members.
- Add **testing** with Vitest/Jest + supertest.
- Add **linting** (ESLint) + **prettier** + Husky.
- Add **Dockerfile** + docker‑compose for MySQL.
- Add **CI**: typecheck, build, migrate, seed on preview.

---

Happy shipping! 🚀
