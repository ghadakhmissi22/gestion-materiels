const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");

const { prisma } = require("../db");
const { signToken, authRequired } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validated.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Identifiants invalides" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Identifiants invalides" });

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (err) {
    return next(err);
  }
});

const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(["ADMIN", "MANAGER", "USER"]).optional(),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

// Création contrôlée :
// - si aucun utilisateur n'existe, on crée le premier en ADMIN (bootstrap)
// - sinon, nécessite ADMIN
router.post("/register", validate(registerSchema), async (req, res, next) => {
  try {
    const { email, password, role } = req.validated.body;

    const count = await prisma.user.count();
    const finalRole = count === 0 ? "ADMIN" : role || "USER";

    if (count > 0) {
      const header = req.header("authorization") || "";
      const [scheme, token] = header.split(" ");
      if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ message: "Non authentifié" });
      }

      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch {
        return res.status(401).json({ message: "Token invalide" });
      }

      if (decoded?.role !== "ADMIN") {
        return res.status(403).json({ message: "Accès refusé" });
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const created = await prisma.user.create({
      data: { email, passwordHash, role: finalRole },
      select: { id: true, email: true, role: true, createdAt: true },
    });

    return res.status(201).json(created);
  } catch (err) {
    // email unique
    if (err && err.code === "P2002") {
      return res.status(409).json({ message: "Email déjà utilisé" });
    }
    return next(err);
  }
});

router.get("/me", authRequired, async (req, res, next) => {
  try {
    const me = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, role: true, createdAt: true },
    });
    return res.json(me);
  } catch (err) {
    return next(err);
  }
});

module.exports = { authRouter: router };
