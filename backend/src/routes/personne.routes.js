const express = require("express");
const { z } = require("zod");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

// Validation schemas
const personneCreateSchema = z.object({
  body: z.object({
    Nom: z.string().min(1, "Nom est requis"),
    Prenom: z.string().min(1, "Prenom est requis"),
    Grade: z.string().min(1, "Grade est requis"),
    fonction: z.string().min(1, "fonction est requis"),
    id_division: z.string().min(1, "id_division est requis"),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const personneUpdateSchema = z.object({
  body: z.object({
    Nom: z.string().min(1).optional(),
    Prenom: z.string().min(1).optional(),
    Grade: z.string().min(1).optional(),
    fonction: z.string().min(1).optional(),
    id_division: z.string().min(1).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

// GET all personnes
router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          OR: [
            { Nom: { contains: q } },
            { Prenom: { contains: q } },
            { Grade: { contains: q } },
            { fonction: { contains: q } },
            { division: { Nom_div: { contains: q } } },
          ],
        }
      : undefined;

    const items = await prisma.personne.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        division: {
          select: {
            id: true,
            Nom_div: true,
            departement: {
              select: {
                id: true,
                Nom_dep: true,
                corge: { select: { id: true, Nom_corge: true } },
              },
            },
          },
        },
      },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

// GET single personne by ID
router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const personne = await prisma.personne.findUnique({
      where: { id },
      include: {
        division: {
          select: {
            id: true,
            Nom_div: true,
            departement: {
              select: {
                id: true,
                Nom_dep: true,
                corge: { select: { id: true, Nom_corge: true } },
              },
            },
          },
        },
      },
    });
    if (!personne) return res.status(404).json({ message: "Personne introuvable" });
    return res.json(personne);
  } catch (err) {
    return next(err);
  }
});

// POST create new personne
router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(personneCreateSchema), async (req, res, next) => {
  try {
    const { Nom, Prenom, Grade, fonction, id_division } = req.validated.body;

    // Verify division exists
    const division = await prisma.division.findUnique({ where: { id: id_division } });
    if (!division) return res.status(400).json({ message: "Division introuvable" });

    const created = await prisma.personne.create({
      data: {
        Nom,
        Prenom,
        Grade,
        fonction,
        id_division,
      },
      include: {
        division: {
          select: {
            id: true,
            Nom_div: true,
            departement: {
              select: {
                id: true,
                Nom_dep: true,
                corge: { select: { id: true, Nom_corge: true } },
              },
            },
          },
        },
      },
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// PUT update personne
router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(personneUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const existing = await prisma.personne.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: "Personne introuvable" });

    const { Nom, Prenom, Grade, fonction, id_division } = req.validated.body;

    // Verify division exists if provided
    if (id_division) {
      const division = await prisma.division.findUnique({ where: { id: id_division } });
      if (!division) return res.status(400).json({ message: "Division introuvable" });
    }

    const updated = await prisma.personne.update({
      where: { id },
      data: {
        Nom,
        Prenom,
        Grade,
        fonction,
        id_division,
      },
      include: {
        division: {
          select: {
            id: true,
            Nom_div: true,
            departement: {
              select: {
                id: true,
                Nom_dep: true,
                corge: { select: { id: true, Nom_corge: true } },
              },
            },
          },
        },
      },
    });

    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

// DELETE personne
router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const personne = await prisma.personne.findUnique({ where: { id } });
    if (!personne) return res.status(404).json({ message: "Personne introuvable" });

    await prisma.personne.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

module.exports = { personneRouter: router };
