"use client"
import { useState, useEffect, useRef } from "react";
import { Search, Filter, ArrowUpDown } from "lucide-react";
import { useProducts } from "../context/ProductsContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProductModal } from "../context/ProductModalContext";
import type { Product } from "../Data/database";

export type SortBy = "price" | "company" | "category" | "none";
export type SortOrder = "asc" | "desc";

interface SearchBarProps {
  onSearch?: (results: Product[]) => void;
  onSort?: (sortBy: SortBy, sortOrder: SortOrder) => void;
  query?: string;
}

const SearchBar = ({ onSearch, onSort, query: initialQuery = "" }: SearchBarProps) => {
  const {isOpen,setProduct} = useProductModal();
  const { products } = useProducts();
  const [query, setQuery] = useState(initialQuery);
  const [isOpening, setIsOpen] = useState(false);
  const [filteredResults, setFilteredResults] = useState<Product[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("none");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length > 0) {
      const results = products.filter((snack) => {
        const searchTerm = query.toLowerCase();
        return (
          snack.name.toLowerCase().includes(searchTerm) ||
          snack.company.toLowerCase().includes(searchTerm) ||
          snack.category.toLowerCase().includes(searchTerm)
        );
      });
      setFilteredResults(results);
      setIsOpen(results.length > 0);
    } else {
      setFilteredResults([]);
      setIsOpen(false);
    }
  }, [query, products]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(filteredResults);
    }
    setIsOpen(false);
  };

  const handleSelectSnack = (snack: Product) => {
    setQuery(snack.name);
    setIsOpen(false);
    if (onSearch) {
      onSearch([snack]);
    }
  };

  const handleReset = () => {
    setQuery("");
    setFilteredResults([]);
    setIsOpen(false);
    if (onSearch) {
      onSearch([]);
    }
  };

  const handleSortChange = (newSortBy: SortBy) => {
    let newSortOrder = sortOrder;
    
    // If clicking the same sort option, toggle order
    if (sortBy === newSortBy) {
      newSortOrder = sortOrder === "asc" ? "desc" : "asc";
    } else {
      // Default to ascending for new sort
      newSortOrder = "asc";
    }
    
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    
    if (onSort) {
      onSort(newSortBy, newSortOrder);
    }
  };

  const getSortLabel = () => {
    if (sortBy === "none") return "Sort By";
    const orderLabel = sortOrder === "asc" ? "↑" : "↓";
    const sortLabel = sortBy.charAt(0).toUpperCase() + sortBy.slice(1);
    return `${sortLabel} ${orderLabel}`;
  };

  return (
    <div className="sticky top-0 z-40 bg-accent/70 backdrop-blur-md py-3 px-5 md:px-5">
      <form onSubmit={handleSearch} className="flex flex-row gap-3 items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="flex flex-row md:px-5 py-2 items-center gap-3 rounded-full hover:bg-accent border-2 border-secondary/20"
            >
              <Filter className="w-5 h-5 text-secondary" />
              <span className="text-secondary/70 font-medium text-xs md:text-sm hidden md:inline-block">
                {getSortLabel()}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-card border-2 border-border z-50">
            <DropdownMenuLabel className="text-secondary">Sort Options</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              onClick={() => handleSortChange("price")}
              className="cursor-pointer hover:bg-accent"
            >
              <div className="flex items-center justify-between w-full">
                <span>Price</span>
                {sortBy === "price" && (
                  <ArrowUpDown className="w-4 h-4 text-primary" />
                )}
              </div>
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => handleSortChange("company")}
              className="cursor-pointer hover:bg-accent"
            >
              <div className="flex items-center justify-between w-full">
                <span>Company</span>
                {sortBy === "company" && (
                  <ArrowUpDown className="w-4 h-4 text-primary" />
                )}
              </div>
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => handleSortChange("category")}
              className="cursor-pointer hover:bg-accent"
            >
              <div className="flex items-center justify-between w-full">
                <span>Category</span>
                {sortBy === "category" && (
                  <ArrowUpDown className="w-4 h-4 text-primary" />
                )}
              </div>
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem 
              onClick={() => {
                setSortBy("none");
                if (onSort) onSort("none", "asc");
              }}
              className="cursor-pointer hover:bg-accent text-muted-foreground"
            >
              Clear Sort
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="relative flex-1" ref={dropdownRef}>
          <div className="flex flex-row  w-full gap-5 items-center bg-[#D9D7D4] rounded-full md:py-4 py-2 px-8">
            <div className="flex flex-row gap-2">
              <button type="submit" className="text-secondary hover:text-primary transition-colors">
                <Search className="w-full" />
              </button>
              {query && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-secondary hover:text-primary transition-colors text-xl"
                >
                  ×
                </button>
              )}
            </div>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="text-[#000000] opacity-[36%] font-brasika w-full text-xs md:text-md lg:text-lg"
              placeholder="Search Tanker Services Near You"
            />
          </div>

          {isOpening && filteredResults.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card rounded-2xl shadow-xl max-h-96 overflow-y-auto z-50">
              {filteredResults.map((snack) => {
                const discount = snack.originalPrice 
                  ? Math.round(((snack.originalPrice - snack.price) / snack.originalPrice) * 100)
                  : 0;
                
                return (
                  <button
                    key={snack.id}
                    onClick={() => {setProduct(snack);isOpen(true)}}
                    className="w-full text-left px-6 py-4 hover:bg-secondary hover:text-accents border-b-1 border-b-secondary bg-accents transition-colors flex gap-4"
                  >
                    <img 
                      src={snack.image} 
                      alt={snack.name}
                      className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    />
                    <div className="flex flex-col gap-1 flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-foreground">{snack.name}</h3>
                        <div className="flex flex-col items-end gap-1">
                          {discount > 0 && (
                            <span className="text-xs bg-primary text-white px-2 py-0.5 rounded font-bold">
                              {discount}% OFF
                            </span>
                          )}
                          {snack.originalPrice && (
                            <span className="text-xs text-muted-foreground line-through">
                              ${snack.originalPrice.toFixed(2)}
                            </span>
                          )}
                          <span className="text-primary font-bold">${snack.price.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex gap-3 text-sm">
                        <span className="text-muted-foreground">
                          <span className="font-medium text-primary">Company:</span> {snack.company}
                        </span>
                        <span className="text-muted-foreground">
                          <span className="font-medium text-primary">Category:</span> {snack.category}
                        </span>
                      </div>
                      {snack.description && (
                        <p className="text-sm text-muted-foreground mt-1">{snack.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default SearchBar;
