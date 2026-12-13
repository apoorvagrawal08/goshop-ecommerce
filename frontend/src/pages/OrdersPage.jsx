import { Link } from "react-router-dom";
import { ArrowRightIcon, PackageIcon } from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import { useAuthCart } from "../context/AuthCartContext";
import { formatDate, formatPrice, getOrderStatusStyle } from "../utils/format";

function OrdersPage() {
  const { token, orders } = useAuthCart();

  if (!token) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold text-slate-950">
          Sign in to view your orders
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Track active shipments and review past purchases.
        </p>
        <Link
          to="/login"
          state={{ from: "/orders" }}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white"
        >
          Sign in
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-slate-950">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {orders.length} {orders.length === 1 ? "order" : "orders"} placed on your account
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <PackageIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-950">
            No orders yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            When you place an order, its status and invoice details will appear here.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Start Shopping
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Order
                    </p>
                    <p className="font-display text-sm font-bold text-slate-950">
                      #{order.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Placed on
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Payment
                    </p>
                    <p className="text-sm font-medium text-slate-700">
                      {order.payment_method || "Card"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusStyle(
                      order.status
                    )}`}
                  >
                    {order.status || "Confirmed"}
                  </span>
                  <span className="font-display text-lg font-extrabold text-slate-950">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>

              {order.shipping_address && (
                <div className="border-b border-slate-100 px-6 py-3 text-xs text-slate-500">
                  Ship to:{" "}
                  <span className="font-medium text-slate-800">
                    {order.shipping_name ? `${order.shipping_name}, ` : ""}
                    {order.shipping_address}
                    {order.shipping_city ? `, ${order.shipping_city}` : ""}
                    {order.shipping_postal_code ? ` - ${order.shipping_postal_code}` : ""}
                  </span>
                </div>
              )}

              <ul className="divide-y divide-slate-100 px-6">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-4">
                    <Link
                      to={`/products/${item.product.id}`}
                      className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                    >
                      <ProductArtwork product={item.product} className="h-full w-full" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${item.product.id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-emerald-700"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Qty {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-slate-950">
                      {formatPrice(item.quantity * item.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersPage;
