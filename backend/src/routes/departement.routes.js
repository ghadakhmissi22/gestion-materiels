const express = require("express");
const { z } = require("zod");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

// Validation schemas
const departementCreateSchema = z.object({
  body: z.object({
    Nom_dep: z.string().min(1, "Nom_dep est requis"),
    id_corge: z.string().min(1, "id_corge est requis"),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const departementUpdateSchema = z.object({
  body: z.object({
    Nom_dep: z.string().min(1).optional(),
    id_corge: z.string().min(1).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

// GET all departements
router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          OR: [
            { Nom_dep: { contains: q } },
            { corge: { Nom_corge: { contains: q } } },
          ],
        }
      : undefined;

    const items = await prisma.departement.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { corge: { select: { id: true, Nom_corge: true } } },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET single departement by ID
router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const departement = await prisma.departement.findUnique({
      where: { id },
      include: { corge: { select: { id: true, Nom_corge: true } } },
    });
    if (!departement) return res.status(404).json({ message: "Departement introuvable" });
    return res.json(departement);
  } catch (err) {
    return next(err);
  }
});

// POST create new departement
router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(departementCreateSchema), async (req, res, next) => {
  try {
    const { Nom_dep, id_corge } = req.validated.body;

    // Verify corge exists
    const corge = await prisma.corge.findUnique({ where: { id: id_corge } });
    if (!corge) return res.status(400).json({ message: "Corge introuvable" });

    const created = await prisma.departement.create({
      data: {
        Nom_dep,
        id_corge,
      },
      include: { corge: { select: { id: true, Nom_corge: true } } },
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// PUT update departement
router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(departementUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const existing = await prisma.departement.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Departement introuvable" });

    const { Nom_dep, id_corge } = req.validated.body;

    // Verify corge exists if provided
    if (id_corge) {
      const corge = await prisma.corge.findUnique({ where: { id: id_corge } });
      if (!corge) return res.status(400).json({ message: "Corge introuvable" });
    }

    const updated = await prisma.departement.update({
      where: { id },
      data: {
        Nom_dep,
        id_corge,
      },
      include: { corge: { select: { id: true, Nom_corge: true } } },
    });

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

// DELETE departement
router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const departement = await prisma.departement.findUnique({ where: { id } });
    if (!departement) return res.status(404).json({ message: "Departement introuvable" });

    await prisma.departement.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = { departementRouter: router };
