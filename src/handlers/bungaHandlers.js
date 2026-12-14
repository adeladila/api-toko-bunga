import * as bungaService from "../services/bungaService.js";
import { ok, paginated } from "../utils/response.js";
import { parseId } from "../utils/validate.js";

function parseBungaBody(req) {
  const payload = { ...req.body };

  if (payload.harga !== undefined && payload.harga !== "") {
    payload.harga = Number(payload.harga);
  }
  if (payload.stok !== undefined && payload.stok !== "") {
    payload.stok = Number(payload.stok);
  }
  if (req.file) {
    payload.foto = `/uploads/${req.file.filename}`;
  }

  return payload;
}

async function list(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : "";

    const { data, total, page, limit } = await bungaService.list(
      req.userId,
      q,
      req.query.page,
      req.query.limit
    );

    paginated(res, 200, data, page, limit, total);
  } catch (err) {
    next(err);
  }
}

async function detail(req, res, next) {
  try {
    ok(
      res,
      200,
      await bungaService.authorizeOwner(
        req.userId,
        parseId(req.params.id)
      )
    );
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const payload = parseBungaBody(req);
    ok(res, 201, await bungaService.create(req.userId, payload));
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const payload = parseBungaBody(req);
    ok(
      res,
      200,
      await bungaService.update(
        req.userId,
        parseId(req.params.id),
        payload
      )
    );
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await bungaService.remove(req.userId, parseId(req.params.id));

    ok(res, 200, { message: "Data bunga berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}

export { list, detail, create, update, remove };