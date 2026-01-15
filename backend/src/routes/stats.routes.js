const express = require("express");

const { prisma } = require("../db");
const { authRequired } = require("../auth");

const router = express.Router();

router.get("/", authRequired, async (req, res, next) => {
  try {
    const total = await prisma.material.count();
    const byStatusRaw = await prisma.material.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const byStatus = Object.fromEntries(byStatusRaw.map((r) => [r.status, r._count.status]));

    return res.json({
      total,
      byStatus,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = { statsRouter: router };
