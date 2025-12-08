import "./globals.css";
import localFont from "next/font/local"
import { LoginModalProvider } from "./context/LoginModalContext";
import {LoginModal} from "./components/LoginModal";
import { ProductModalProvider } from "./context/ProductModalContext";
import { CartProvider } from "./context/CartContext";
import { LocationProvider } from "./context/LocationContext";
import { UserInfoProvider } from "./context/UserInfoContext";
import { ProductsProvider } from "./context/ProductsContext";
import ProductModal from "./components/ProductModal";
import Cart from "./components/Cart";
import MobileCartButton from "./components/MobileCartButton";
import PendingOrdersBanner from "./components/PendingOrdersBanner";
import Headband from "./components/Headband";
import Navbar from "./components/Navbar";
import Subnav from "./components/Subnav";
import Provider from "./context/SessionProvider";

const sifonnFont = localFont({
  src: "./fonts/Sifonn-Pro.ttf",
  variable: "--font-sifonn",
});

const brasikaFont = localFont({
  src: "./fonts/brasika-display-trial.otf",
  variable: "--font-brasika",
});
const dansonFont = localFont({
  src: "./fonts/DANSON-BOLD.otf",
  variable: "--font-danson",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${sifonnFont.variable} ${brasikaFont.variable}`}>
        <Provider>
          <ProductsProvider>
            <ProductModalProvider>
              <LoginModalProvider >
                <CartProvider>
                  <LocationProvider>
                    <UserInfoProvider>
                  <Headband/>
                  <Navbar/>
                  <Subnav/>
                  <div className="flex">
                    {children}
                    <Cart/>
                  </div>
                  <MobileCartButton />
                  <PendingOrdersBanner />
                  <LoginModal />
                  <ProductModal/>
                    </UserInfoProvider>
                  </LocationProvider>
                </CartProvider>
              </LoginModalProvider>
            </ProductModalProvider>
          </ProductsProvider>
        </Provider>
      </body>
    </html>
  );
}