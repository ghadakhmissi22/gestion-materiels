const express = require("express");
const { z } = require("zod");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

// Validation schemas
const corgeCreateSchema = z.object({
  body: z.object({
    Nom_corge: z.string().min(1, "Nom_corge est requis"),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const corgeUpdateSchema = z.object({
  body: z.object({
    Nom_corge: z.string().min(1).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

// GET all corges
router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          Nom_corge: { contains: q },
        }
      : undefined;

    const items = await prisma.corge.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET single corge by ID
router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const corge = await prisma.corge.findUnique({
      where: { id },
    });
    if (!corge) return res.status(404).json({ message: "Corge introuvable" });
    return res.json(corge);
  } catch (err) {
    return next(err);
  }
});

// POST create new corge
router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(corgeCreateSchema), async (req, res, next) => {
  try {
    const { Nom_corge } = req.validated.body;

    const created = await prisma.corge.create({
      data: {
        Nom_corge,
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// PUT update corge
router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(corgeUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const existing = await prisma.corge.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Corge introuvable" });

    const { Nom_corge } = req.validated.body;

    const updated = await prisma.corge.update({
      where: { id },
      data: {
        Nom_corge,
      },
    });

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

// DELETE corge
router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const corge = await prisma.corge.findUnique({ where: { id } });
    if (!corge) return res.status(404).json({ message: "Corge introuvable" });

    await prisma.corge.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = { corgeRouter: router };
