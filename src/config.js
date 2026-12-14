

import "dotenv/config";

function getOrDefault(key, def) {
  const v = process.env[key];
  return v && v !== "" ? v : def;
}

const config = {
  jwtSecret: getOrDefault("JWT_SECRET", "secret_toko_bunga"),
  port: Number(getOrDefault("PORT", "8080")),
  uploadDir: getOrDefault("UPLOAD_DIR", "./uploads"),
};

export default config;
