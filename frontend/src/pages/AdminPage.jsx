import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  createProduct,
  deleteProduct,
  fetchAdminOrders,
  seedDemoCatalog,
  updateAdminOrderStatus,
  updateProduct,
} from "../api/client";
import { EditIcon, PlusIcon, SparklesIcon, TrashIcon } from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import { useAuthCart } from "../context/AuthCartContext";
import { formatDate, formatPrice, getOrderStatusStyle } from "../utils/format";

const EMPTY_FORM = {
  name: "",
  category: "Electronics",
  price: "",
  stock: "",
  rating: "4.6",
  image_url: "",
  description: "",
  featured: false,
};

const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

function AdminPage() {
  const {
    token,
    user,
    products,
    reload,
    showSuccess,
    showError,
    handleApiError,
  } = useAuthCart();

  const [activeTab, setActiveTab] = useState("products");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [adminOrders, setAdminOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(Boolean(token && user?.is_admin));

  useEffect(() => {
    if (!token || !user?.is_admin) return;
    let cancelled = false;

    fetchAdminOrders(token)
      .then((data) => {
        if (!cancelled) {
          setAdminOrders(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          handleApiError(err, "Could not load orders");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, user?.is_admin, handleApiError]);

  if (!token || !user?.is_admin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-950">
          Admin access required
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Sign in with an administrator account to manage inventory and customer orders.
        </p>
        <Link
          to={token ? "/" : "/login"}
          className="mt-6 inline-flex rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white"
        >
          {token ? "Return to Storefront" : "Sign in"}
        </Link>
      </div>
    );
  }

  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalRevenue = adminOrders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "General",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 0),
      rating: String(product.rating ?? 4.5),
      image_url: product.image_url || "",
      description: product.description || "",
      featured: Boolean(product.featured),
    });
    setActiveTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      category: form.category.trim() || "General",
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating) || 4.5,
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
      featured: Boolean(form.featured),
    };

    try {
      if (editingId) {
        const updated = await updateProduct(token, editingId, payload);
        showSuccess(`Updated "${updated.name}"`);
      } else {
        const created = await createProduct(token, payload);
        showSuccess(`Added "${created.name}" to catalog`);
      }
      resetForm();
      reload();
    } catch (err) {
      handleApiError(err, "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteProduct(token, product.id);
      showSuccess(`Deleted "${product.name}"`);
      if (editingId === product.id) resetForm();
      reload();
    } catch (err) {
      showError(err.message || "Could not delete product");
    }
  }

  async function handleSeedDemo() {
    setSeeding(true);
    try {
      const added = await seedDemoCatalog(token);
      if (Array.isArray(added) && added.length > 0) {
        showSuccess(`Added ${added.length} sample products to your store.`);
      } else {
        showSuccess("Sample catalog products are already loaded.");
      }
      reload();
    } catch (err) {
      handleApiError(err, "Could not load sample catalog");
    } finally {
      setSeeding(false);
    }
  }

  async function handleOrderStatusChange(orderId, newStatus) {
    try {
      const updated = await updateAdminOrderStatus(token, orderId, newStatus);
      setAdminOrders((prev) =>
        prev.map((order) => (order.id === orderId ? updated : order))
      );
      showSuccess(`Order #${orderId} updated to ${newStatus}`);
      reload();
    } catch (err) {
      handleApiError(err, "Could not update order status");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
            Store Operations
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-slate-950">
            Admin Dashboard
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSeedDemo}
          disabled={seeding}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:border-emerald-600 hover:text-emerald-700 disabled:opacity-60"
        >
          <SparklesIcon className="h-4 w-4 text-emerald-600" />
          {seeding ? "Loading Catalog..." : "Load Sample Catalog"}
        </button>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Catalog Products</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-slate-950">
            {products.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Low / Out of Stock</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-amber-600">
            {lowStockCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Total Orders</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-slate-950">
            {adminOrders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">Gross Revenue</p>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
            {formatPrice(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-2 overflow-x-auto border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "products"
              ? "border-slate-950 text-slate-950"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Products Inventory ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "orders"
              ? "border-slate-950 text-slate-950"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Customer Orders ({adminOrders.length})
        </button>
      </div>

      {activeTab === "products" ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Product Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-950">
                  {editingId ? `Edit Product #${editingId}` : "Add New Product"}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Studio ANC Wireless Headphones"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Category
                    </label>
                    <input
                      type="text"
                      required
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="Audio"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Rating (0–5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="5"
                      value={form.rating}
                      onChange={(e) => setForm({ ...form, rating: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="2999"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      placeholder="25"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Image URL (optional)
                  </label>
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Key features, materials, and specifications..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                  />
                  Mark as Featured product
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] py-3 text-sm font-bold text-white transition hover:bg-[#E95738] disabled:opacity-60"
                >
                  <PlusIcon className="h-4 w-4" />
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </div>
            </form>
          </div>

          {/* Inventory List */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-6 py-4">
                <h2 className="font-display text-base font-bold text-slate-950">
                  Product Catalog
                </h2>
              </div>

              {products.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No products yet. Add one on the left or click &ldquo;Load Sample Catalog&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <li
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/70"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                          <ProductArtwork product={p} className="h-full w-full" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-slate-950">
                              {p.name}
                            </p>
                            {p.featured && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                Featured
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {p.category || "General"} · {formatPrice(p.price)} ·{" "}
                            <span
                              className={
                                p.stock === 0
                                  ? "font-semibold text-rose-600"
                                  : p.stock <= 5
                                  ? "font-semibold text-amber-600"
                                  : ""
                              }
                            >
                              {p.stock} in stock
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          <EditIcon className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Orders Tab */
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {ordersLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading customer orders...
            </div>
          ) : adminOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No customer orders have been placed yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {adminOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-base font-bold text-slate-950">
                        Order #{order.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDate(order.created_at)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Customer:{" "}
                      <span className="font-semibold text-slate-900">
                        {order.user?.full_name || order.user?.email || "Customer"}
                      </span>
                      {order.user?.email && order.user?.full_name
                        ? ` (${order.user.email})`
                        : ""}
                      {" · "}
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                      {" · "}
                      {order.payment_method || "Card"}
                    </p>
                    {order.shipping_address && (
                      <p className="text-xs text-slate-500">
                        {order.shipping_address}
                        {order.shipping_city ? `, ${order.shipping_city}` : ""}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-display text-lg font-extrabold text-slate-950">
                      {formatPrice(order.total)}
                    </span>

                    <select
                      value={order.status}
                      onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                      aria-label={`Status for order ${order.id}`}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-emerald-600 focus:outline-none"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminPage;
