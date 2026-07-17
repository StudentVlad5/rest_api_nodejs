import { Request, Response } from "express";
import prisma from "../../prisma/client.ts";

export const getAll = async (req: Request, res: Response) => {
  const { page = 1, search, sort } = req.query as any;
  const perPage = 10;
  const skip = (page - 1) * perPage;

  const where: any = {};
  if (search) {
    where.title = { contains: search, mode: "insensitive" };
  }

  const orderBy: { createdAt: "asc" | "desc" } =
    sort === "oldest" ? { createdAt: "asc" } : { createdAt: "desc" };

  const [data, total] = await prisma.$transaction([
    prisma.announcement.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      include: {
        user: { select: { id: true, username: true, email: true, name: true } },
      },
    }),
    prisma.announcement.count({ where }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return res.json({
    data,
    pagination: { total, page, totalPages, perPage },
  });
};

export const getOne = async (req: Request, res: Response) => {
  const id = (req.params as any).id;

  const announcement = await prisma.announcement.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, username: true, email: true, name: true } },
    },
  });

  if (!announcement) {
    return res.status(404).json({ message: "Announcement not found" });
  }

  return res.json(announcement);
};

export const create = async (req: Request, res: Response) => {
  const userId = req.user!.sub;
  const { title, description, price, category } = req.body;

  const announcement = await prisma.announcement.create({
    data: { title, description, price, category, userId },
    include: {
      user: { select: { id: true, username: true, email: true, name: true } },
    },
  });

  return res.status(201).json(announcement);
};

export const update = async (req: Request, res: Response) => {
  const id = (req.params as any).id;
  const userId = req.user!.sub;

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement)
    return res.status(404).json({ message: "Announcement not found" });

  // Перевірка Ownership
  if (announcement.userId !== userId) {
    return res.status(403).json({ message: "Access denied" });
  }

  const updated = await prisma.announcement.update({
    where: { id },
    data: req.body,
    include: {
      user: { select: { id: true, username: true, email: true, name: true } },
    },
  });

  return res.json(updated);
};

export const remove = async (req: Request, res: Response) => {
  const id = (req.params as any).id;
  const userId = req.user!.sub;

  const announcement = await prisma.announcement.findUnique({ where: { id } });
  if (!announcement)
    return res.status(404).json({ message: "Announcement not found" });

  // Перевірка Ownership
  if (announcement.userId !== userId) {
    return res.status(403).json({ message: "Access denied" });
  }

  await prisma.announcement.delete({ where: { id } });
  return res.status(204).end();
};
