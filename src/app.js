import express from "express";
import cors from "cors";
import path from "path";
import swaggerUi from "swagger-ui-express";

import swaggerSpec from "./docs/swagger.js";

import { requireAuth } from "./middleware/auth.js";
import { loginLimiter } from "./middleware/rateLimit.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { uploadFoto } from "./middleware/upload.js";

import * as authHandler from "./handlers/authHandlers.js";
import * as bungaHandler from "./handlers/bungaHandlers.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.resolve("uploads")));

// Auth
app.post("/api/auth/register", authHandler.register);
app.post("/api/auth/login", loginLimiter, authHandler.login);

// Profile
app.get("/api/profile", requireAuth, authHandler.profile);
app.put("/api/profile", requireAuth, authHandler.updateProfile);
app.put("/api/profile/password", requireAuth, authHandler.updatePassword);

// Bunga
app.get("/api/bunga", requireAuth, bungaHandler.list);
app.get("/api/bunga/:id", requireAuth, bungaHandler.detail);
app.post("/api/bunga", requireAuth, uploadFoto.single("foto"), bungaHandler.create);
app.put("/api/bunga/:id", requireAuth, uploadFoto.single("foto"), bungaHandler.update);
app.delete("/api/bunga/:id", requireAuth, bungaHandler.remove);

// Health check
app.get("/healthz", (req, res) => {
  res.sendStatus(200);
});

// Swagger
app.get("/swagger/index.html", (req, res) => {
  res.redirect("/swagger/");
});

app.use(
  "/swagger",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);

// Error handler harus paling terakhir
app.use(errorHandler);

export default app;