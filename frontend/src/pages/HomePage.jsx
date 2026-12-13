import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, PackageIcon, SparklesIcon, StarIcon } from "../components/Icons";
import ProductArtwork from "../components/ProductArtwork";
import ProductCard from "../components/ProductCard";
import { useAuthCart } from "../context/AuthCartContext";
import { formatPrice } from "../utils/format";

function HomePage() {
  const {
    user,
    products,
    productsLoading,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy,
  } = useAuthCart();

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredProducts = products
    .filter((product) => {
      const cat = (product.category && product.category.trim()) || "General";
      const matchesCategory = selectedCategory === "All" || cat === selectedCategory;
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        (product.description || "").toLowerCase().includes(normalizedSearch) ||
        cat.toLowerCase().includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "rating") return (b.rating ?? 4.5) - (a.rating ?? 4.5);
      if (Boolean(b.featured) !== Boolean(a.featured)) {
        return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      }
      return b.id - a.id;
    });

  const featuredProducts = products.filter((p) => p.featured);
  const carouselProducts = (featuredProducts.length > 0 ? featuredProducts : products).slice(0, 6);
  const totalSlides = carouselProducts.length;
  const safeSlide = totalSlides > 0 ? activeSlide % totalSlides : 0;

  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, 2500);
    return () => clearInterval(timer);
  }, [totalSlides, isPaused]);

  function prevSlide() {
    if (totalSlides === 0) return;
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }

  function nextSlide() {
    if (totalSlides === 0) return;
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  }

  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-[#E8E5DF] bg-[#FAF9F6]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-[#EDEAE4] px-3.5 py-1 text-xs font-semibold text-[#252525]">
              <SparklesIcon className="h-3.5 w-3.5 text-[#FF6B4A]" />
              New Season Collection
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#252525] sm:mt-5 sm:text-5xl lg:text-6xl">
              Elevate your everyday essentials.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#737373] sm:mt-5 sm:text-lg">
              Discover precision-crafted audio, minimalist apparel, and timeless
              accessories designed for effortless daily use.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <a
                href="#catalog"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E95738] sm:w-auto"
              >
                Shop Collection
                <ArrowRightIcon className="h-4 w-4" />
              </a>
              {user?.is_admin ? (
                <Link
                  to="/admin"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-white px-5 py-3 text-sm font-semibold text-[#252525] transition hover:bg-[#EDEAE4] sm:w-auto"
                >
                  Open Admin Dashboard
                </Link>
              ) : (
                <a
                  href="#catalog"
                  onClick={() => setSelectedCategory("All")}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#E8E5DF] bg-white px-5 py-3 text-sm font-semibold text-[#252525] transition hover:bg-[#EDEAE4] sm:w-auto"
                >
                  Browse {products.length || "All"} Products
                </a>
              )}
            </div>
          </div>

          {/* Left-to-right Product Carousel */}
          <div
            className="min-w-0 w-full lg:col-span-6"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {carouselProducts.length > 0 ? (
              <div className="relative w-full overflow-hidden rounded-3xl border border-[#E8E5DF] bg-white shadow-sm">
                <div
                  className="flex w-full transition-transform duration-500 ease-out"
                  style={{ transform: `translateX(-${safeSlide * 100}%)` }}
                >
                  {carouselProducts.map((item) => (
                    <div key={item.id} className="w-full min-w-0 shrink-0">
                      <div className="grid min-w-0 items-center sm:grid-cols-12">
                        <Link
                          to={`/products/${item.id}`}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF9F6] sm:col-span-6 sm:aspect-square"
                        >
                          <ProductArtwork product={item} className="h-full w-full" />
                          <span className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full border border-[#E8E5DF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#252525] shadow-2xs">
                            {item.category || "Featured"}
                          </span>
                        </Link>

                        <div className="flex min-w-0 flex-col justify-between p-4 sm:col-span-6 sm:p-6">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-amber-500">
                              <StarIcon className="h-4 w-4 shrink-0" />
                              <span className="text-xs font-bold text-[#252525]">
                                {(item.rating ?? 4.7).toFixed(1)}
                              </span>
                              <span className="ml-auto text-[11px] font-semibold text-[#737373]">
                                {item.stock > 0 ? `${item.stock} in stock` : "Sold out"}
                              </span>
                            </div>

                            <Link
                              to={`/products/${item.id}`}
                              className="mt-2.5 block break-words font-display text-lg font-extrabold text-[#252525] transition hover:text-[#FF6B4A] sm:mt-3 sm:text-xl"
                            >
                              {item.name}
                            </Link>

                            <p className="mt-2 line-clamp-3 break-words text-xs leading-relaxed text-[#737373]">
                              {item.description ||
                                "Curated everyday essential crafted for durability and style."}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E5DF] pt-3 sm:mt-6 sm:pt-4">
                            <span className="font-display text-xl font-extrabold text-[#252525] sm:text-2xl">
                              {formatPrice(item.price)}
                            </span>
                            <Link
                              to={`/products/${item.id}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#FF6B4A] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#E95738] sm:px-4"
                            >
                              View Item
                              <ArrowRightIcon className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Prev / Next arrows & Dots */}
                {totalSlides > 1 && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#E8E5DF] bg-[#FAF9F6] px-3 py-2.5 sm:px-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {carouselProducts.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Go to slide ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === safeSlide
                              ? "w-5 bg-[#FF6B4A] sm:w-6"
                              : "w-2 bg-[#E8E5DF] hover:bg-[#737373]"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={prevSlide}
                        aria-label="Previous product"
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[#E8E5DF] bg-white px-2.5 py-1 text-xs font-bold text-[#252525] transition hover:bg-[#EDEAE4]"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        aria-label="Next product"
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[#E8E5DF] bg-white px-2.5 py-1 text-xs font-bold text-[#252525] transition hover:bg-[#EDEAE4]"
                      >
                        →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-3xl border border-[#E8E5DF] bg-white p-10 text-center shadow-xs">
                <PackageIcon className="mx-auto h-10 w-10 text-[#FF6B4A]" />
                <p className="mt-3 font-display text-base font-bold text-[#252525]">
                  Curated storefront powered by FastAPI
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Catalog section */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E8E5DF] pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#252525] sm:text-3xl">
              Explore Catalog
            </h2>
            <p className="mt-1 text-sm text-[#737373]">
              {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} available
              {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
              {normalizedSearch ? ` matching "${searchQuery}"` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#737373]">
              Sort by
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-[#E8E5DF] bg-white px-3 py-2 text-xs font-semibold text-[#252525] shadow-2xs focus:border-[#FF6B4A] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#FF6B4A] text-white shadow-xs"
                    : "border border-[#E8E5DF] bg-white text-[#252525] hover:bg-[#EDEAE4]"
                }`}
              >
                {cat}
              </button>
            );
          })}

          {(selectedCategory !== "All" || normalizedSearch) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="ml-1 text-xs font-semibold text-[#FF6B4A] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white"
              >
                <div className="aspect-square bg-[#EDEAE4]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 rounded bg-[#EDEAE4]" />
                  <div className="h-5 w-3/4 rounded bg-[#EDEAE4]" />
                  <div className="h-3 w-full rounded bg-[#FAF9F6]" />
                  <div className="h-9 w-full rounded-xl bg-[#EDEAE4]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#E8E5DF] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF9F6] text-[#737373]">
              <PackageIcon className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#252525]">
              {products.length === 0 ? "Your store catalog is empty" : "No matching products"}
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#737373]">
              {products.length === 0
                ? "Add products from the Admin Dashboard or load the curated sample catalog in one click."
                : "Try clearing your search query or selecting another category."}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {products.length === 0 && user?.is_admin ? (
                <Link
                  to="/admin"
                  className="rounded-xl bg-[#FF6B4A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E95738]"
                >
                  Go to Admin Dashboard
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                  className="rounded-xl bg-[#FF6B4A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#E95738]"
                >
                  Show all products
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default HomePage;
