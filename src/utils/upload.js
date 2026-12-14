
import multer from "multer";
import path from "path";
import fs from "fs";
import config from "../config.js";

const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png"]);

class InvalidFileTypeError extends Error {
  constructor() {
    super("Tipe file tidak didukung, hanya JPG, JPEG, dan PNG");
    this.code = "INVALID_FILE_TYPE";
  }
}

function storageFor(subDir) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(config.uploadDir, subDir);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },

    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const unique = `${Date.now()}${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${ext}`);
    },
  });
}

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALLOWED_EXT.has(ext)) {
    return cb(new InvalidFileTypeError());
  }

  cb(null, true);
}

function uploadSingle(subDir, fieldName) {
  return multer({
    storage: storageFor(subDir),
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
    fileFilter,
  }).single(fieldName);
}

function relativePath(subDir, file) {
  if (!file) return "";
  return `${subDir}/${file.filename}`;
}

function deleteFile(uploadDir, relPath) {
  if (!relPath) return;

  fs.unlink(path.join(uploadDir, relPath), () => {});
}

export {
  uploadSingle,
  relativePath,
  deleteFile,
  InvalidFileTypeError,
};
