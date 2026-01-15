const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@local.test";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin123!";
  const userEmail = process.env.SEED_USER_EMAIL || "user@local.test";
  const userPassword = process.env.SEED_USER_PASSWORD || "User123!";

  // eslint-disable-next-line no-console
  console.log("[seed] starting...");
  // eslint-disable-next-line no-console
  console.log(`[seed] target admin: ${adminEmail}`);

  const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existing) {
    // eslint-disable-next-line no-console
    console.log("[seed] creating admin user...");
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        role: "ADMIN",
      },
    });
  } else {
    // eslint-disable-next-line no-console
    console.log("[seed] admin already exists");
  }

  const existingUser = await prisma.user.findUnique({ where: { email: userEmail } });
  let userId;
  if (!existingUser) {
    // eslint-disable-next-line no-console
    console.log("[seed] creating demo user...");
    const passwordHash = await bcrypt.hash(userPassword, 12);
    const createdUser = await prisma.user.create({
      data: {
        email: userEmail,
        passwordHash,
        role: "USER",
      },
      select: { id: true },
    });
    userId = createdUser.id;
  } else {
    // eslint-disable-next-line no-console
    console.log("[seed] demo user already exists");
    userId = existingUser.id;
  }

  const demoBarcode = "MAT-DEMO-0001";
  const demoSerial = "SN-DEMO-0001";

  const demoMaterial = await prisma.material.findUnique({ where: { barcodeValue: demoBarcode } });
  if (!demoMaterial) {
    // eslint-disable-next-line no-console
    console.log("[seed] creating demo material...");
    const createdMaterial = await prisma.material.create({
      data: {
        name: "Ordinateur portable",
        category: "Informatique",
        serialNumber: demoSerial,
        status: "IN_SERVICE",
        location: "Magasin",
        responsible: "Service IT",
        assignedToId: userId,
        takenAt: new Date(),
        barcodeValue: demoBarcode,
        histories: {
          create: {
            action: "CREATED",
            note: "Matériel de démonstration",
            toLocation: "Magasin",
          },
        },
      },
    });

    await prisma.history.create({
      data: {
        materialId: createdMaterial.id,
        action: "ASSIGNED",
        note: `Assigné à ${userEmail}`,
      },
    });
  } else {
    const needAssign = !demoMaterial.assignedToId;
    const updated = await prisma.material.update({
      where: { id: demoMaterial.id },
      data: {
        serialNumber: demoMaterial.serialNumber || demoSerial,
        assignedToId: demoMaterial.assignedToId || userId,
        takenAt: demoMaterial.takenAt || new Date(),
      },
    });

    if (needAssign) {
      await prisma.history.create({
        data: {
          materialId: updated.id,
          action: "ASSIGNED",
          note: `Assigné à ${userEmail}`,
        },
      });
    }
  }

  // eslint-disable-next-line no-console
  console.log("[seed] done");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
