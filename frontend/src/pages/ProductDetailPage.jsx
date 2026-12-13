import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchProductById } from "../api/client";
import {
  ArrowRightIcon,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  StarIcon,
  TruckIcon,
} from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import ProductCard from "../components/ProductCard";
import { useAuthCart } from "../context/AuthCartContext";
import { formatPrice } from "../utils/format";

function getVariantOptions(category) {
  const cat = (category || "").toLowerCase();
  if (cat === "shoes") {
    return { label: "Select Size", options: ["UK 7", "UK 8", "UK 9", "UK 10"] };
  }
  if (cat === "clothing") {
    return { label: "Select Size", options: ["S", "M", "L", "XL"] };
  }
  return { label: "Edition", options: ["Standard", "Gift Box"] };
}

const COLOR_SWATCHES = [
  { name: "Obsidian", hex: "#0f172a" },
  { name: "Indigo", hex: "#3730a3" },
  { name: "Oxblood", hex: "#7f1d1d" },
  { name: "Stone", hex: "#94a3b8" },
];

const SAMPLE_REVIEWS = [
  {
    id: 1,
    author: "Rohan Verma",
    date: "2 days ago",
    rating: 5,
    title: "Build quality exceeds expectations",
    comment:
      "Arrived in 24 hours with clean packaging. Feels solid, comfortable, and matches the photos.",
  },
  {
    id: 2,
    author: "Ananya Iyer",
    date: "1 week ago",
    rating: 5,
    title: "Worth every rupee",
    comment:
      "Using it daily for a week now. Finish and attention to detail are genuinely impressive.",
  },
  {
    id: 3,
    author: "Kabir Mehta",
    date: "2 weeks ago",
    rating: 4,
    title: "Clean minimalist design",
    comment:
      "Great everyday pick. Delivery was smooth and sizing/fit matched the description.",
  },
];

function ProductDetailContent({ id }) {
  const navigate = useNavigate();
  const { token, products, productsLoading, addToCart } = useAuthCart();

  const existingFromList = products.find((p) => String(p.id) === String(id)) || null;
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(COLOR_SWATCHES[0].name);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    if (existingFromList || productsLoading) return;

    let cancelled = false;
    fetchProductById(id)
      .then((data) => {
        if (!cancelled) {
          setFetchedProduct(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Product not found");
        }
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, existingFromList, productsLoading]);

  const product = existingFromList || fetchedProduct;
  const loading = !product && (productsLoading || fetching || !error);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-3xl bg-slate-200" />
          <div className="space-y-4 py-6">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="h-9 w-3/4 rounded bg-slate-200" />
            <div className="h-7 w-32 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-950">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {error || "This item may have been removed from the catalog."}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const variantConfig = getVariantOptions(product.category);
  const activeSize = selectedSize || variantConfig.options[0];
  const related = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  async function handleAddToBag() {
    if (!token) {
      navigate("/login", { state: { from: `/products/${product.id}` } });
      return;
    }
    setSubmitting(true);
    await addToCart(product.id, quantity, { openDrawer: true });
    setSubmitting(false);
  }

  async function handleBuyNow() {
    if (!token) {
      navigate("/login", { state: { from: `/products/${product.id}` } });
      return;
    }
    setSubmitting(true);
    const ok = await addToCart(product.id, quantity, { openDrawer: false });
    setSubmitting(false);
    if (ok) {
      navigate("/checkout");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-8 flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-slate-950">
          Shop
        </Link>
        <span>/</span>
        <span>{product.category || "General"}</span>
        <span>/</span>
        <span className="truncate text-slate-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <ProductArtwork product={product} className="h-full w-full" />
            <button
              type="button"
              onClick={() => setWishlisted((prev) => !prev)}
              aria-label="Toggle wishlist"
              className={`absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border shadow-sm backdrop-blur-xs transition ${
                wishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-slate-200 bg-white/90 text-slate-600 hover:text-rose-600"
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill={wishlisted ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-center lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {product.category || "General"}
            </span>
            {product.featured && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Bestseller
              </span>
            )}
            <a
              href="#reviews"
              className="ml-auto flex items-center gap-1.5 text-amber-500 hover:underline"
            >
              <StarIcon className="h-4 w-4" />
              <span className="text-sm font-semibold text-slate-800">
                {(product.rating ?? 4.7).toFixed(1)}
              </span>
              <span className="text-xs text-slate-400">({SAMPLE_REVIEWS.length} reviews)</span>
            </a>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-slate-950">
              {formatPrice(product.price)}
            </span>
            <span
              className={`text-xs font-semibold ${
                outOfStock
                  ? "text-rose-600"
                  : product.stock <= 5
                  ? "text-amber-600"
                  : "text-emerald-700"
              }`}
            >
              {outOfStock
                ? "Currently out of stock"
                : product.stock <= 5
                ? `Hurry — only ${product.stock} left in stock`
                : `In stock (${product.stock} ready to ship)`}
            </span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
            {product.description ||
              "Thoughtfully designed with durable materials and minimalist proportions for everyday reliability."}
          </p>

          {/* Variant & Color Selectors */}
          <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wider text-slate-500 uppercase">
                  {variantConfig.label}
                </span>
                <span className="font-semibold text-slate-800">{activeSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {variantConfig.options.map((opt) => {
                  const active = activeSize === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedSize(opt)}
                      className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                        active
                          ? "border-[#FF6B4A] bg-[#FF6B4A] text-white"
                          : "border-[#E8E5DF] bg-white text-[#252525] hover:bg-[#FAF9F6]"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wider text-slate-500 uppercase">
                  Color
                </span>
                <span className="font-semibold text-slate-800">{selectedColor}</span>
              </div>
              <div className="flex items-center gap-2.5">
                {COLOR_SWATCHES.map((swatch) => {
                  const active = selectedColor === swatch.name;
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => setSelectedColor(swatch.name)}
                      aria-label={swatch.name}
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
                        active ? "border-emerald-600 scale-110" : "border-slate-200"
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {active && <CheckIcon className="h-3.5 w-3.5 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-6 space-y-4 border-t border-slate-200 pt-6">
            {!outOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-slate-600 transition hover:bg-slate-100"
                    aria-label="Decrease quantity"
                  >
                    <MinusIcon className="h-4 w-4" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-bold text-slate-950">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-2.5 text-slate-600 transition hover:bg-slate-100"
                    aria-label="Increase quantity"
                  >
                    <PlusIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={outOfStock || submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E95738] disabled:cursor-not-allowed disabled:bg-[#EDEAE4] disabled:text-[#737373]"
              >
                <ShoppingBagIcon className="h-4 w-4" />
                {outOfStock ? "Out of Stock" : submitting ? "Adding..." : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={outOfStock || submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-white px-6 py-3.5 text-sm font-bold text-[#252525] shadow-2xs transition hover:bg-[#EDEAE4] disabled:cursor-not-allowed disabled:bg-[#EDEAE4] disabled:text-[#737373]"
              >
                Buy Now
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <TruckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">Express Delivery</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Free shipping on orders above ₹999
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">Buyer Protection</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  14-day hassle-free returns & warranty
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section id="reviews" className="mt-16 border-t border-slate-200 pt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-950">
              Customer Reviews
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Verified feedback from GoShop shoppers
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5">
            <StarIcon className="h-5 w-5 text-amber-500" />
            <span className="font-display text-xl font-extrabold text-slate-950">
              {(product.rating ?? 4.7).toFixed(1)}
            </span>
            <span className="text-xs text-slate-500">/ 5.0</span>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {SAMPLE_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <StarIcon key={idx} className="h-3.5 w-3.5" />
                  ))}
                </div>
                <span className="text-xs text-slate-400">{review.date}</span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-950">{review.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {review.comment}
              </p>
              <p className="mt-4 text-xs font-semibold text-slate-800">{review.author}</p>
            </article>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="font-display text-2xl font-extrabold text-slate-950">
            You May Also Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductDetailPage() {
  const { id } = useParams();
  return <ProductDetailContent key={id} id={id} />;
}

export default ProductDetailPage;
