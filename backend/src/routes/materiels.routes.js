const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const { authenticate, authorize } = require("../auth");
const { validateBody } = require("../validate");

const router = express.Router();

const materielsSchema = z.object({
  Nom: z.string().min(1, "Nom est requis"),
  Serial_Number: z.string().optional().nullable(),
  id_type: z.string().min(1, "id_type est requis"),
});

// GET all materiels
router.get("/", authenticate, async (req, res, next) => {
  try {
    const materiels = await prisma.materiels.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        type: true,
      },
    });
    res.json(materiels);
  } catch (err) {
    next(err);
  }
});

// GET one materiel by ID
router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const materiel = await prisma.materiels.findUnique({
      where: { id: req.params.id },
      include: {
        type: true,
      },
    });
    if (!materiel) {
      return res.status(404).json({ message: "Matériel non trouvé" });
    }
    res.json(materiel);
  } catch (err) {
    next(err);
  }
});

// CREATE materiel
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(materielsSchema),
  async (req, res, next) => {
    try {
      const materiel = await prisma.materiels.create({
        data: {
          Nom: req.body.Nom,
          Serial_Number: req.body.Serial_Number || null,
          id_type: req.body.id_type,
        },
        include: {
          type: true,
        },
      });
      res.status(201).json(materiel);
    } catch (err) {
      if (err.code === "P2002") {
        return res.status(400).json({ message: "Serial_Number déjà utilisé" });
      }
      next(err);
    }
  }
);

// UPDATE materiel
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(materielsSchema),
  async (req, res, next) => {
    try {
      const materiel = await prisma.materiels.update({
        where: { id: req.params.id },
        data: {
          Nom: req.body.Nom,
          Serial_Number: req.body.Serial_Number || null,
          id_type: req.body.id_type,
        },
        include: {
          type: true,
        },
      });
      res.json(materiel);
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Matériel non trouvé" });
      }
      if (err.code === "P2002") {
        return res.status(400).json({ message: "Serial_Number déjà utilisé" });
      }
      next(err);
    }
  }
);

// DELETE materiel
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req, res, next) => {
    try {
      await prisma.materiels.delete({
        where: { id: req.params.id },
      });
      res.status(204).end();
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Matériel non trouvé" });
      }
      next(err);
    }
  }
);

module.exports = { materielsRouter: router };
