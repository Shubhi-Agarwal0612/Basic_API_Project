// Dashboard logic: full CRUD against the FastAPI backend.

(function () {
  // --- Guard: redirect to login if no username present ---
  const username = sessionStorage.getItem("username");
  if (!username) {
    window.location.href = "index.html";
    return;
  }

  // --- Element refs ---
  const el = (id) => document.getElementById(id);
  const tableBody = el("tableBody");
  const emptyState = el("emptyState");
  const toast = el("toast");
  const formTitle = el("formTitle");
  const editingBanner = el("editingBanner");

  el("who").textContent = "@" + username;

  // --- Helpers ---
  function showToast(message, isError) {
    toast.textContent = message;
    toast.className = isError ? "show error" : "show";
    setTimeout(() => (toast.className = ""), 2400);
  }

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function money(value) {
    return "₹" + Number(value || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    });
  }

  async function api(path, options) {
    const res = await fetch(API_BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) {
      let detail = res.statusText;
      try { detail = (await res.json()).detail || detail; } catch (_) {}
      throw new Error(detail);
    }
    return res.status === 204 ? null : res.json();
  }

  // --- Read / list ---
  async function loadItems() {
    const q = el("search").value.trim();
    const path = q ? `/api/items?search=${encodeURIComponent(q)}` : "/api/items";
    try {
      const items = await api(path);
      render(items);
    } catch (err) {
      showToast("Could not load items: " + err.message, true);
      tableBody.innerHTML = "";
      emptyState.style.display = "block";
    }
  }

  function render(items) {
    tableBody.innerHTML = "";
    if (!items.length) {
      emptyState.style.display = "block";
      return;
    }
    emptyState.style.display = "none";

    for (const item of items) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="price">${item.id}</td>
        <td>
          <div class="cell-name">${escapeHtml(item.name)}</div>
          ${item.description ? `<div class="cell-desc">${escapeHtml(item.description)}</div>` : ""}
        </td>
        <td>${item.category ? `<span class="tag">${escapeHtml(item.category)}</span>` : "—"}</td>
        <td class="price">${item.quantity}</td>
        <td class="price">${money(item.price)}</td>
        <td>
          <div class="row-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${item.id}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del="${item.id}">Delete</button>
          </div>
        </td>`;
      tableBody.appendChild(tr);
    }

    // Wire up row buttons.
    tableBody.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => startEdit(Number(b.dataset.edit)))
    );
    tableBody.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => removeItem(Number(b.dataset.del)))
    );
  }

  // --- Form handling ---
  function readForm() {
    return {
      name: el("name").value.trim(),
      category: el("category").value.trim() || null,
      quantity: parseInt(el("quantity").value, 10) || 0,
      price: parseFloat(el("price").value) || 0,
      description: el("description").value.trim() || null,
    };
  }

  function resetForm() {
    el("itemId").value = "";
    el("name").value = "";
    el("category").value = "";
    el("quantity").value = "0";
    el("price").value = "0";
    el("description").value = "";
    formTitle.textContent = "Add item";
    editingBanner.className = "editing-banner";
    el("saveBtn").textContent = "Save item";
  }

  async function startEdit(id) {
    try {
      const item = await api(`/api/items/${id}`);
      el("itemId").value = item.id;
      el("name").value = item.name;
      el("category").value = item.category || "";
      el("quantity").value = item.quantity;
      el("price").value = item.price;
      el("description").value = item.description || "";
      formTitle.textContent = "Edit item";
      editingBanner.textContent = `Editing item #${item.id}`;
      editingBanner.className = "editing-banner show";
      el("saveBtn").textContent = "Update item";
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast("Could not load item: " + err.message, true);
    }
  }

  // --- Create / Update ---
  async function saveItem() {
    const data = readForm();
    if (!data.name) {
      showToast("Name is required", true);
      el("name").focus();
      return;
    }
    const id = el("itemId").value;
    try {
      if (id) {
        await api(`/api/items/${id}`, { method: "PUT", body: JSON.stringify(data) });
        showToast("Item updated");
      } else {
        await api("/api/items", { method: "POST", body: JSON.stringify(data) });
        showToast("Item created");
      }
      resetForm();
      loadItems();
    } catch (err) {
      showToast("Save failed: " + err.message, true);
    }
  }

  // --- Delete ---
  async function removeItem(id) {
    if (!confirm(`Delete item #${id}? This cannot be undone.`)) return;
    try {
      await api(`/api/items/${id}`, { method: "DELETE" });
      showToast("Item deleted");
      // If we were editing the deleted row, reset the form.
      if (el("itemId").value === String(id)) resetForm();
      loadItems();
    } catch (err) {
      showToast("Delete failed: " + err.message, true);
    }
  }

  // --- Events ---
  el("saveBtn").addEventListener("click", saveItem);
  el("resetBtn").addEventListener("click", resetForm);
  el("refreshBtn").addEventListener("click", loadItems);
  el("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("username");
    window.location.href = "index.html";
  });

  let searchTimer;
  el("search").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadItems, 250);
  });

  // --- Init ---
  loadItems();
})();
