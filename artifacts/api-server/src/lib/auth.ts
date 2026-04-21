import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export interface AdminTokenPayload {
  sub: string;
  role: "admin";
}

function getJwtSecret(): string {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error("JWT_SECRET must be set");
  return s;
}

export function signAdminToken(username: string): string {
  const payload: AdminTokenPayload = { sub: username, role: "admin" };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "12h" });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  return jwt.verify(token, getJwtSecret()) as AdminTokenPayload;
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing authorization header" });
    return;
  }
  const token = header.slice("Bearer ".length).trim();
  try {
    const decoded = verifyAdminToken(token);
    (req as Request & { admin?: AdminTokenPayload }).admin = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
