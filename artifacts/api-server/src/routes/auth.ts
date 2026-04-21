import { Router, type IRouter } from "express";
import { z } from "zod";
import { signAdminToken } from "../lib/auth";

const router: IRouter = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

router.post("/auth/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const { username, password } = parsed.data;
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) {
    res.status(500).json({ error: "Admin credentials are not configured" });
    return;
  }
  if (username !== expectedUser || password !== expectedPass) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }
  const token = signAdminToken(username);
  res.json({ token, username });
});

export default router;
