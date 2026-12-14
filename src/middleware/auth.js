
import jwt from "jsonwebtoken";
import config from "../config.js";

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";

  if (!header) {
    return res.status(401).json({
      error: {
        message: "Token tidak ditemukan",
        code: "UNAUTHORIZED",
      },
    });
  }

  const token =
    header.slice(0, 7).toLowerCase() === "bearer "
      ? header.slice(7)
      : header;

  try {
    const payload = jwt.verify(token, config.jwtSecret, {
      algorithms: ["HS256"],
    });

    req.userId = Number(payload.sub);

    next();
  } catch (err) {
    return res.status(401).json({
      error: {
        message: "Token tidak valid atau sudah kedaluwarsa",
        code: "UNAUTHORIZED",
      },
    });
  }
}

export { requireAuth };
