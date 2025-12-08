"use client";

import { Product } from '@/app/Data/database';
import ProductCard from '@/app/components/ProductCard';

interface CompanyProductsClientProps {
    companyName: string;
    initialProducts: Product[];
}


export function CompanyProductsClient({ companyName, initialProducts }: CompanyProductsClientProps) {
  const companyDetails = initialProducts[0];

  return (
    <div className="container mx-auto p-4">
      <div className="text-center mb-10">
        <div className="w-24 h-24 mx-auto mb-4 border rounded-full p-2 flex items-center justify-center">
          <img
            src={companyDetails.companyImage}
            alt={`${companyDetails.company} Logo`}
            className="object-contain w-96 h-96"
          />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 font-sifonn">
          {companyDetails.company} Products
        </h1>
        <p className="text-lg text-gray-500 mt-2 font-sifonn">
          Explore the range of Services from {companyDetails.company}.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {initialProducts.map(product => (
          <ProductCard key={product.id} product={product} dest="company" />
        ))}
      </div>
    </div>
  );
}
