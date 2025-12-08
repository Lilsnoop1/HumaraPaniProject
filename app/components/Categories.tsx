"use client"
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';

export const categories = [
  {
    name: "Tank Cleaning Service",
    image: "/images/tank-truck.png",
    count: 3
  },
  {
    name: "Water Tanker Service",
    image: "/images/tank-truck.png",
    count: 5
  }
];


interface Company {
  name: string;
  image: string;
  productCount: number;
}

export default function Categories() {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllCompanies, setShowAllCompanies] = useState(false);
  const { products } = useProducts();

  const categoriesWithCounts = categories.map((cat) => ({
    ...cat,
    count: products.filter((product) => product.category === cat.name).length,
  }));

  // Get unique companies from data
  const companiesMap = new Map<string, { image: string; count: number }>();
  products.forEach((product) => {
    if (companiesMap.has(product.company)) {
      const existing = companiesMap.get(product.company)!;
      companiesMap.set(product.company, { ...existing, count: existing.count + 1 });
    } else {
      companiesMap.set(product.company, { image: product.companyImage, count: 1 });
    }
  });

  const companies: Company[] = Array.from(companiesMap.entries()).map(([name, info]) => ({
    name,
    image: info.image,
    productCount: info.count,
  }));

  const [slidesToScroll, setSlidesToScroll] = useState(1);

  // Responsive slidesToScroll
  useEffect(() => {
    const handleResize = () => {
      setSlidesToScroll(window.innerWidth >= 768 ? 1 : 1);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    slidesToScroll,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const getPageTitle = () => {
    return selectedIndex === 0 ? 'All categories' : 'Our Brands';
  };

  // Determine how many items to show based on screen size and showAll state
  const getVisibleCategories = () => {
    if (showAllCategories) return categoriesWithCounts;
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      return categoriesWithCounts.slice(0, 6);
    }
    return categoriesWithCounts.slice(0, 3);
  };

  const getVisibleCompanies = () => {
    if (showAllCompanies) return companies;
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      return companies.slice(0, 5);
    }
    return companies.slice(0, 3);
  };

  const visibleCategories = getVisibleCategories();
  const visibleCompanies = getVisibleCompanies();

  return (
    <section className="py-8 px-6">
      <div className="w-full md:max-w-5xl mx-auto flex flex-col gap-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-danson text-2xl md:text-3xl font-bold text-slate-800">
              {getPageTitle()}
            </h2>
          </div>
          {selectedIndex === 0 && !showAllCategories && (
            <button 
              onClick={() => setShowAllCategories(true)}
              className="group flex items-center gap-2 text-slate-700 hover:text-amber-600 font-sifonn font-semibold transition-colors duration-300"
            >
              <span className="text-sm md:text-base">View All ({categoriesWithCounts.length})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          )}
          {selectedIndex === 1 && !showAllCompanies && (
            <button 
              onClick={() => setShowAllCompanies(true)}
              className="group flex items-center gap-2 text-slate-700 hover:text-amber-600 font-sifonn font-semibold transition-colors duration-300"
            >
              <span className="text-sm md:text-base">View All ({companies.length})</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
          )}
        </div>

        {/* Carousel Container */}
        <div className="relative w-full md:max-w-4xl lg:max-w-6xl mx-auto px-10">
          {/* Carousel Viewport */}
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex">
              {/* Categories Slide */}
              <div className="flex-[0_0_100%] min-w-0 px-2 ">
                <div className="flex flex-wrap md:gap-10 gap-5 md:px-3 justify-start items-center sm:justify-start">
                  {visibleCategories.map((category, index) => (
                    <Link
                      href={`/category/${category.name}`}
                      key={index}
                    >
                      <div className="group flex flex-col items-center gap-3">
                        <div className="relative overflow-hidden rounded-xl bg-slate-100 w-18 h-18 md:w-24 md:h-24 shadow-sm hover:shadow-md transition-all duration-300">
                          <img
                            src={category.image}
                            alt={category.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                        <div className="text-center">
                          <p className="font-sifonn text-sm md:text-left font-semibold text-slate-700 group-hover:text-primary transition-colors duration-300">
                            {category.name}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {category.count} items
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                {showAllCategories && (
                  <div className="flex justify-center mt-6">
                    <button
                      onClick={() => setShowAllCategories(false)}
                      className="text-sm md:text-base text-slate-700 hover:text-amber-600 font-sifonn font-semibold transition-colors duration-300"
                    >
                      Show Less
                    </button>
                  </div>
                )}
              </div>

              {/* Companies Slide */}
              {companies.length > 0 && (
                <div className="flex-[0_0_100%] min-w-0 px-2">
                  <div className="flex flex-wrap gap-4">
                    {visibleCompanies.map((company, index) => (
                      <Link
                        href={`/companies/${company.name.toLowerCase().replace(/\s+/g, '-')}`}
                        key={index}
                        className="flex-shrink-0"
                      >
                        <div className="group flex flex-col items-center gap-3 p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-200 hover:border-amber-300 min-w-[120px] md:min-w-[150px]">
                          <div className="relative overflow-hidden rounded-lg bg-slate-100 w-20 h-20 md:w-24 md:h-24 shadow-sm">
                            <img
                              src={company.image}
                              alt={company.name}
                              className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-500"
                            />
                          </div>
                          <div className="text-center">
                            <p className="font-sifonn text-xs md:text-sm font-semibold text-slate-700 group-hover:text-primary transition-colors duration-300 line-clamp-2">
                              {company.name}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {company.productCount} products
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                  {showAllCompanies && (
                    <div className="flex justify-center mt-6">
                      <button
                        onClick={() => setShowAllCompanies(false)}
                        className="text-sm md:text-base text-slate-700 hover:text-amber-600 font-sifonn font-semibold transition-colors duration-300"
                      >
                        Show Less
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Arrows */}
          <button
            onClick={scrollPrev}
            className="hidden md:flex items-center justify-center absolute left-[0] top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-3 shadow transition"
            disabled={selectedIndex === 0}
          >
            <img src="./images/right-arrow.png" className="w-5 -scale-x-100" alt="Previous" />
          </button>

          <button
            onClick={scrollNext}
            className="hidden md:flex items-center justify-center absolute right-[0] top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 rounded-full p-3 shadow transition"
            disabled={selectedIndex === scrollSnaps.length - 1}
          >
            <img src="./images/right-arrow.png" className="w-5" alt="Next" />
          </button>

          {/* Dots */}
          <div className="flex justify-center gap-3 mt-8">
            {scrollSnaps.map((_, i) => (
              <button
                key={i}
                onClick={() => scrollTo(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === selectedIndex ? "bg-gray-800 w-5" : "bg-gray-400"
                }`}
                aria-label={`Go to ${i === 0 ? 'categories' : 'companies'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
