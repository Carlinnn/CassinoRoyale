import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import jwt, { JwtPayload } from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

function getUserIdFromToken(req: Request): number | null {
  const auth = req.headers.authorization;
  if (!auth) return null;
  const token = auth.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret") as JwtPayload;
    if (typeof decoded === "string" || !decoded.id) return null;
    return decoded.id as number;
  } catch {
    return null;
  }
}

router.get("/me", async (req: Request, res: Response) => {
  const userId = getUserIdFromToken(req);
  if (!userId) return res.status(401).json({ error: "Não autorizado" });
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, balance: { select: { amount: true } } },
  });
  if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
  res.json({ id: user.id, name: user.name, email: user.email, balance: user.balance?.amount ?? 0 });
});

router.post("/add-balance", async (req: Request, res: Response) => {
  const userId = getUserIdFromToken(req);
  if (!userId) return res.status(401).json({ error: "Não autorizado" });
  const { amount } = req.body;
  if (!amount || typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ error: "Valor inválido" });
  }
  try {
    const balance = await prisma.balance.upsert({
      where: { userId },
      update: { amount: { increment: amount } },
      create: { userId, amount },
    });
    return res.json({ success: true, newBalance: balance.amount });
  } catch (err) {
    return res.status(500).json({ error: "Erro ao adicionar saldo" });
  }
});

export default router;
