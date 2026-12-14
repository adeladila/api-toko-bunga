
-- AlterTable: Update users
ALTER TABLE "users"
DROP CONSTRAINT "users_pkey",
DROP COLUMN "id",
ADD COLUMN "alamat" TEXT,
ADD COLUMN "id_user" SERIAL NOT NULL,
ADD COLUMN "no_hp" VARCHAR(20),
ADD COLUMN "role" VARCHAR(20) NOT NULL DEFAULT 'user',
ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id_user");

-- CreateTable: bunga
CREATE TABLE "bunga" (
    "id_bunga" SERIAL NOT NULL,
    "nama_bunga" VARCHAR(100) NOT NULL,
    "jenis_bunga" VARCHAR(100) NOT NULL,
    "deskripsi" TEXT,
    "harga" DECIMAL(12,2) NOT NULL,
    "stok" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bunga_pkey" PRIMARY KEY ("id_bunga")
);
