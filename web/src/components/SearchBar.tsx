import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { ProductFilters } from "../hooks/useProductSearchParams";

type Props = {
  filters: Partial<ProductFilters>;
  setFilters: (patch: Partial<ProductFilters>) => void;
  onSearch?: (q: string) => void;
  autoFocus?: boolean;
};

const placeholders: Record<string, string> = {
  pharmaceuticals: "Search medicines, ingredients, strengths\u2026",
  beauty: "Search skincare, makeup, brands\u2026",
  "home-appliances": "Search appliances, models, brands\u2026",
  supplements: "Search supplements, brands, categories\u2026",
  "pet-goods": "Search pet food, toys, brands\u2026",
};

export default function SearchBar({ filters, setFilters, onSearch, autoFocus }: Props) {
  const placeholder = placeholders[filters.vertical ?? ""] ?? "Search products, models, GTINs\u2026";

  return (
    <div className="search-bar">
      <MagnifyingGlassIcon className="search-bar-icon" width={18} height={18} />
      <input
        className="search-bar-input"
        value={filters.q}
        onChange={(e) => setFilters({ q: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onSearch) {
            onSearch(filters.q ?? "");
          }
        }}
        placeholder={placeholder}
        aria-label="Search products"
        autoFocus={autoFocus}
      />
      {filters.q && (
        <button
          className="search-bar-clear"
          onClick={() => setFilters({ q: "" })}
          aria-label="Clear search"
        >
          &times;
        </button>
      )}
    </div>
  );
}
