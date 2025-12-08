"use client";
import { useLoginModal } from "@/app/context/LoginModalContext";
import Image from "next/image";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/solid";
import {signOut, useSession } from "next-auth/react"
import AccountInfo from "./AccountInfo";
import LocationSelector from "./LocationSelector";
import Link from "next/link";
import { useState } from "react";
import { useProducts } from "../context/ProductsContext";
import { useCartContext } from "../context/CartContext";


const Navbar: React.FC = () => {
    const { setIsOpen, setIsEmployee } = useLoginModal();
    const { cartProduct, CartOpen, isCartOpen } = useCartContext();
    const [add,setadd]= useState();
    const { data: session } = useSession();
    const { products, bulkAddProducts, refreshProducts } = useProducts();

    // const sendProducts = async () => {
    //   try {
    //     // For demo purposes, we'll load from static data initially
    //     // In production, this would load from a JSON file or API
    //     const { data: staticData } = await import("../Data/database");

    //     // Strip out the "id" field because backend doesn't accept it
    //     const cleaned = staticData.map(({ id, ...rest }) => rest);

    //     await bulkAddProducts(cleaned);
    //     await refreshProducts(); // Refresh the context after bulk add

    //     console.log("Bulk upload success");
    //   } catch (err) {
    //     console.error("Failed to insert products", err);
    //   }
    // };


    

  return (
    <>
      {/* Location Banner for Small Screens */}
      <div className="md:hidden bg-[#FCD4C7] py-2 px-4 w-full">
        <div className="flex items-center gap-2 justify-center">
          <div className="relative w-4 h-4">
            <Image
              src="/images/location-pin (1).png"
              alt="Cravio Location"
              fill
            />
          </div>
          <LocationSelector />
        </div>
      </div>
      
      {/* Main Navbar */}
      <div className="flex flex-row justify-between py-3 px-5 items-center gap-5 w-full">
        <Link href={"/"}>
          <div className="flex flex-row md:gap-5 gap-2 w-fit flex-none ">
            <img src="./images/Watertanker .png" className="w-15 sm:w-25 h-auto rounded-sm md:rounded-lg lg:rounded-xl"/>
            <p className="self-center font-brasika text-primary hidden sm:text-sm md:block md:text-lg lg:text-2xl">Humara Pani</p>
          </div>
        </Link>
        {/* <button onClick={sendProducts} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Submit Products
        </button> */}
        
        {/* Location Selector for Desktop */}
        <div className="hidden md:flex md:relative w-100 flex-row bg-accents py-1 px-1 md:py-2 md:px-2 gap-5 items-center md:px-5 justify-center items-center rounded-lg">
            <div className="relative w-5 h-5 md:w-9 md:h-7">
                <Image
                src="/images/location-pin.png"
                alt="Cravio Location"
                fill
                />
            </div>
            <LocationSelector/>
        </div>
        {session?<AccountInfo session={session} onSignOut={signOut}/>:
      <div className="flex flex-row gap-2 justify-end w-fit">
            <button className="px-10 cursor-pointer md:px-30 py-2 hover:bg-secondary hover:text-accents w-full font-sifonn rounded-md bg-primary text-accents text-xs md:text-lg"
            onClick={()=>{setIsOpen(true);setIsEmployee(false)}}
            >Login/Sign Up</button>
        </div>}
        {session && (
          <div className="hidden md:flex gap-2">
            <Link href="/add-product">
              <button className="bg-primary text-accents px-4 py-2 rounded-lg hover:bg-secondary text-sm">
                Add Product
              </button>
            </Link>
            <Link href="/seller/orders">
              <button className="bg-primary text-accents px-4 py-2 rounded-lg hover:bg-secondary text-sm">
                Manage Orders
              </button>
            </Link>
          </div>
        )}
        <div className="hidden md:block relative">
            <div className="relative w-20 h-20">
                <Image
                    src="/images/tank-truck.png"
                    alt="Cart"
                    fill
                />
            </div>
            <div className="rounded-full w-6 h-6 bg-secondary absolute bottom-[-5] right-0 text-accents text-md text-center">
              {cartProduct?.length > 0 ? cartProduct?.length : 0}
            </div>
        </div>
        {/* <div className="block md:hidden">
            <Bars3Icon className="h-5 w-5" onClick={()=>{console.log("hello");
            }}/>
        </div> */}
        
      </div>
    </>
  )
}

export default Navbar