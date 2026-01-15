const express = require("express");
const { z } = require("zod");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

// Validation schemas
const categorieMatCreateSchema = z.object({
  body: z.object({
    Nom: z.string().min(1, "Nom est requis"),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const categorieMatUpdateSchema = z.object({
  body: z.object({
    Nom: z.string().min(1).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

// GET all categories
router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          Nom: { contains: q },
        }
      : undefined;

    const items = await prisma.categorieMat.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET single categorie by ID
router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const categorie = await prisma.categorieMat.findUnique({
      where: { id },
    });
    if (!categorie) return res.status(404).json({ message: "Catégorie introuvable" });
    return res.json(categorie);
  } catch (err) {
    return next(err);
  }
});

// POST create new categorie
router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(categorieMatCreateSchema), async (req, res, next) => {
  try {
    const { Nom } = req.validated.body;

    const created = await prisma.categorieMat.create({
      data: {
        Nom,
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// PUT update categorie
router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(categorieMatUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const existing = await prisma.categorieMat.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Catégorie introuvable" });

    const { Nom } = req.validated.body;

    const updated = await prisma.categorieMat.update({
      where: { id },
      data: {
        Nom,
      },
    });

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

// DELETE categorie
router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const categorie = await prisma.categorieMat.findUnique({ where: { id } });
    if (!categorie) return res.status(404).json({ message: "Catégorie introuvable" });

    await prisma.categorieMat.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = { categorieMatRouter: router };
