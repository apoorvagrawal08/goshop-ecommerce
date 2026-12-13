import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthCart } from "../context/AuthCartContext";
import { formatPrice } from "../utils/format";
import { CheckIcon, ShoppingBagIcon, StarIcon } from "./Icons";
import ProductArtwork from "./ProductArtwork";

function ProductCard({ product }) {
  const { token, addToCart } = useAuthCart();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const navigate = useNavigate();

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  async function handleAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!token) {
      navigate("/login", { state: { from: `/products/${product.id}` } });
      return;
    }
    setAdding(true);
    const ok = await addToCart(product.id, 1, { openDrawer: true });
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-square overflow-hidden bg-[#FAF9F6]"
      >
        <ProductArtwork
          product={product}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="absolute top-3 right-3 left-3 flex items-start justify-between gap-2">
          <span className="rounded-full border border-[#E8E5DF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#252525] shadow-2xs">
            {product.category || "General"}
          </span>
          {product.featured && (
            <span className="rounded-full bg-[#FF6B4A] px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs">
              Featured
            </span>
          )}
        </div>

        {/* Stock pill */}
        {outOfStock ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#252525] px-2.5 py-1 text-[11px] font-semibold text-white">
            Out of stock
          </span>
        ) : (
          lowStock && (
            <span className="absolute bottom-3 left-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-2xs">
              Only {product.stock} left
            </span>
          )
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-amber-500">
            <StarIcon className="h-3.5 w-3.5" />
            <span className="text-xs font-semibold text-[#252525]">
              {(product.rating ?? 4.5).toFixed(1)}
            </span>
          </div>
          <span className="text-[11px] text-[#737373] sm:text-xs">
            {outOfStock ? "Unavailable" : `${product.stock} left`}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 font-display text-sm font-bold text-[#252525] transition group-hover:text-[#FF6B4A] line-clamp-1 sm:mt-2 sm:text-base"
        >
          {product.name}
        </Link>

        <p className="mt-1 hidden line-clamp-2 min-h-10 text-xs leading-relaxed text-[#737373] sm:block">
          {product.description || "Crafted for everyday durability and minimalist style."}
        </p>

        <div className="mt-3 flex flex-col gap-2.5 border-t border-[#E8E5DF] pt-3 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-4">
          <span className="font-display text-base font-extrabold text-[#252525] sm:text-lg">
            {formatPrice(product.price)}
          </span>

          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock || adding}
            className={`inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:w-auto sm:px-3.5 ${
              outOfStock
                ? "cursor-not-allowed bg-[#EDEAE4] text-[#737373]"
                : justAdded
                ? "bg-emerald-600 text-white"
                : "bg-[#FF6B4A] text-white hover:bg-[#E95738]"
            }`}
          >
            {justAdded ? (
              <>
                <CheckIcon className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBagIcon className="h-3.5 w-3.5" />
                {adding ? "Adding..." : outOfStock ? "Sold Out" : "Add to Cart"}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
