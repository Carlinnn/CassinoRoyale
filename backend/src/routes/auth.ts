import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = Router();
const prisma = new PrismaClient();

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "Dados obrigatórios" });
  const userExists = await prisma.user.findUnique({ where: { email } });
  if (userExists) return res.status(409).json({ error: "Email já cadastrado" });
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hash,
      balance: { create: { amount: 1000 } },
    },
    include: { balance: true },
  });
  res.status(201).json({ id: user.id, name: user.name, email: user.email, balance: user.balance?.amount ?? 0 });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Dados obrigatórios" });
  const user = await prisma.user.findUnique({ where: { email }, include: { balance: true } });
  if (!user) return res.status(401).json({ error: "Credenciais inválidas" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "Credenciais inválidas" });
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, process.env.JWT_SECRET || "secret", { expiresIn: "1d" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, balance: user.balance?.amount ?? 0 } });
});

export default router;
