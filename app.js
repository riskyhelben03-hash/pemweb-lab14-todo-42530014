const express = require("express");
const path = require("node:path");
const db = require("./config/database");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
const fail = (res, status, pesan) =>
  res.status(status).json({ sukses: false, pesan, data: null });
const ok = (res, pesan, data, status = 200) =>
  res.status(status).json({ sukses: true, pesan, data });

app.param("id", (req, res, next, id) => {
  if (!/^[1-9][0-9]*$/.test(id) || Number(id) > 2147483647)
    return fail(res, 400, "ID tidak valid.");
  req.taskId = Number(id);
  next();
});
async function find(id) {
  const [rows] = await db.execute("SELECT * FROM tasks WHERE id=?", [id]);
  return rows[0];
}
app.get("/api/tasks", async (req, res) => {
  const { q = "", status = "all" } = req.query;
  if (typeof q !== "string" || !["all", "active", "done"].includes(status))
    return fail(res, 400, "Filter tidak valid.");
  const where = [],
    values = [];
  if (q.trim()) {
    where.push("(title LIKE ? OR category LIKE ?)");
    const term = "%" + q.trim() + "%";
    values.push(term, term);
  }
  if (status !== "all") {
    where.push("is_done=?");
    values.push(Number(status === "done"));
  }
  const clause = where.length ? " WHERE " + where.join(" AND ") : "";
  const [data] = await db.execute(
    "SELECT * FROM tasks" +
      clause +
      " ORDER BY is_done, created_at DESC, id DESC",
    values,
  );
  const [[row]] = await db.execute(
    "SELECT COUNT(*) AS total, COALESCE(SUM(is_done),0) AS done FROM tasks",
  );
  const total = Number(row.total),
    done = Number(row.done);
  res.json({
    sukses: true,
    pesan: "Daftar tugas dimuat.",
    total: data.length,
    summary: { total, done, active: total - done },
    data,
  });
});
app.get("/api/tasks/:id", async (req, res) => {
  const task = await find(req.taskId);
  if (!task) return fail(res, 404, "Tugas tidak ditemukan.");
  ok(res, "Detail tugas dimuat.", task);
});

// Hanya nama kolom dari daftar tetap yang masuk ke SQL. Nilai memakai parameter.
function validate(req, res, next) {
  const b = req.body;
  if (!b || typeof b !== "object" || Array.isArray(b))
    return fail(res, 400, "Kirim objek JSON.");
  const fields = ["title", "category", "priority", "due_date", "is_done"];
  const keys = Object.keys(b);
  if (!keys.length || keys.some((k) => !fields.includes(k)))
    return fail(res, 400, "Kolom tidak valid.");
  if (req.method === "POST" || "title" in b) {
    if (
      typeof b.title !== "string" ||
      !b.title.trim() ||
      b.title.trim().length > 150
    )
      return fail(res, 400, "Judul wajib diisi, maksimal 150 karakter.");
    b.title = b.title.trim();
  }
  if (
    "category" in b &&
    !["Kuliah", "Praktikum", "Proyek UAS", "Pribadi"].includes(b.category)
  )
    return fail(res, 400, "Kategori tidak valid.");
  if ("priority" in b && !["Tinggi", "Sedang", "Rendah"].includes(b.priority))
    return fail(res, 400, "Prioritas tidak valid.");
  if ("is_done" in b) {
    if (![0, 1, true, false].includes(b.is_done))
      return fail(res, 400, "Status tidak valid.");
    b.is_done = Number(b.is_done);
  }
  if (b.due_date === "") b.due_date = null;
  const d = b.due_date;
  if (
    d != null &&
    (typeof d !== "string" ||
      !/^[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}$/.test(d) ||
      !Number.isFinite(Date.parse(d)) ||
      new Date(d).toISOString().slice(0, 10) !== d)
  )
    return fail(res, 400, "Tanggal tidak valid.");
  req.columns = fields.filter((k) => Object.hasOwn(b, k));
  next();
}
app.post("/api/tasks", validate, async (req, res) => {
  const {
    title,
    category = "Kuliah",
    priority = "Sedang",
    due_date = null,
    is_done = 0,
  } = req.body;
  const [result] = await db.execute(
    "INSERT INTO tasks(title,category,priority,due_date,is_done) VALUES (?,?,?,?,?)",
    [title, category, priority, due_date, is_done],
  );
  ok(res, "Tugas ditambahkan.", await find(result.insertId), 201);
});
app.put("/api/tasks/:id", validate, async (req, res) => {
  const sets = req.columns.map((k) => k + "=?").join(", ");
  const params = req.columns.map((k) => req.body[k]);
  await db.execute("UPDATE tasks SET " + sets + " WHERE id=?", [
    ...params,
    req.taskId,
  ]);
  const task = await find(req.taskId);
  if (!task) return fail(res, 404, "Tugas tidak ditemukan.");
  ok(res, "Tugas diperbarui.", task);
});
app.delete("/api/tasks/:id", async (req, res) => {
  const [result] = await db.execute("DELETE FROM tasks WHERE id=?", [
    req.taskId,
  ]);
  if (!result.affectedRows) return fail(res, 404, "Tugas tidak ditemukan.");
  ok(res, "Tugas dihapus.", { id: req.taskId });
});
app.use("/api", (req, res) => fail(res, 404, "Endpoint tidak ditemukan."));
app.use((err, req, res, next) => {
  if (err.status === 400) return fail(res, 400, "Format JSON tidak valid.");
  if (err.status === 413) return fail(res, 413, "Data terlalu besar.");
  console.error("Kesalahan server", err.code);
  fail(res, 500, "Gagal mengakses data. Periksa koneksi MySQL.");
});
const port = Number(process.env.PORT || 3000);
app.listen(port, () =>
  console.log("TaskFlow aktif di http://localhost:" + port),
);
