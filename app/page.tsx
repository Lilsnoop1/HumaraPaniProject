import SearchBar from "./components/SearchBar"
import Carousel from "./components/Carousel"
import Categories from "./components/Categories"
import Deals from "./components/Deals"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
export default async function page ({searchParams}:{searchParams: Promise<{query?:string}>}){
    const session = await getServerSession(authOptions);
    const query = (await searchParams).query;
  return (
        <main>
            <SearchBar query={query}/>
            {/* <div className="relative md:px-20 md:py-5 px-4 py-10 md:mt-10 ">
                <div className=" bg-primary md:px-10 md:py-10 py-5 px-5 w-fit rounded-2xl">
                    <div className="font-brasika flex flex-col justify-start md:w-12/20 w-1/2 md:gap-5 gap-2">
                        <p className="text-accents text-md md:text-2xl lg:text-3xl tracking-wide leading-snug w-fit">Satisfy Your Snack and Sweet Cravings with Cravio</p>
                        <div className="md:py-5 md:px-3 py-3 px-1 text-center bg-secondary text-accents md:text-md lg:text-lg 
                        md:w-11/20 text-xs  rounded-xl">
                            {session?"Explore Snacks":"Sign Up to Place an Order"}
                        </div>
                    </div>
                        <img src="./images/hero1.jpeg" className="md:h-50 md:w-50 h-30 w-30 absolute lg:top-1 lg:right-50 top-5 right-23 shadow-[10px_-13px_10px_rgba(0,0,0,0.15)] z-1 rounded-2xl"/>
                        <img src="./images/hero2.jpeg" className="md:h-50 md:w-50 h-30 w-30 absolute lg:top-30 lg:right-25 bottom-[20] right-8 shadow-[10px_13px_10px_rgba(0,0,0,0.15)] z-0 rounded-2xl "/>
                    </div>
            </div> */}
            <div className="relative md:px-20 md:py-10 px-4 py-8 md:mt-10 overflow-hidden">
                <div className="bg-primary md:px-12 md:py-16 py-8 px-6 rounded-3xl shadow-2xl font-brasika">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                        {/* Text Content */}
                        <div className="flex flex-col justify-center md:w-1/2 w-full md:gap-6 gap-4 z-10">
                            <h1 className="text-white text-2xl md:text-4xl lg:text-5xl font-bold tracking-wide leading-tight">
                                Humara Pani
                            </h1>
                            <p className="text-blue-50 text-lg md:text-2xl lg:text-3xl font-medium leading-relaxed">
                                Providing Clean Water Reliably
                            </p>
                            <div className="md:py-4 md:px-6 py-3 px-4 text-center bg-white font-sifonn text-secondary font-semibold md:text-lg text-base md:w-3/4 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer shadow-lg">
                                {session ? "Book Water Delivery Now" : "Sign Up to Place an Order"}
                            </div>
                        </div>
                        
                        {/* Water Tanker Image */}
                        <div className="md:w-1/2 w-full flex justify-center md:justify-end">
                            <img 
                                src="https://i.dawn.com/large/2015/05/554d583aab417.jpg" 
                                alt="Water Tanker"
                                className="md:h-80 md:w-96 h-48 w-full object-cover rounded-2xl shadow-2xl transform hover:scale-105 transition-transform duration-300"
                            />
                        </div>
                    </div>
                </div>
            </div>
            {/* <Carousel></Carousel> */}
            <Categories/>
            <Deals Name="Free Delivery"/>
            <Deals Name="New Arrivals"/>
            <Deals Name="Best Deals!"/>
        </main>
  )
}
