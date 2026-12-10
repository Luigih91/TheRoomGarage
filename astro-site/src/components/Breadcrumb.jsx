import { Link } from "../lib/navigation";
import { ChevronRight } from "lucide-react";

export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" data-testid="breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <span key={i} className="flex items-center gap-2 min-w-0">
            {i > 0 && <ChevronRight size={11} className="shrink-0 text-zinc-700" />}
            {item.to && !last ? (
              <Link to={item.to} data-testid={`breadcrumb-item-${i}`} className="hover:text-red-400 transition-colors">
                {item.label}
              </Link>
            ) : (
              <span data-testid={`breadcrumb-item-${i}`} className={last ? "text-zinc-300 truncate max-w-[38ch]" : ""}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
