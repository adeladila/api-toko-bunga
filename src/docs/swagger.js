function jsonBody(properties) {
  return {
    required: true,
    content: {
      "application/json": {
        schema: {
          type: "object",
          required: Object.keys(properties),
          properties,
        },
      },
    },
  };
}

function bungaMultipartBody(requiredFields) {
  return {
    required: true,
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          required: requiredFields,
          properties: {
            nama: {
              type: "string",
              maxLength: 100,
              example: "Mawar Merah Gemoy",
            },
            warna: {
              type: "string",
              maxLength: 30,
              example: "Merah",
            },
            harga: {
              type: "number",
              example: 25000,
            },
            stok: {
              type: "integer",
              example: 10,
            },
            deskripsi: {
              type: "string",
              example: "Bunga mawar merah segar semerbak",
            },
            foto: {
              type: "string",
              format: "binary",
              description: "File foto bunga (JPG/PNG/WEBP)",
            },
          },
        },
      },
    },
  };
}

function sukses(description, data) {
  return {
    description,
    content: {
      "application/json": {
        example: { data },
      },
    },
  };
}

function gagal(message, code) {
  return {
    description: message,
    content: {
      "application/json": {
        example: {
          error: { message, code },
        },
      },
    },
  };
}

const nama = {
  type: "string",
  maxLength: 100,
  example: "Rangga Gemas",
};

const email = {
  type: "string",
  format: "email",
  maxLength: 150,
  example: "rangga@gmail.com",
};

const password = {
  type: "string",
  format: "password",
  minLength: 6,
  example: "rahasia123",
};

const user = {
  id: 1,
  nama: "Rangga Gemas",
  email: "rangga@gmail.com",
};

const bunga = {
  id: 1,
  user_id: 1,
  nama: "Mawar Merah Gemoy",
  warna: "Merah",
  harga: 25000,
  stok: 10,
  deskripsi: "Bunga mawar merah segar semerbak",
  foto: "/uploads/mawar-merah.jpg",
};

const butuhToken = [{ bearerAuth: [] }];
const tokenSalah = gagal("Token tidak valid", "UNAUTHORIZED");

export default {
  openapi: "3.0.3",

  info: {
    title: "API Kebun Bunga Gemoy 🌸",
    version: "1.0.0",
    description:
      "Dokumentasi REST API Kebun Bunga Gemoy. Urutan pengujian: register, login, salin token, klik Authorize, tempel token, lalu coba endpoint profil dan bunga.",
  },

  servers: [{ url: "/api" }],

  tags: [
    { name: "Auth", description: "Daftar dan masuk akun" },
    { name: "Profil", description: "Pengelolaan profil pengguna" },
    { name: "Bunga", description: "Pengelolaan data & foto bunga" },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },

  paths: {
    // AUTH
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Daftar akun baru",
        requestBody: jsonBody({ nama, email, password }),
        responses: {
          201: sukses("Akun berhasil dibuat", user),
          400: gagal("Nama, email, dan password wajib diisi", "BAD_REQUEST"),
          409: gagal("Email sudah terdaftar", "CONFLICT"),
        },
      },
    },

    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Masuk dan mendapatkan token",
        requestBody: jsonBody({ email, password }),
        responses: {
          200: sukses("Berhasil masuk", {
            token: "eyJhbGciOiJIUzI1NiIs...",
            user,
          }),
          401: gagal("Email atau password salah", "UNAUTHORIZED"),
          429: gagal("Terlalu banyak percobaan login", "TOO_MANY_REQUESTS"),
        },
      },
    },

    // PROFILE
    "/profile": {
      get: {
        tags: ["Profil"],
        summary: "Lihat profil sendiri",
        security: butuhToken,
        responses: {
          200: sukses("Data profil", user),
          401: tokenSalah,
        },
      },

      put: {
        tags: ["Profil"],
        summary: "Ubah nama dan email",
        security: butuhToken,
        requestBody: jsonBody({ nama, email }),
        responses: {
          200: sukses("Profil berhasil diubah", {
            message: "Profil berhasil diperbarui",
          }),
          400: gagal("Nama dan email wajib diisi", "BAD_REQUEST"),
          401: tokenSalah,
          409: gagal("Email sudah terdaftar", "CONFLICT"),
        },
      },
    },

    "/profile/password": {
      put: {
        tags: ["Profil"],
        summary: "Ubah password",
        security: butuhToken,
        requestBody: jsonBody({
          password_lama: password,
          password_baru: {
            ...password,
            example: "rahasiabaru456",
          },
        }),
        responses: {
          200: sukses("Password berhasil diubah", {
            message: "Password berhasil diperbarui",
          }),
          400: gagal(
            "Password lama salah atau password baru terlalu pendek",
            "BAD_REQUEST"
          ),
          401: tokenSalah,
        },
      },
    },

    // BUNGA
    "/bunga": {
      get: {
        tags: ["Bunga"],
        summary: "Menampilkan daftar bunga milik pengguna",
        security: butuhToken,
        parameters: [
          {
            name: "q",
            in: "query",
            schema: { type: "string" },
            description: "Pencarian berdasarkan nama bunga",
          },
          {
            name: "page",
            in: "query",
            schema: { type: "integer", example: 1 },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", example: 10 },
          },
        ],
        responses: {
          200: sukses("Berhasil mengambil data bunga", [bunga]),
          401: tokenSalah,
        },
      },

      post: {
        tags: ["Bunga"],
        summary: "Menambahkan bunga baru (dengan upload foto)",
        security: butuhToken,
        requestBody: bungaMultipartBody(["nama", "warna", "harga", "stok"]),
        responses: {
          201: sukses("Bunga berhasil ditambahkan", bunga),
          400: gagal("Data bunga tidak valid", "BAD_REQUEST"),
          401: tokenSalah,
        },
      },
    },

    "/bunga/{id}": {
      get: {
        tags: ["Bunga"],
        summary: "Melihat detail bunga",
        security: butuhToken,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: sukses("Detail bunga", bunga),
          401: tokenSalah,
          404: gagal("Data bunga tidak ditemukan", "NOT_FOUND"),
          403: gagal("Anda bukan pemilik bunga ini", "FORBIDDEN"),
        },
      },

      put: {
        tags: ["Bunga"],
        summary: "Mengubah data bunga (opsional ganti foto)",
        security: butuhToken,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: bungaMultipartBody([]),
        responses: {
          200: sukses("Bunga berhasil diperbarui", bunga),
          400: gagal("Data bunga tidak valid", "BAD_REQUEST"),
          401: tokenSalah,
          403: gagal("Anda bukan pemilik bunga ini", "FORBIDDEN"),
          404: gagal("Data bunga tidak ditemukan", "NOT_FOUND"),
        },
      },

      delete: {
        tags: ["Bunga"],
        summary: "Menghapus data bunga",
        security: butuhToken,
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: sukses("Bunga berhasil dihapus", {
            message: "Data bunga berhasil dihapus",
          }),
          401: tokenSalah,
          403: gagal("Anda bukan pemilik bunga ini", "FORBIDDEN"),
          404: gagal("Data bunga tidak ditemukan", "NOT_FOUND"),
        },
      },
    },
  },
};