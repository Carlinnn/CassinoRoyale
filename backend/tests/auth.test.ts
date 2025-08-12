import request from "supertest";
import express from "express";
import authRoutes from "../src/routes/auth";
import { PrismaClient } from "@prisma/client";

describe("Auth API", () => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  const prisma = new PrismaClient();

  beforeAll(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("should register a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "123456" });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("email", "test@example.com");
  });

  it("should not register with existing email", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "123456" });
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "123456" });
    expect(res.status).toBe(409);
  });

  it("should login with correct credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Login User", email: "login@example.com", password: "654321" });
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "login@example.com", password: "654321" });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", "login@example.com");
  });

  it("should not login with wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "login@example.com", password: "wrongpass" });
    expect(res.status).toBe(401);
  });
});
