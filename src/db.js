
import { PrismaClient } from "@prisma/client";

// Membuat satu koneksi Prisma Client untuk aplikasi API Toko Bunga.
const prisma = new PrismaClient({
  log: ["warn", "error"],
});

export default prisma;
