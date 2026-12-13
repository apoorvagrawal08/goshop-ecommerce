import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  addCartItem,
  checkoutOrder,
  clearCartItems,
  fetchCart,
  fetchMe,
  fetchOrders,
  fetchProducts,
  removeCartItem,
  updateCartItemQty,
} from "../api/client";
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, formatPrice } from "../utils/format";

const AuthCartContext = createContext(null);

export function AuthCartProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [alert, setAlert] = useState(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => {
    setVersion((v) => v + 1);
  }, []);

  const clearAlert = useCallback(() => setAlert(null), []);
  const showError = useCallback((text) => setAlert({ type: "error", text }), []);
  const showSuccess = useCallback((text) => setAlert({ type: "success", text }), []);

  useEffect(() => {
    if (!alert || alert.type !== "success") return;
    const timer = setTimeout(() => setAlert(null), 4500);
    return () => clearTimeout(timer);
  }, [alert]);

  const logout = useCallback((expiredText = "") => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCart([]);
    setOrders([]);
    setIsCartOpen(false);
    if (expiredText) {
      setAlert({ type: "error", text: expiredText });
    } else {
      setAlert(null);
    }
  }, []);

  const handleApiError = useCallback(
    (err, fallback = "Something went wrong") => {
      if (err?.isSessionExpired) {
        logout("Session expired. Please login again.");
        return true;
      }
      showError(err?.message || fallback);
      return false;
    },
    [logout, showError]
  );

  const loginWithToken = useCallback((newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setAlert(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        const data = await fetchProducts();
        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          showError(err.message || "Could not load products");
        }
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [version, showError]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    async function loadMe() {
      try {
        const data = await fetchMe(token);
        if (!cancelled) {
          setUser(data);
        }
      } catch (err) {
        if (!cancelled) {
          handleApiError(err, "Could not verify session");
        }
      }
    }

    loadMe();
    return () => {
      cancelled = true;
    };
  }, [token, handleApiError]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    async function loadPrivateData() {
      try {
        const [cartData, ordersData] = await Promise.all([
          fetchCart(token),
          fetchOrders(token),
        ]);
        if (!cancelled) {
          setCart(Array.isArray(cartData) ? cartData : []);
          setOrders(Array.isArray(ordersData) ? ordersData : []);
        }
      } catch (err) {
        if (!cancelled) {
          handleApiError(err, "Could not load your account data");
        }
      }
    }

    loadPrivateData();
    return () => {
      cancelled = true;
    };
  }, [token, version, handleApiError]);

  async function addToCart(productId, quantity = 1, { openDrawer = true } = {}) {
    if (!token) {
      showError("Please sign in to add items to your cart.");
      return false;
    }
    clearAlert();
    try {
      await addCartItem(token, productId, quantity);
      showSuccess("Added to your bag.");
      if (openDrawer) setIsCartOpen(true);
      reload();
      return true;
    } catch (err) {
      handleApiError(err, "Could not add to cart");
      return false;
    }
  }

  async function updateCartQuantity(itemId, newQuantity) {
    if (!token) return false;
    clearAlert();
    try {
      if (newQuantity <= 0) {
        await removeCartItem(token, itemId);
      } else {
        await updateCartItemQty(token, itemId, newQuantity);
      }
      reload();
      return true;
    } catch (err) {
      handleApiError(err, "Could not update quantity");
      return false;
    }
  }

  async function removeFromCart(itemId) {
    if (!token) return false;
    clearAlert();
    try {
      await removeCartItem(token, itemId);
      reload();
      return true;
    } catch (err) {
      handleApiError(err, "Could not remove item from cart");
      return false;
    }
  }

  async function clearCart() {
    if (!token) return false;
    clearAlert();
    try {
      await clearCartItems(token);
      reload();
      return true;
    } catch (err) {
      handleApiError(err, "Could not clear cart");
      return false;
    }
  }

  async function checkout(checkoutData = {}) {
    if (!token) return null;
    clearAlert();
    try {
      const order = await checkoutOrder(token, checkoutData);
      showSuccess(`Order #${order.id} confirmed! Total: ${formatPrice(order.total)}`);
      setIsCartOpen(false);
      reload();
      return order;
    } catch (err) {
      handleApiError(err, "Checkout failed");
      return null;
    }
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.quantity * item.product.price,
    0
  );
  const shippingFee =
    cartSubtotal === 0 || cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const cartGrandTotal = cartSubtotal + shippingFee;

  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((p) => (p.category && p.category.trim()) || "General"))
    ),
  ];

  const value = {
    token,
    user,
    products,
    productsLoading,
    cart,
    cartCount,
    cartTotal: cartSubtotal,
    cartSubtotal,
    shippingFee,
    cartGrandTotal,
    orders,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
    isCartOpen,
    setIsCartOpen,
    alert,
    clearAlert,
    showError,
    showSuccess,
    loginWithToken,
    logout,
    reload,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    checkout,
    handleApiError,
  };

  return (
    <AuthCartContext.Provider value={value}>{children}</AuthCartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuthCart() {
  const ctx = useContext(AuthCartContext);
  if (!ctx) {
    throw new Error("useAuthCart must be used inside AuthCartProvider");
  }
  return ctx;
}
