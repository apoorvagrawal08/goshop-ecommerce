import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
} from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import { useAuthCart } from "../context/AuthCartContext";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "../utils/format";

function CartPage() {
  const {
    token,
    cart,
    cartCount,
    cartSubtotal,
    shippingFee,
    cartGrandTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useAuthCart();
  const navigate = useNavigate();

  if (!token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <ShoppingBagIcon className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-950">
          Sign in to view your shopping bag
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your saved cart items and checkout preferences are tied to your account.
        </p>
        <Link
          to="/login"
          state={{ from: "/cart" }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Sign in to continue
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-950">
            Shopping Bag
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>

        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-rose-600 hover:underline"
          >
            Clear bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <ShoppingBagIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-950">
            Your shopping bag is empty
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Explore our collection and add items to begin checkout.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Browse products
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items list */}
          <div className="space-y-4 lg:col-span-8">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <Link
                  to={`/products/${item.product.id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                >
                  <ProductArtwork product={item.product} className="h-full w-full" />
                </Link>

                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-semibold tracking-wide text-emerald-700 uppercase">
                    {item.product.category || "General"}
                  </span>
                  <Link
                    to={`/products/${item.product.id}`}
                    className="mt-0.5 block font-display text-base font-bold text-slate-950 hover:text-emerald-700"
                  >
                    {item.product.name}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    Unit price: {formatPrice(item.product.price)} · {item.product.stock} available
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="p-2 text-slate-600 transition hover:bg-slate-200/70"
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-9 text-center text-sm font-bold text-slate-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-2 text-slate-600 transition hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-24 text-right">
                    <p className="font-display text-base font-extrabold text-slate-950">
                      {formatPrice(item.quantity * item.product.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Subtotal</dt>
                  <dd className="font-semibold text-slate-950">{formatPrice(cartSubtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Shipping</dt>
                  <dd className="font-semibold text-slate-950">
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700">Free</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </dd>
                </div>
              </dl>

              {shippingFee > 0 && (
                <p className="mt-3 text-xs text-slate-500">
                  Add {formatPrice(FREE_SHIPPING_THRESHOLD - cartSubtotal)} more to get free
                  express shipping.
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className="font-display text-base font-bold text-slate-950">
                  Estimated Total
                </span>
                <span className="font-display text-2xl font-extrabold text-slate-950">
                  {formatPrice(cartGrandTotal)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E95738]"
              >
                Proceed to Checkout
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <Link
                to="/"
                className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-slate-900"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default CartPage;
