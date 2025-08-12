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

router.post("/slots", async (req: Request, res: Response) => {
  const userId = getUserIdFromToken(req);
  if (!userId) return res.status(401).json({ error: "Não autorizado" });
  const { bet } = req.body;
  if (!bet || typeof bet !== "number" || bet <= 0) {
    return res.status(400).json({ error: "Aposta inválida" });
  }
  const balance = await prisma.balance.findUnique({ where: { userId } });
  if (!balance || balance.amount < bet) {
    return res.status(400).json({ error: "Saldo insuficiente" });
  }
  await prisma.balance.update({ where: { userId }, data: { amount: { decrement: bet } } });
  const symbols = ["🍒", "🍋", "🔔", "7️⃣", "🍀", "BAR"];
  const reels = [
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)]
  ];
  let payout = 0;
  if (reels[0] === reels[1] && reels[1] === reels[2]) {
    payout = bet * 5;
  } else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) {
    payout = bet * 2;
  }
  if (payout > 0) {
    await prisma.balance.update({ where: { userId }, data: { amount: { increment: payout } } });
  }
  const updated = await prisma.balance.findUnique({ where: { userId } });
  return res.json({
    reels,
    payout,
    win: payout > 0,
    newBalance: updated?.amount ?? 0,
  });
});

export default router;
