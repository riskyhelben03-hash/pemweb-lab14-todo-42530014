const $ = (selector) => document.querySelector(selector);
const form = $("#task-form"),
  list = $("#task-list"),
  dialog = $("dialog"),
  state = $("#state");
const api = "/api/tasks";
let filter = "all",
  editId = null,
  deleteId = null,
  latestRequestId = 0,
  searchTimer,
  toastTimer;
function element(tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = cls || "";
  return el;
}
function toast(message, error = false) {
  clearTimeout(toastTimer);
  const box = $("#toast");
  box.textContent = message;
  box.hidden = false;
  box.className = error ? "error" : "";
  toastTimer = setTimeout(() => (box.hidden = true), 3000);
}
function connection(online) {
  $("#api").textContent = online ? "API: Terhubung" : "API: Terputus";
  $("#api").className = online ? "online" : "error";
}
async function request(path = "", method = "GET", body) {
  const options = { method };
  if (body) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(api + path, options);
  } catch {
    connection(false);
    throw new Error("Tidak dapat terhubung ke server.");
  }
  const result = await res.json();
  if (!res.ok || !result.sukses)
    throw new Error(result.pesan || "Permintaan gagal.");
  return result;
}

// Gunakan tanggal lokal agar tenggat tidak bergeser saat mendekati tengah malam.
function renderTasks(tasks) {
  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  const fragment = document.createDocumentFragment();
  for (const task of tasks) {
    const item = element("li", "", "task");
    item.dataset.id = task.id;
    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = Boolean(task.is_done);
    check.setAttribute("aria-label", "Tandai selesai: " + task.title);
    item.classList.toggle("done", check.checked);
    const info = element("div", "", "info");
    const tags = element("div", "", "tags");
    tags.append(
      element("span", task.category),
      element(
        "span",
        task.priority,
        { Tinggi: "high", Sedang: "medium", Rendah: "low" }[task.priority],
      ),
    );
    if (task.due_date) {
      tags.append(element("span", "Tenggat: " + task.due_date));
      if (!check.checked && task.due_date < today) {
        item.classList.add("overdue");
        tags.append(element("span", "Terlambat", "late"));
      }
    }
    info.append(element("div", task.title, "title"), tags);
    const actions = element("div", "", "task-actions");
    actions.append(
      element("button", "Edit", "edit"),
      element("button", "Hapus", "delete"),
    );
    item.append(check, info, actions);
    fragment.append(item);
  }
  list.replaceChildren(fragment);
}
async function loadTasks() {
  const id = ++latestRequestId;
  state.hidden = false;
  state.className = "loading";
  state.replaceChildren();
  for (let i = 0; i < 3; i++) state.append(element("div", "", "skeleton-bar"));
  state.append(element("p", "Memuat tugas…"));
  list.replaceChildren();
  try {
    const params = new URLSearchParams({
      q: $("#search").value.trim(),
      status: filter,
    });
    const result = await request("?" + params);
    if (id !== latestRequestId) return;
    connection(true);
    for (const key of ["total", "active", "done"])
      $("#" + key).textContent = result.summary[key];
    const { total, done } = result.summary;
    $("#progress").textContent =
      (total ? Math.round((100 * done) / total) : 0) + "%";
    state.className = "";
    state.hidden = result.data.length > 0;
    state.textContent = state.hidden
      ? ""
      : "Tidak ada tugas yang cocok dengan pencarian atau filter ini.";
    renderTasks(result.data);
  } catch (err) {
    if (id !== latestRequestId) return;
    connection(false);
    state.className = "error";
    state.textContent = err.message;
    const retry = element("button", "Coba Lagi");
    retry.onclick = loadTasks;
    state.append(retry);
  }
}
const titleInput = form.elements.namedItem("title");
function titleError(message = "") {
  titleInput.setAttribute("aria-invalid", String(Boolean(message)));
  $("#title-error").textContent = message;
}
titleInput.oninput = () => titleError();
titleInput.oninvalid = (e) => {
  e.preventDefault();
  titleError("Judul tugas wajib diisi.");
  titleInput.focus();
};
function reset() {
  titleError();
  form.reset();
  editId = null;
  $("#form-title").textContent = "Tambah Tugas Baru";
  $("#save").textContent = "Simpan Tugas";
  $("#cancel").hidden = true;
}
$("#cancel").onclick = reset;
form.onsubmit = async (event) => {
  event.preventDefault();
  if ($("#save").disabled) return;
  const data = Object.fromEntries(new FormData(form));
  if (!data.title.trim()) {
    titleError("Judul tugas wajib diisi.");
    titleInput.focus();
    return;
  }
  $("#save").disabled = true;
  $("#cancel").disabled = true;
  try {
    const result = await request(
      editId ? "/" + editId : "",
      editId ? "PUT" : "POST",
      data,
    );
    reset();
    $("#search").value = "";
    setFilter("all");
    toast(result.pesan);
    await loadTasks();
  } catch (err) {
    toast(err.message, true);
  } finally {
    $("#save").disabled = false;
    $("#cancel").disabled = false;
  }
};

// Delegasi aksi pada daftar tetap berlaku sesudah DOM dibuat ulang.
list.onclick = async (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const item = button.closest("li");
  const id = item.dataset.id;
  if (button.matches(".delete")) {
    deleteId = id;
    $("#target").textContent = item.querySelector(".title").textContent;
    dialog.showModal();
    return;
  }
  button.disabled = true;
  try {
    const { data } = await request("/" + id);
    if (!item.isConnected) return;
    titleError();
    editId = id;
    for (const key of ["title", "category", "priority", "due_date"])
      form.elements.namedItem(key).value = data[key] ?? "";
    $("#form-title").textContent = "Edit Tugas";
    $("#save").textContent = "Simpan Perubahan";
    $("#cancel").hidden = false;
    form.elements.namedItem("title").focus();
  } catch (err) {
    toast(err.message, true);
  } finally {
    button.disabled = false;
  }
};
list.onchange = async (event) => {
  const check = event.target;
  if (!check.matches("input[type=checkbox]")) return;
  check.disabled = true;
  try {
    const result = await request("/" + check.closest("li").dataset.id, "PUT", {
      is_done: check.checked,
    });
    toast(result.pesan);
    await loadTasks();
  } catch (err) {
    check.checked = !check.checked;
    toast(err.message, true);
  } finally {
    check.disabled = false;
  }
};
$("#back").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    dialog.close();
};
$("#remove").onclick = async () => {
  const id = deleteId;
  $("#remove").disabled = true;
  try {
    const result = await request("/" + id, "DELETE");
    if (editId === id) reset();
    dialog.close();
    toast(result.pesan);
    await loadTasks();
  } catch (err) {
    dialog.close();
    toast(err.message, true);
  } finally {
    $("#remove").disabled = false;
  }
};
function setFilter(value) {
  filter = value;
  document
    .querySelectorAll("nav button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.status === filter)),
    );
}
$("nav").onclick = (e) => {
  const btn = e.target.closest("button");
  if (btn) {
    setFilter(btn.dataset.status);
    loadTasks();
  }
};
$("#search").oninput = () => {
  clearTimeout(searchTimer);
  latestRequestId++;
  searchTimer = setTimeout(loadTasks, 300);
};
loadTasks();
