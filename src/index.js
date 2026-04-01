import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from "./config/database.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log('🔑 OpenAI Key:', process.env.OPENAI_API_KEY ? 'Loaded ✅' : 'Missing ❌');

const app = express();
const PORT = process.env.PORT || 5000;

/* =========================
   CORS FIX (IMPORTANT)
========================= */

// Allow both 5173 and 5174 (Vite auto changes port sometimes)
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

/* =========================
   Middlewares
========================= */

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* =========================
   Routes
========================= */

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "FlavorMind AI Server is running 🚀",
  });
});

app.use("/api/recipes", recipeRoutes);

/* =========================
   Error Handling
========================= */

app.use(notFound);
app.use(errorHandler);

/* =========================
   Start Server
========================= */

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error);
    process.exit(1);
  }
};

startServer();