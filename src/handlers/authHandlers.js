
import * as authService from "../services/authService.js";
import { ok } from "../utils/response.js";
import {
  AppError,
  InvalidInputError,
  NotFoundError,
} from "../errors.js";

async function register(req, res, next) {
  try {
    const { nama, email, password } = req.body;
    const user = await authService.register(nama, email, password);
    ok(res, 201, user);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    ok(res, 200, result);
  } catch (err) {
    if (err instanceof NotFoundError || err instanceof InvalidInputError) {
      return next(
        new AppError(
          "Email atau password salah",
          "UNAUTHORIZED",
          401
        )
      );
    }

    next(err);
  }
}

async function profile(req, res, next) {
  try {
    const user = await authService.profile(req.userId);
    ok(res, 200, user);
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { nama, email } = req.body;
    await authService.updateProfile(req.userId, nama, email);

    ok(res, 200, {
      message: "Profil berhasil diperbarui",
    });
  } catch (err) {
    next(err);
  }
}

async function updatePassword(req, res, next) {
  try {
    const { password_lama, password_baru } = req.body;

    await authService.updatePassword(
      req.userId,
      password_lama,
      password_baru
    );

    ok(res, 200, {
      message: "Password berhasil diperbarui",
    });
  } catch (err) {
    next(err);
  }
}

export { register, login, profile, updateProfile, updatePassword };
