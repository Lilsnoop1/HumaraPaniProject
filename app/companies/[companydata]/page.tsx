"use client"
import { useProducts } from '@/app/context/ProductsContext';
import { CompanyProductsClient } from './CompanyProductsClient';
import type { Product } from '@/app/Data/database';

interface CompanyPageProps {
  params: {
    companydata: string;
  };
}

const normalizeSlug = (slug: string) => slug.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const getCompanyProducts = (companySlug: string, products: Product[]): Product[] => {
  const normalizedSlug = normalizeSlug(companySlug);

  return products.filter((product) =>
    normalizeSlug(product.company) === normalizedSlug
  );
};
export default function CompanyProductsPage({ params }: CompanyPageProps) {
  const { products } = useProducts();
  const companyName = params.companydata;
  const companyProducts = getCompanyProducts(companyName, products);
  if (companyProducts.length === 0) {
    return (
      <div className="container mx-auto p-8 text-center">
        <h1 className="text-3xl font-bold text-red-600">Company Not Found 🙁</h1>
        <p className="mt-4 text-gray-600">
          No products found for &ldquo;{companyName.replace(/-/g, ' ')}&rdquo;.
        </p>
      </div>
    );
  }
  return (
    <CompanyProductsClient 
      companyName={companyName} 
      initialProducts={companyProducts} 
    />
  );
}