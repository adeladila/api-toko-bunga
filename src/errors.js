
class AppError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.status = status;
    Error.captureStackTrace(this, this.constructor);
  }
}

class InvalidInputError extends AppError {
  constructor(message = "Input tidak valid") {
    super(message, "BAD_REQUEST", 400);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan") {
    super(message, "NOT_FOUND", 404);
  }
}

class ConflictError extends AppError {
  constructor(message = "Data sudah terdaftar") {
    super(message, "CONFLICT", 409);
  }
}

class ForbiddenError extends AppError {
  constructor(message = "Tidak memiliki akses") {
    super(message, "FORBIDDEN", 403);
  }
}

export {
  AppError,
  InvalidInputError,
  NotFoundError,
  ConflictError,
  ForbiddenError,
};
