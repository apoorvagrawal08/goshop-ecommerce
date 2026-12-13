import { Link } from "react-router-dom";
import { useAuthCart } from "../context/AuthCartContext";
import { ShieldCheckIcon, TruckIcon } from "./Icons";

function Footer() {
  const { categories, setSelectedCategory } = useAuthCart();

  return (
    <footer className="mt-20 border-t border-[#E8E5DF] bg-[#EDEAE4] text-[#252525]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B4A] font-display text-sm font-extrabold text-white">
                G
              </span>
              <span className="font-display text-xl font-bold text-[#252525]">GoShop</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#737373]">
              Thoughtfully curated everyday gear, modern apparel, and lifestyle essentials
              built for quality and longevity.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-xs text-[#737373]">
              <span className="inline-flex items-center gap-1.5">
                <TruckIcon className="h-4 w-4 text-[#FF6B4A]" />
                Pan-India Express Delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 text-[#FF6B4A]" />
                100% Secure Payments
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#252525] uppercase">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat}>
                  <Link
                    to="/"
                    onClick={() => setSelectedCategory(cat)}
                    className="text-[#737373] transition hover:text-[#FF6B4A]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold tracking-wider text-[#252525] uppercase">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/cart" className="text-[#737373] transition hover:text-[#FF6B4A]">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-[#737373] transition hover:text-[#FF6B4A]">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-[#737373] transition hover:text-[#FF6B4A]">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E8E5DF] pt-8 text-xs text-[#737373] sm:flex-row">
          <p>© {new Date().getFullYear()} GoShop Store. All rights reserved.</p>
          <p>UPI · Cards · Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
