const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export class SessionExpiredError extends Error {
  constructor() {
    super("Session expired. Please login again.");
    this.name = "SessionExpiredError";
    this.isSessionExpired = true;
  }
}

export function getErrorText(data, fallback) {
  if (typeof data?.detail === "string" && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data?.detail) && data.detail.length > 0) {
    return data.detail.map((item) => item.msg || String(item)).join(", ");
  }
  return fallback;
}

async function apiFetch(
  path,
  { method = "GET", body, token, isForm = false, fallbackError = "Request failed" } = {}
) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let requestBody;
  if (body !== undefined) {
    if (isForm) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      requestBody = new URLSearchParams(body);
    } else {
      headers["Content-Type"] = "application/json";
      requestBody = JSON.stringify(body);
    }
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: requestBody,
    });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running.");
  }

  if (res.status === 401 && token) {
    throw new SessionExpiredError();
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    throw new Error(getErrorText(data, fallbackError));
  }

  return data;
}

// --- Public endpoints ---

export function fetchProducts() {
  return apiFetch("/products", { fallbackError: "Could not load products" });
}

export function fetchProductById(productId) {
  return apiFetch(`/products/${productId}`, { fallbackError: "Could not load product" });
}

export function loginUser(email, password) {
  return apiFetch("/login", {
    method: "POST",
    body: { username: email, password },
    isForm: true,
    fallbackError: "Login failed",
  });
}

export function registerUser(email, password, fullName = "") {
  return apiFetch("/register", {
    method: "POST",
    body: { email, password, full_name: fullName.trim() || null },
    fallbackError: "Registration failed",
  });
}

// --- Protected endpoints ---

export function fetchMe(token) {
  return apiFetch("/me", { token, fallbackError: "Could not load user profile" });
}

export function fetchCart(token) {
  return apiFetch("/cart", { token, fallbackError: "Could not load cart" });
}

export function addCartItem(token, productId, quantity = 1) {
  return apiFetch("/cart", {
    method: "POST",
    token,
    body: { product_id: productId, quantity },
    fallbackError: "Could not add to cart",
  });
}

export function updateCartItemQty(token, itemId, quantity) {
  return apiFetch(`/cart/${itemId}`, {
    method: "PATCH",
    token,
    body: { quantity },
    fallbackError: "Could not update cart item",
  });
}

export function removeCartItem(token, itemId) {
  return apiFetch(`/cart/${itemId}`, {
    method: "DELETE",
    token,
    fallbackError: "Could not remove item from cart",
  });
}

export function clearCartItems(token) {
  return apiFetch("/cart", {
    method: "DELETE",
    token,
    fallbackError: "Could not clear cart",
  });
}

export function fetchOrders(token) {
  return apiFetch("/orders", { token, fallbackError: "Could not load orders" });
}

export function checkoutOrder(token, checkoutData = {}) {
  return apiFetch("/orders/checkout", {
    method: "POST",
    token,
    body: checkoutData,
    fallbackError: "Checkout failed",
  });
}

// --- Admin endpoints ---

export function createProduct(token, productData) {
  return apiFetch("/products", {
    method: "POST",
    token,
    body: productData,
    fallbackError: "Could not add product",
  });
}

export function updateProduct(token, productId, productData) {
  return apiFetch(`/products/${productId}`, {
    method: "PUT",
    token,
    body: productData,
    fallbackError: "Could not update product",
  });
}

export function deleteProduct(token, productId, force = true) {
  return apiFetch(`/products/${productId}?force=${force}`, {
    method: "DELETE",
    token,
    fallbackError: "Could not delete product",
  });
}

export function seedDemoCatalog(token) {
  return apiFetch("/admin/seed-demo", {
    method: "POST",
    token,
    fallbackError: "Could not load sample catalog",
  });
}

export function fetchAdminOrders(token) {
  return apiFetch("/admin/orders", {
    token,
    fallbackError: "Could not load customer orders",
  });
}

export function updateAdminOrderStatus(token, orderId, status) {
  return apiFetch(`/admin/orders/${orderId}`, {
    method: "PATCH",
    token,
    body: { status },
    fallbackError: "Could not update order status",
  });
}
