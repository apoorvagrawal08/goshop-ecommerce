import { Link, useNavigate } from "react-router-dom";
import { useAuthCart } from "../context/AuthCartContext";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "../utils/format";
import { ArrowRightIcon, MinusIcon, PlusIcon, ShoppingBagIcon, TrashIcon, XIcon } from "./Icons";
import ProductArtwork from "./ProductArtwork";

function CartDrawer() {
  const {
    token,
    cart,
    cartCount,
    cartSubtotal,
    shippingFee,
    cartGrandTotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useAuthCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const shippingProgress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  function goTo(path) {
    setIsCartOpen(false);
    navigate(path);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#252525]/40 transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8E5DF] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBagIcon className="h-5 w-5 text-[#FF6B4A]" />
            <h2 className="font-display text-lg font-bold text-[#252525]">
              Your Cart <span className="text-sm font-medium text-[#737373]">({cartCount})</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {token && cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              aria-label="Close cart menu"
              className="rounded-lg p-1.5 text-[#737373] transition hover:bg-[#FAF9F6] hover:text-[#252525]"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Free shipping progress */}
        {token && cart.length > 0 && (
          <div className="border-b border-[#E8E5DF] bg-[#FAF9F6] px-6 py-3">
            <p className="text-xs font-medium text-[#252525]">
              {remainingForFreeShipping === 0 ? (
                <span className="font-semibold text-emerald-700">
                  You unlocked free express shipping!
                </span>
              ) : (
                <>
                  Add <span className="font-semibold text-[#252525]">{formatPrice(remainingForFreeShipping)}</span> more for free express shipping
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E5DF]">
              <div
                className="h-full rounded-full bg-[#FF6B4A] transition-all duration-300"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!token ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF9F6] text-[#737373]">
                <ShoppingBagIcon className="h-7 w-7" />
              </div>
              <h3 className="font-display text-base font-bold text-[#252525]">
                Sign in to open your cart
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#737373]">
                Save items across sessions and check out in seconds.
              </p>
              <button
                type="button"
                onClick={() => goTo("/login")}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FF6B4A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E95738]"
              >
                Sign in
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF9F6] text-[#737373]">
                <ShoppingBagIcon className="h-7 w-7" />
              </div>
              <h3 className="font-display text-base font-bold text-[#252525]">
                Your cart is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-[#737373]">
                Explore our curated collection and add your favorite essentials.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 rounded-xl bg-[#FF6B4A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E95738]"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8E5DF]">
              {cart.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    to={`/products/${item.product.id}`}
                    onClick={() => setIsCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E8E5DF] bg-[#FAF9F6]"
                  >
                    <ProductArtwork product={item.product} className="h-full w-full" />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/products/${item.product.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="line-clamp-1 text-sm font-semibold text-[#252525] hover:text-[#FF6B4A]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#737373]">
                          {item.product.category || "General"} · {formatPrice(item.product.price)} each
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.product.name}`}
                        className="rounded-lg p-1 text-[#737373] transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-[#E8E5DF] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#737373] transition hover:bg-[#FAF9F6] hover:text-[#252525]"
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-8 text-center text-xs font-semibold text-[#252525]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#737373] transition hover:bg-[#FAF9F6] hover:text-[#252525] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#252525]">
                        {formatPrice(item.quantity * item.product.price)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {token && cart.length > 0 && (
          <div className="border-t border-[#E8E5DF] bg-[#FAF9F6] px-6 py-5">
            <div className="space-y-1.5 text-xs text-[#737373]">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#252525]">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[#E8E5DF] pt-3">
              <span className="text-sm font-bold text-[#252525]">Estimated Total</span>
              <span className="font-display text-lg font-extrabold text-[#252525]">
                {formatPrice(cartGrandTotal)}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => goTo("/cart")}
                className="rounded-xl border border-[#E8E5DF] bg-white py-2.5 text-sm font-semibold text-[#252525] transition hover:bg-[#EDEAE4]"
              >
                Full Cart
              </button>
              <button
                type="button"
                onClick={() => goTo("/checkout")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B4A] py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#E95738]"
              >
                Checkout
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
