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

router.post("/dice", async (req: Request, res: Response) => {
  const userId = getUserIdFromToken(req);
  if (!userId) return res.status(401).json({ error: "Não autorizado" });
  const { bet, choice } = req.body;
  if (!bet || typeof bet !== "number" || bet <= 0) {
    return res.status(400).json({ error: "Aposta inválida" });
  }
  if (choice !== "H" && choice !== "L") {
    return res.status(400).json({ error: "Escolha inválida" });
  }
  const balance = await prisma.balance.findUnique({ where: { userId } });
  if (!balance || balance.amount < bet) {
    return res.status(400).json({ error: "Saldo insuficiente" });
  }
  await prisma.balance.update({ where: { userId }, data: { amount: { decrement: bet } } });
  const dice = Math.floor(Math.random() * 6) + 1;
  const win = (choice === "H" && dice >= 4) || (choice === "L" && dice <= 3);
  let payout = 0;
  if (win) {
    payout = bet * 2;
    await prisma.balance.update({ where: { userId }, data: { amount: { increment: payout } } });
  }
  const updated = await prisma.balance.findUnique({ where: { userId } });
  return res.json({
    dice,
    win,
    payout: win ? payout : 0,
    newBalance: updated?.amount ?? 0,
  });
});

export default router;
