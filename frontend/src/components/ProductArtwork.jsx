import { useState } from "react";
import { PackageIcon } from "./Icons";

const CATEGORY_GRADIENTS = {
  Audio: "from-slate-900 via-indigo-950 to-slate-800 text-indigo-100",
  Electronics: "from-slate-900 via-slate-800 to-emerald-950 text-emerald-100",
  Fashion: "from-stone-900 via-amber-950 to-stone-800 text-amber-100",
  Accessories: "from-zinc-900 via-neutral-800 to-stone-900 text-zinc-100",
  "Home & Living": "from-emerald-950 via-teal-900 to-slate-900 text-teal-100",
  General: "from-slate-800 via-slate-700 to-slate-900 text-slate-100",
};

function ProductArtwork({ product, className = "h-full w-full" }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product?.image_url && !imgFailed) {
    return (
      <img
        src={product.image_url}
        alt={product.name}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain p-2`}
      />
    );
  }

  const category = product?.category || "General";
  const palette = CATEGORY_GRADIENTS[category] || CATEGORY_GRADIENTS.General;
  const initials = (product?.name || "PR")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      className={`${className} flex flex-col items-center justify-center bg-gradient-to-br ${palette} p-6 text-center select-none`}
    >
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
        <PackageIcon className="h-7 w-7 opacity-90" />
      </div>
      <span className="font-display text-lg font-bold tracking-wider opacity-90">
        {initials}
      </span>
      <span className="mt-1 text-xs font-medium tracking-wide uppercase opacity-65">
        {category}
      </span>
    </div>
  );
}

export default ProductArtwork;
