import { useAuthCart } from "../context/AuthCartContext";
import { CheckIcon, XIcon } from "./Icons";

function AlertBanner() {
  const { alert, clearAlert } = useAuthCart();

  if (!alert) return null;

  const isSuccess = alert.type === "success";
  const styles = isSuccess
    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
    : "bg-rose-50 border-rose-200 text-rose-900";

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      <div
        role="alert"
        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-xs ${styles}`}
      >
        <div className="flex items-center gap-2.5">
          {isSuccess && (
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <CheckIcon className="h-3 w-3" />
            </span>
          )}
          <span>{alert.text}</span>
        </div>
        <button
          type="button"
          onClick={clearAlert}
          aria-label="Dismiss message"
          className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
        >
          <XIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default AlertBanner;
