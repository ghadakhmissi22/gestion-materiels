const express = require("express");
const { z } = require("zod");
const bwipjs = require("bwip-js");
const crypto = require("crypto");

const { prisma } = require("../db");
const { authRequired, requireRole } = require("../auth");
const { validate } = require("../validate");

const router = express.Router();

const materialCreateSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    category: z.string().min(1),
    serialNumber: z.string().min(1).optional(),
    status: z.enum(["IN_SERVICE", "IN_MAINTENANCE", "OUT_OF_SERVICE", "LOST"]).optional(),
    location: z.string().min(1),
    responsible: z.string().min(1).optional(),
    assignedToEmail: z.string().email().optional(),
    takenAt: z.string().datetime().optional(),
    barcodeValue: z.string().min(3).optional(),
    note: z.string().max(500).optional(),
  }),
  query: z.any().optional(),
  params: z.any().optional(),
});

const materialUpdateSchema = z.object({
  body: z.object({
    name: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    serialNumber: z.string().min(1).nullable().optional(),
    status: z.enum(["IN_SERVICE", "IN_MAINTENANCE", "OUT_OF_SERVICE", "LOST"]).optional(),
    location: z.string().min(1).optional(),
    responsible: z.string().min(1).nullable().optional(),
    assignedToEmail: z.string().email().nullable().optional(),
    takenAt: z.string().datetime().nullable().optional(),
    note: z.string().max(500).optional(),
  }),
  query: z.any().optional(),
  params: z.object({ id: z.string().min(1) }),
});

async function resolveAssignedToId(assignedToEmail) {
  if (!assignedToEmail) return null;
  const user = await prisma.user.findUnique({ where: { email: assignedToEmail } });
  if (!user) {
    const err = new Error("Utilisateur introuvable pour cet email");
    err.status = 400;
    throw err;
  }
  return user.id;
}

router.get("/", authRequired, async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();

    const where = q
      ? {
          OR: [
            { name: { contains: q } },
            { category: { contains: q } },
            { serialNumber: { contains: q } },
            { location: { contains: q } },
            { barcodeValue: { contains: q } },
            { assignedTo: { email: { contains: q } } },
          ],
        }
      : undefined;

    const items = await prisma.material.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });

    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

router.post("/", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(materialCreateSchema), async (req, res, next) => {
  try {
    const { name, category, serialNumber, status, location, responsible, assignedToEmail, takenAt, barcodeValue, note } =
      req.validated.body;
    const finalBarcode = barcodeValue || crypto.randomUUID();

    const assignedToId = assignedToEmail ? await resolveAssignedToId(assignedToEmail) : null;
    const finalTakenAt = takenAt ? new Date(takenAt) : assignedToId ? new Date() : null;

    const created = await prisma.material.create({
      data: {
        name,
        category,
        serialNumber: serialNumber || null,
        status: status || "IN_SERVICE",
        location,
        responsible: responsible || null,
        assignedToId,
        takenAt: finalTakenAt,
        barcodeValue: finalBarcode,
        histories: {
          create: {
            action: "CREATED",
            note: note || null,
            toLocation: location,
            actorId: req.user.id,
          },
        },
      },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });

    if (assignedToId) {
      await prisma.history.create({
        data: {
          materialId: created.id,
          actorId: req.user.id,
          action: "ASSIGNED",
          note: `Assigné à ${assignedToEmail}`,
        },
      });
    }

    return res.status(201).json(created);
  } catch (err) {
    if (err && err.code === "P2002") {
      const fields = Array.isArray(err?.meta?.target) ? err.meta.target : [];
      if (fields.includes("barcodeValue")) return res.status(409).json({ message: "Code‑barres déjà utilisé" });
      if (fields.includes("serialNumber")) return res.status(409).json({ message: "Code série déjà utilisé" });
      return res.status(409).json({ message: "Valeur unique déjà utilisée" });
    }
    return next(err);
  }
});

router.get("/by-barcode/:value", authRequired, async (req, res, next) => {
  try {
    const value = req.params.value;
    const material = await prisma.material.findUnique({
      where: { barcodeValue: value },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });
    if (!material) return res.status(404).json({ message: "Matériel introuvable" });
    return res.json(material);
  } catch (err) {
    return next(err);
  }
});

router.get("/:id", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const material = await prisma.material.findUnique({
      where: { id },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });
    if (!material) return res.status(404).json({ message: "Matériel introuvable" });
    return res.json(material);
  } catch (err) {
    return next(err);
  }
});

router.put("/:id", authRequired, requireRole(["ADMIN", "MANAGER"]), validate(materialUpdateSchema), async (req, res, next) => {
  try {
    const id = req.validated.params.id;
    const before = await prisma.material.findUnique({
      where: { id },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });
    if (!before) return res.status(404).json({ message: "Matériel introuvable" });

    const { note, ...updates } = req.validated.body;

    let assignedToIdUpdate = undefined;
    let assignedToEmailUpdate = undefined;

    if (Object.prototype.hasOwnProperty.call(updates, "assignedToEmail")) {
      assignedToEmailUpdate = updates.assignedToEmail;
      assignedToIdUpdate = assignedToEmailUpdate ? await resolveAssignedToId(assignedToEmailUpdate) : null;
    }

    const takenAtUpdate = Object.prototype.hasOwnProperty.call(updates, "takenAt")
      ? updates.takenAt
        ? new Date(updates.takenAt)
        : null
      : undefined;

    const updated = await prisma.material.update({
      where: { id },
      data: {
        name: updates.name,
        category: updates.category,
        status: updates.status,
        location: updates.location,
        responsible: updates.responsible === undefined ? undefined : updates.responsible,
        serialNumber: updates.serialNumber === undefined ? undefined : updates.serialNumber,
        assignedToId: assignedToIdUpdate,
        takenAt: takenAtUpdate,
      },
      include: { assignedTo: { select: { id: true, email: true, role: true } } },
    });

    const fromLocation = before.location;
    const toLocation = updated.location;

    await prisma.history.create({
      data: {
        materialId: id,
        actorId: req.user.id,
        action: "UPDATED",
        note: note || null,
        fromLocation: fromLocation !== toLocation ? fromLocation : null,
        toLocation: fromLocation !== toLocation ? toLocation : null,
      },
    });

    if (assignedToEmailUpdate !== undefined) {
      const beforeEmail = before.assignedTo?.email || null;
      const afterEmail = updated.assignedTo?.email || null;
      if (beforeEmail !== afterEmail) {
        await prisma.history.create({
          data: {
            materialId: id,
            actorId: req.user.id,
            action: "ASSIGNED",
            note: afterEmail ? `Assigné à ${afterEmail}` : "Affectation supprimée",
          },
        });
      }
    }

    return res.json(updated);
  } catch (err) {
    if (err && err.code === "P2002") {
      const fields = Array.isArray(err?.meta?.target) ? err.meta.target : [];
      if (fields.includes("serialNumber")) return res.status(409).json({ message: "Code série déjà utilisé" });
      return res.status(409).json({ message: "Valeur unique déjà utilisée" });
    }
    return next(err);
  }
});

router.delete("/:id", authRequired, requireRole(["ADMIN"]), async (req, res, next) => {
  try {
    const id = req.params.id;
    const material = await prisma.material.findUnique({ where: { id } });
    if (!material) return res.status(404).json({ message: "Matériel introuvable" });

    await prisma.history.create({
      data: {
        materialId: id,
        actorId: req.user.id,
        action: "DELETED",
        note: "Suppression du matériel",
      },
    });

    await prisma.material.delete({ where: { id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

router.get("/:id/history", authRequired, async (req, res, next) => {
  try {
    const materialId = req.params.id;
    const items = await prisma.history.findMany({
      where: { materialId },
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { id: true, email: true, role: true } } },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

router.get("/:id/barcode.png", authRequired, async (req, res, next) => {
  try {
    const id = req.params.id;
    const material = await prisma.material.findUnique({ where: { id } });
    if (!material) return res.status(404).json({ message: "Matériel introuvable" });

    const png = await bwipjs.toBuffer({
      bcid: "code128",
      text: material.barcodeValue,
      scale: 3,
      height: 12,
      includetext: true,
      textxalign: "center",
    });

    res.setHeader("Content-Type", "image/png");
    return res.send(png);
  } catch (err) {
    return next(err);
  }
});

module.exports = { materialsRouter: router };
