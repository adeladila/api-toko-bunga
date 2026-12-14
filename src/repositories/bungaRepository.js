import prisma from "../db.js";

// Kolom yang dikirim ke klien
const kolom = {
  id: true,
  user_id: true,
  nama: true,
  warna: true,
  harga: true,
  stok: true,
  deskripsi: true,
  foto: true,
};

// Mengubah Decimal menjadi Number
function mapRow(row) {
  if (!row) return row;

  return {
    ...row,
    harga: row.harga === null ? null : Number(row.harga),
  };
}

// Filter berdasarkan user dan nama bunga
function buildWhere(userId, q) {
  const where = { user_id: Number(userId) };

  if (q) {
    where.nama = {
      contains: q,
      mode: "insensitive",
    };
  }

  return where;
}

// Menambahkan bunga
async function create(data) {
  return mapRow(
    await prisma.bunga.create({
      data,
      select: kolom,
    })
  );
}

// Mengambil daftar bunga milik user
async function findAllByUser(userId, q, limit, offset) {
  const rows = await prisma.bunga.findMany({
    where: buildWhere(userId, q),
    orderBy: { id: "desc" },
    take: limit,
    skip: offset,
    select: kolom,
  });

  return rows.map(mapRow);
}

// Menghitung jumlah bunga milik user
async function countByUser(userId, q) {
  return prisma.bunga.count({
    where: buildWhere(userId, q),
  });
}

// Mencari bunga berdasarkan ID
async function findById(id) {
  return mapRow(
    await prisma.bunga.findUnique({
      where: { id: Number(id) },
      select: kolom,
    })
  );
}

// Memperbarui bunga
async function update(id, data) {
  return mapRow(
    await prisma.bunga.update({
      where: { id: Number(id) },
      data,
      select: kolom,
    })
  );
}

// Menghapus bunga
async function remove(id) {
  await prisma.bunga.delete({
    where: { id: Number(id) },
  });
}

export {
  create,
  findAllByUser,
  countByUser,
  findById,
  update,
  remove,
};