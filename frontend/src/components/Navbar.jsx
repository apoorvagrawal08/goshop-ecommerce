import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuthCart } from "../context/AuthCartContext";
import { formatPrice } from "../utils/format";
import { MenuIcon, SearchIcon, ShoppingBagIcon, UserIcon, XIcon } from "./Icons";

function Navbar() {
  const {
    token,
    user,
    cartCount,
    cartSubtotal,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    setIsCartOpen,
    logout,
  } = useAuthCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleSearchChange(e) {
    const val = e.target.value;
    setSearchQuery(val);
    if (location.pathname !== "/") {
      navigate("/");
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (location.pathname !== "/") {
      navigate("/");
    }
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  }

  function jumpToCategories() {
    setMobileMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-[#FF6B4A]" : "text-[#737373] hover:text-[#252525]"
    }`;

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement strip */}
      <div className="border-b border-[#E8E5DF] bg-[#EDEAE4] px-4 py-2 text-center text-xs font-medium text-[#252525]">
        Free express shipping on orders over ₹999 &nbsp;·&nbsp; 14-day hassle-free returns
      </div>

      {/* Main navigation bar */}
      <div className="border-b border-[#E8E5DF] bg-white shadow-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand + Desktop Nav */}
          <div className="flex items-center gap-7">
            <Link
              to="/"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="flex items-center gap-2.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B4A] font-display text-sm font-extrabold text-white shadow-xs">
                G
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-[#252525]">
                GoShop
              </span>
            </Link>

            <nav className="hidden items-center gap-6 md:flex">
              <NavLink to="/" end className={navLinkClass}>
                Shop
              </NavLink>
              <button
                type="button"
                onClick={jumpToCategories}
                className="text-sm font-medium text-[#737373] transition hover:text-[#252525]"
              >
                Categories
              </button>
              {token && (
                <NavLink to="/orders" className={navLinkClass}>
                  Orders
                </NavLink>
              )}
              {user?.is_admin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          {/* Search input (Desktop) */}
          <form
            onSubmit={handleSearchSubmit}
            className="relative hidden max-w-sm flex-1 lg:block"
          >
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
            <input
              type="search"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search sneakers, hoodies, watches..."
              className="w-full rounded-full border border-[#E8E5DF] bg-[#FAF9F6] py-2 pr-4 pl-10 text-sm text-[#252525] placeholder:text-[#737373] transition focus:border-[#FF6B4A] focus:bg-white focus:ring-2 focus:ring-[#FF6B4A]/15 focus:outline-none"
            />
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {token ? (
              <div className="hidden items-center gap-3 sm:flex">
                <div className="flex items-center gap-2 rounded-full border border-[#E8E5DF] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#252525]">
                  <UserIcon className="h-4 w-4 text-[#737373]" />
                  <span className="max-w-[130px] truncate">
                    {user?.full_name || user?.email || "Account"}
                  </span>
                  {user?.is_admin && (
                    <span className="rounded-full bg-[#FF6B4A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#E95738]">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-xs font-semibold text-[#737373] transition hover:text-[#252525]"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-full border border-[#E8E5DF] bg-white px-4 py-2 text-xs font-semibold text-[#252525] transition hover:bg-[#FAF9F6] sm:inline-flex"
              >
                <UserIcon className="h-4 w-4 text-[#737373]" />
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open cart menu"
              className="relative inline-flex items-center gap-2 rounded-full border border-[#E8E5DF] bg-white px-4 py-2 text-xs font-semibold text-[#252525] shadow-2xs transition hover:border-[#FF6B4A] hover:text-[#FF6B4A]"
            >
              <ShoppingBagIcon className="h-4 w-4" />
              <span className="hidden sm:inline">
                {cartCount > 0 ? `Cart · ${formatPrice(cartSubtotal)}` : "Cart"}
              </span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF6B4A] px-1.5 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex rounded-lg p-2 text-[#252525] hover:bg-[#EDEAE4] md:hidden"
            >
              {mobileMenuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E8E5DF] bg-white px-4 py-4 md:hidden">
            <form onSubmit={handleSearchSubmit} className="relative mb-4">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
              <input
                type="search"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search products..."
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FAF9F6] py-2.5 pr-4 pl-10 text-sm text-[#252525] focus:border-[#FF6B4A] focus:bg-white focus:outline-none"
              />
            </form>
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 text-[#252525] hover:bg-[#FAF9F6]"
              >
                Shop
              </Link>
              <button
                type="button"
                onClick={jumpToCategories}
                className="rounded-lg px-2 py-1.5 text-left text-[#252525] hover:bg-[#FAF9F6]"
              >
                Categories
              </button>
              <Link
                to="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-2 py-1.5 text-[#252525] hover:bg-[#FAF9F6]"
              >
                Cart ({cartCount})
              </Link>
              {token && (
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-2 py-1.5 text-[#252525] hover:bg-[#FAF9F6]"
                >
                  Orders
                </Link>
              )}
              {user?.is_admin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-2 py-1.5 text-[#FF6B4A] hover:bg-[#FAF9F6]"
                >
                  Admin
                </Link>
              )}
              <div className="mt-1 border-t border-[#E8E5DF] pt-3">
                {token ? (
                  <div className="flex items-center justify-between px-2">
                    <span className="truncate text-xs text-[#737373]">
                      {user?.full_name || user?.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="text-xs font-semibold text-rose-600"
                    >
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-xl bg-[#FF6B4A] py-2.5 text-center text-xs font-semibold text-white hover:bg-[#E95738]"
                  >
                    Sign in / Create account
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
