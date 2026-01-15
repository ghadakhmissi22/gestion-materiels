const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const { authenticate, authorize } = require("../auth");
const { validateBody } = require("../validate");

const router = express.Router();

const historyMatSchema = z.object({
  id_personne: z.string().min(1, "id_personne est requis"),
  id_materiel: z.string().min(1, "id_materiel est requis"),
  date_reception: z.string().min(1, "date_reception est requis"),
  date_retour: z.string().optional().nullable(),
});

// GET all history
router.get("/", authenticate, async (req, res, next) => {
  try {
    const histories = await prisma.historyMat.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        personne: true,
        materiel: true,
      },
    });
    res.json(histories);
  } catch (err) {
    next(err);
  }
});

// GET one history by ID
router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const history = await prisma.historyMat.findUnique({
      where: { id: req.params.id },
      include: {
        personne: true,
        materiel: true,
      },
    });
    if (!history) {
      return res.status(404).json({ message: "Historique non trouvé" });
    }
    res.json(history);
  } catch (err) {
    next(err);
  }
});

// CREATE history
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(historyMatSchema),
  async (req, res, next) => {
    try {
      const history = await prisma.historyMat.create({
        data: {
          id_personne: req.body.id_personne,
          id_materiel: req.body.id_materiel,
          date_reception: new Date(req.body.date_reception),
          date_retour: req.body.date_retour ? new Date(req.body.date_retour) : null,
        },
        include: {
          personne: true,
          materiel: true,
        },
      });
      res.status(201).json(history);
    } catch (err) {
      next(err);
    }
  }
);

// UPDATE history
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(historyMatSchema),
  async (req, res, next) => {
    try {
      const history = await prisma.historyMat.update({
        where: { id: req.params.id },
        data: {
          id_personne: req.body.id_personne,
          id_materiel: req.body.id_materiel,
          date_reception: new Date(req.body.date_reception),
          date_retour: req.body.date_retour ? new Date(req.body.date_retour) : null,
        },
        include: {
          personne: true,
          materiel: true,
        },
      });
      res.json(history);
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Historique non trouvé" });
      }
      next(err);
    }
  }
);

// DELETE history
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req, res, next) => {
    try {
      await prisma.historyMat.delete({
        where: { id: req.params.id },
      });
      res.status(204).end();
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Historique non trouvé" });
      }
      next(err);
    }
  }
);

module.exports = { historyMatRouter: router };
