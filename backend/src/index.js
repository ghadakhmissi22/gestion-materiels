require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { authRouter } = require("./routes/auth.routes");
const { materialsRouter } = require("./routes/materials.routes");
const { statsRouter } = require("./routes/stats.routes");
const { corgeRouter } = require("./routes/corge.routes");
const { departementRouter } = require("./routes/departement.routes");
const { divisionRouter } = require("./routes/division.routes");
const { personneRouter } = require("./routes/personne.routes");
const { categorieMatRouter } = require("./routes/categorie-mat.routes");
const { typeMatRouter } = require("./routes/type-mat.routes");
const { historyMatRouter } = require("./routes/history-mat.routes");
const { materielsRouter } = require("./routes/materiels.routes");

const app = express();

app.use(helmet());

const corsOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function isPrivateNetworkHost(hostname) {
  if (!hostname) return false;
  if (hostname === "localhost" || hostname === "127.0.0.1") return true;
  if (hostname.startsWith("10.")) return true;
  if (hostname.startsWith("192.168.")) return true;
  // 172.16.0.0 – 172.31.255.255
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)) return true;
  return false;
}

function isDevAllowedOrigin(origin) {
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return isPrivateNetworkHost(url.hostname);
  } catch {
    return false;
  }
}

app.use(
  cors({
    origin(origin, callback) {
      // allow non-browser clients (no Origin header)
      if (!origin) return callback(null, true);

      // explicit wildcard
      if (corsOrigins.includes("*")) return callback(null, true);

      if (corsOrigins.includes(origin)) return callback(null, true);

      // dev convenience (Next often runs on 3001 and can be opened via LAN IP)
      if (process.env.NODE_ENV !== "production" && isDevAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error("CORS: origin non autorisée"), false);
    },
    credentials: false,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/auth", authRouter);
app.use("/materials", materialsRouter);
app.use("/stats", statsRouter);
app.use("/corges", corgeRouter);
app.use("/departements", departementRouter);
app.use("/divisions", divisionRouter);
app.use("/personnes", personneRouter);
app.use("/categories-mat", categorieMatRouter);
app.use("/types-mat", typeMatRouter);
app.use("/history-mat", historyMatRouter);
app.use("/materiels", materielsRouter);

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  // Prisma errors etc.
  const message = err?.message || "Erreur serveur";
  const status = Number(err?.status || 500);
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.error(err);
  }
  res.status(status).json({ message });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${port}`);
});
