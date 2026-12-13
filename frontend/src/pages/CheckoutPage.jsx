import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRightIcon, ShieldCheckIcon, ShoppingBagIcon } from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import { useAuthCart } from "../context/AuthCartContext";
import { formatPrice } from "../utils/format";

function CheckoutPage() {
  const { token, user, cart, cartSubtotal, shippingFee, cartGrandTotal, checkout } =
    useAuthCart();
  const navigate = useNavigate();

  const [shippingName, setShippingName] = useState(user?.full_name || "");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [placing, setPlacing] = useState(false);

  if (!token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-950">
          Sign in to complete checkout
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Please sign in to place your order and track delivery.
        </p>
        <Link
          to="/login"
          state={{ from: "/checkout" }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white"
        >
          Sign in
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <ShoppingBagIcon className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-950">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add items to your bag before checking out.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white"
        >
          Browse Shop
        </Link>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setPlacing(true);
    const order = await checkout({
      shipping_name: shippingName.trim(),
      shipping_phone: shippingPhone.trim(),
      shipping_address: shippingAddress.trim(),
      shipping_city: shippingCity.trim(),
      shipping_postal_code: shippingPostalCode.trim(),
      payment_method: paymentMethod,
    });
    setPlacing(false);
    if (order) {
      navigate("/orders");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-slate-950">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your delivery details and confirm your order.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Shipping info */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-950">
              1. Shipping Address
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="42 Indiranagar 100ft Road, Apt 4B"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder="Bengaluru"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  PIN / Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={shippingPostalCode}
                  onChange={(e) => setShippingPostalCode(e.target.value)}
                  placeholder="560038"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-950">
              2. Payment Method
            </h2>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: "UPI", label: "UPI / Instant Pay", desc: "GPay, PhonePe, Paytm" },
                { id: "Card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay" },
                { id: "Cash on Delivery", label: "Cash on Delivery", desc: "Pay upon delivery" },
              ].map((method) => {
                const active = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? "border-[#FF6B4A] bg-[#FF6B4A]/5 ring-1 ring-[#FF6B4A]"
                        : "border-[#E8E5DF] bg-white hover:border-[#737373]"
                    }`}
                  >
                    <p className="text-sm font-bold text-slate-950">{method.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{method.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Order Review
            </h2>

            <ul className="mt-4 max-h-72 divide-y divide-slate-100 overflow-y-auto pr-1">
              {cart.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                    <ProductArtwork product={item.product} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-slate-950">
                    {formatPrice(item.quantity * item.product.price)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Items Subtotal</dt>
                <dd className="font-semibold text-slate-950">{formatPrice(cartSubtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Express Shipping</dt>
                <dd className="font-semibold text-emerald-700">
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3">
                <dt className="font-display text-base font-bold text-slate-950">
                  Order Total
                </dt>
                <dd className="font-display text-2xl font-extrabold text-slate-950">
                  {formatPrice(cartGrandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={placing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E95738] disabled:opacity-60"
            >
              <ShieldCheckIcon className="h-4 w-4" />
              {placing ? "Placing Order..." : `Place Order (${formatPrice(cartGrandTotal)})`}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default CheckoutPage;
