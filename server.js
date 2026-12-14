
import app from "./src/app.js";
import config from "./src/config.js";
import prisma from "./src/db.js";

async function main() {
  // Tes koneksi database PostgreSQL
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("Berhasil terhubung ke PostgreSQL");
  } catch (err) {
    console.error("Gagal konek ke database:", err.message);
    process.exit(1);
  }

  // Menjalankan server
  const server = app.listen(config.port, () => {
    console.log(`Server berjalan di port ${config.port}`);
    console.log(`Swagger: http://localhost:${config.port}/swagger/`);
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log("Server dimatikan dengan aman");

    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main();
