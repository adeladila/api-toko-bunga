
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config.js";
import * as userRepository from "../repositories/userRepository.js";
import {
  InvalidInputError,
  ConflictError,
  NotFoundError,
} from "../errors.js";

function toSafeUser(user) {
  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
  };
}

const MAKS_NAMA = 100;
const MAKS_EMAIL = 150;

function isText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPassword(value) {
  return typeof value === "string" && value.length >= 6;
}

function checkLength(nama, email) {
  if (nama.length > MAKS_NAMA || email.length > MAKS_EMAIL) {
    throw new InvalidInputError(
      "Nama maksimal 100 karakter dan email maksimal 150 karakter"
    );
  }
}

function toEmailConflict(err) {
  return err.code === "P2002"
    ? new ConflictError("Email sudah terdaftar")
    : err;
}

// REGISTER
async function register(nama, email, password) {
  if (!isText(nama) || !isText(email) || !isPassword(password)) {
    throw new InvalidInputError(
      "Nama, email, dan password minimal 6 karakter wajib diisi"
    );
  }

  nama = nama.trim();
  email = email.trim();

  checkLength(nama, email);

  const existing = await userRepository.findByEmail(email);

  if (existing) {
    throw new ConflictError("Email sudah terdaftar");
  }

  const hashed = await bcrypt.hash(password, 10);

  try {
    const user = await userRepository.create({
      nama,
      email,
      password: hashed,
    });

    return toSafeUser(user);
  } catch (err) {
    throw toEmailConflict(err);
  }
}

// LOGIN
async function login(email, password) {
  if (!isText(email) || !isText(password)) {
    throw new InvalidInputError("Email atau password salah");
  }

  const user = await userRepository.findByEmail(email.trim());

  if (!user) {
    throw new InvalidInputError("Email atau password salah");
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    throw new InvalidInputError("Email atau password salah");
  }

  const token = generateToken(user.id);

  return {
    token,
    user: toSafeUser(user),
  };
}

// PROFILE
async function profile(userId) {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new NotFoundError("Pengguna tidak ditemukan");
  }

  return toSafeUser(user);
}

// UPDATE PROFILE
async function updateProfile(userId, nama, email) {
  if (!isText(nama) || !isText(email)) {
    throw new InvalidInputError("Nama dan email wajib diisi");
  }

  nama = nama.trim();
  email = email.trim();

  checkLength(nama, email);

  try {
    return await userRepository.updateProfile(userId, nama, email);
  } catch (err) {
    throw toEmailConflict(err);
  }
}

// UPDATE PASSWORD
async function updatePassword(userId, passwordLama, passwordBaru) {
  const user = await userRepository.findById(userId);

  if (!user) {
    throw new NotFoundError("Pengguna tidak ditemukan");
  }

  const pesan = "Password lama salah atau password baru minimal 6 karakter";

  if (!isText(passwordLama)) {
    throw new InvalidInputError(pesan);
  }

  const match = await bcrypt.compare(passwordLama, user.password);

  if (!match) {
    throw new InvalidInputError(pesan);
  }

  if (!isPassword(passwordBaru)) {
    throw new InvalidInputError(pesan);
  }

  const hashed = await bcrypt.hash(passwordBaru, 10);

  await userRepository.updatePassword(userId, hashed);
}

// GENERATE TOKEN
function generateToken(userId) {
  return jwt.sign(
    { sub: String(userId) },
    config.jwtSecret,
    {
      algorithm: "HS256",
      expiresIn: "24h",
    }
  );
}

export {
  register,
  login,
  profile,
  updateProfile,
  updatePassword,
};
