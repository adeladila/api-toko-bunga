import * as bungaRepository from "../repositories/bungaRepository.js";
import { normalizePagination } from "../utils/pagination.js";
import { validate } from "../utils/validate.js";
import { NotFoundError, ForbiddenError } from "../errors.js";

// Aturan validasi sesuai schema.prisma
const aturan = {
  nama: { tipe: "teks", wajib: true, max: 100 },
  warna: { tipe: "teks", wajib: true, max: 30 },
  harga: { tipe: "angka", wajib: true, min: 0, max: 9999999999.99 },
  stok: { tipe: "bulat", wajib: true, min: 0 },
  deskripsi: { tipe: "teks", wajib: false },
  foto: { tipe: "teks", wajib: false },
};

async function list(userId, q, rawPage, rawLimit) {
  const { page, limit } = normalizePagination(rawPage, rawLimit);
  const offset = (page - 1) * limit;

  const data = await bungaRepository.findAllByUser(
    userId,
    q,
    limit,
    offset
  );

  const total = await bungaRepository.countByUser(userId, q);

  return { data, total, page, limit };
}

// Memastikan data bunga ada dan dimiliki user yang login.
async function authorizeOwner(userId, id) {
  const data = await bungaRepository.findById(id);

  if (!data) {
    throw new NotFoundError("Data bunga tidak ditemukan");
  }

  if (Number(data.user_id) !== Number(userId)) {
    throw new ForbiddenError("Anda bukan pemilik bunga ini");
  }

  return data;
}

async function create(userId, body) {
  const data = validate(body, aturan);

  return bungaRepository.create({
    ...data,
    user_id: Number(userId),
  });
}

async function update(userId, id, body) {
  await authorizeOwner(userId, id);

  const data = validate(body, aturan);
  if (!body.foto) {
    delete data.foto;
  }

  return bungaRepository.update(id, data);
}

async function remove(userId, id) {
  await authorizeOwner(userId, id);

  await bungaRepository.remove(id);
}

export {
  list,
  authorizeOwner,
  create,
  update,
  remove,
};