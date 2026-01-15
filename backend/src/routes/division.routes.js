const express = require("express");
const { z } = require("zod");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

// Validation schemas
const divisionCreateSchema = z.object({
  body: z.object({
    Nom_div: z.string().min(1, "Nom_div est requis"),
    id_departement: z.string().min(1, "id_departement est requis"),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const divisionUpdateSchema = z.object({
  body: z.object({
    Nom_div: z.string().min(1).optional(),
    id_departement: z.string().min(1).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

// GET all divisions
router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          OR: [
            { Nom_div: { contains: q } },
            { departement: { Nom_dep: { contains: q } } },
          ],
        }
      : undefined;

    const items = await prisma.division.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        departement: {
          select: {
            id: true,
            Nom_dep: true,
            corge: { select: { id: true, Nom_corge: true } },
          },
        },
      },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET single division by ID
router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const division = await prisma.division.findUnique({
      where: { id },
      include: {
        departement: {
          select: {
            id: true,
            Nom_dep: true,
            corge: { select: { id: true, Nom_corge: true } },
          },
        },
      },
    });
    if (!division) return res.status(404).json({ message: "Division introuvable" });
    return res.json(division);
  } catch (err) {
    return next(err);
  }
});

// POST create new division
router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(divisionCreateSchema), async (req, res, next) => {
  try {
    const { Nom_div, id_departement } = req.validated.body;

    // Verify departement exists
    const departement = await prisma.departement.findUnique({ where: { id: id_departement } });
    if (!departement) return res.status(400).json({ message: "Departement introuvable" });

    const created = await prisma.division.create({
      data: {
        Nom_div,
        id_departement,
      },
      include: {
        departement: {
          select: {
            id: true,
            Nom_dep: true,
            corge: { select: { id: true, Nom_corge: true } },
          },
        },
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// PUT update division
router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(divisionUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const existing = await prisma.division.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Division introuvable" });

    const { Nom_div, id_departement } = req.validated.body;

    // Verify departement exists if provided
    if (id_departement) {
      const departement = await prisma.departement.findUnique({ where: { id: id_departement } });
      if (!departement) return res.status(400).json({ message: "Departement introuvable" });
    }

    const updated = await prisma.division.update({
      where: { id },
      data: {
        Nom_div,
        id_departement,
      },
      include: {
        departement: {
          select: {
            id: true,
            Nom_dep: true,
            corge: { select: { id: true, Nom_corge: true } },
          },
        },
      },
    });

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

// DELETE division
router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const division = await prisma.division.findUnique({ where: { id } });
    if (!division) return res.status(404).json({ message: "Division introuvable" });

    await prisma.division.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = { divisionRouter: router };
