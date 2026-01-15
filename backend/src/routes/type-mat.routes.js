const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const { authenticate, authorize } = require("../auth");
const { validateBody } = require("../validate");

const router = express.Router();

const typeMatSchema = z.object({
  Nom: z.string().min(1, "Nom est requis"),
});

// GET all types
router.get("/", authenticate, async (req, res, next) => {
  try {
    const types = await prisma.typeMat.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(types);
  } catch (err) {
    next(err);
  }
});

// GET one type by ID
router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const type = await prisma.typeMat.findUnique({
      where: { id: req.params.id },
    });
    if (!type) {
      return res.status(404).json({ message: "Type non trouvé" });
    }
    res.json(type);
  } catch (err) {
    next(err);
  }
});

// CREATE type
router.post(
  "/",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(typeMatSchema),
  async (req, res, next) => {
    try {
      const type = await prisma.typeMat.create({
        data: { Nom: req.body.Nom },
      });
      res.status(201).json(type);
    } catch (err) {
      next(err);
    }
  }
);

// UPDATE type
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN", "MANAGER"),
  validateBody(typeMatSchema),
  async (req, res, next) => {
    try {
      const type = await prisma.typeMat.update({
        where: { id: req.params.id },
        data: { Nom: req.body.Nom },
      });
      res.json(type);
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Type non trouvé" });
      }
      next(err);
    }
  }
);

// DELETE type
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  async (req, res, next) => {
    try {
      await prisma.typeMat.delete({
        where: { id: req.params.id },
      });
      res.status(204).end();
    } catch (err) {
      if (err.code === "P2025") {
        return res.status(404).json({ message: "Type non trouvé" });
      }
      next(err);
    }
  }
);

module.exports = { typeMatRouter: router };
