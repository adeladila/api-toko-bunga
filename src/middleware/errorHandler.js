import { InvalidFileTypeError } from "../utils/upload.js";

function errorHandler(err, req, res, next) {
  if (err instanceof InvalidFileTypeError) {
    return res.status(400).json({
      error: {
        message: err.message,
        code: "BAD_REQUEST",
      },
    });
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      error: {
        message: "form tidak valid atau file terlalu besar",
        code: "BAD_REQUEST",
      },
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        message: "body tidak valid",
        code: "BAD_REQUEST",
      },
    });
  }

  if (err.status) {
    return res.status(err.status).json({
      error: {
        message: err.message,
        code: err.code,
      },
    });
  }

  console.error(err);

  res.status(500).json({
    error: {
      message: err.message || "kesalahan server",
      code: "INTERNAL",
    },
  });
}

export { errorHandler };