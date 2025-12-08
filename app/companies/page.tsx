"use client"
import Link from "next/link";
import { useProducts } from "../context/ProductsContext";
import type { Product } from "@/app/Data/database";

// --- Data Processing Function ---

/**
 * Extracts a unique list of companies with their logo and a count of their products.
 * @param products The array of all product data.
 * @returns An array of unique company objects.
 */
interface CompanyProfile {
  name: string;
  image: string;
  productCount: number;
}

const getCompanyProfiles = (products: Product[]): CompanyProfile[] => {
  const companyMap = new Map<string, { image: string; count: number }>();

  products.forEach(product => {
    const companyName = product.company;
    
    // Update count and store image (the image will be the same for all products of a company)
    if (companyMap.has(companyName)) {
      companyMap.get(companyName)!.count += 1;
    } else {
      companyMap.set(companyName, {
        image: product.companyImage,
        count: 1,
      });
    }
  });

  // Convert the Map to the desired array format
  return Array.from(companyMap, ([name, { image, count }]) => ({
    name,
    image,
    productCount: count,
  }));
};

// --- React Component ---

export default function CompaniesPage() {
  const { products } = useProducts();
  const companies = getCompanyProfiles(products);
  const normalizeSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-4xl font-brasika mb-8 py-5 text-center text-gray-800">
        Our Water Providers
      </h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {companies.map(company => (
          <div
            key={company.name} 
            className="border border-gray-200 rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow duration-300 flex flex-col items-center text-center bg-white"
          >
            <Link href={`/companies/${normalizeSlug(company.name)}`}>
                {/* Company Logo/Image */}
                <div className="w-24 h-24 mb-4 flex items-center justify-center">
                <img
                    src={company.image}
                    alt={`${company.name} Logo`}
                    className="max-w-full max-h-full object-contain"
                    // You may want to set specific width/height based on layout needs
                />
                </div>
                
                {/* Company Name */}
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {company.name}
                </h2>
                
                {/* Product Count */}
                <p className="text-sm text-gray-600">
                {company.productCount} {company.productCount === 1 ? 'Product' : 'Products'} Listed
                </p>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}