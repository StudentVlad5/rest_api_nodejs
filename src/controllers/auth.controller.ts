import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../../prisma/client.ts";

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key_here";

const generateTokens = (userId: number, username: string) => {
  const accessToken = jwt.sign({ sub: userId, username }, JWT_SECRET, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ sub: userId }, JWT_SECRET, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response) => {
  const { username, email, password, name } = req.body;

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { email }] },
  });

  if (existingUser) {
    return res.status(409).json({ message: "Username or email already taken" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { username, email, password: hashedPassword, name },
  });

  const tokens = generateTokens(user.id, user.username);
  await prisma.refreshToken.create({
    data: { token: tokens.refreshToken, userId: user.id },
  });

  return res.status(201).json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    },
    ...tokens,
  });
};

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const tokens = generateTokens(user.id, user.username);

  // Оновлюємо токен (замінюємо старий або створюємо новий)
  await prisma.refreshToken.deleteMany({ where: { userId: user.id } });
  await prisma.refreshToken.create({
    data: { token: tokens.refreshToken, userId: user.id },
  });

  return res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
    },
    ...tokens,
  });
};

export const refresh = async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  try {
    const decodedRaw = jwt.verify(refreshToken, JWT_SECRET);

    if (typeof decodedRaw === "string") {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const decoded = decodedRaw as jwt.JwtPayload;
    const sub = decoded.sub;
    const decodedUserId = typeof sub === "string" ? parseInt(sub, 10) : sub;
    if (!decodedUserId || Number.isNaN(decodedUserId)) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const dbToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!dbToken || dbToken.userId !== decodedUserId) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    // Token Rotation
    await prisma.refreshToken.delete({ where: { token: refreshToken } });

    const tokens = generateTokens(dbToken.user.id, dbToken.user.username);
    await prisma.refreshToken.create({
      data: { token: tokens.refreshToken, userId: dbToken.user.id },
    });

    return res.json(tokens);
  } catch (err) {
    return res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const logout = async (req: Request, res: Response) => {
  const userId = req.user!.sub;
  await prisma.refreshToken.deleteMany({ where: { userId } });
  return res.status(204).end();
};

export const me = async (req: Request, res: Response) => {
  const userId = req.user!.sub;
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) return res.status(404).json({ message: "User not found" });

  return res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  });
};
