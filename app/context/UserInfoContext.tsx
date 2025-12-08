"use client";
import { createContext, useContext, useState } from "react";

const UserInfoContext = createContext<any>(null);

export function UserInfoProvider({ children }: { children: React.ReactNode }) {
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  const [street,setStreet] = useState<string>();
  const [building,setBuilding] = useState<string>();
  const [city,setCity] = useState<string>("");

  return (
    <UserInfoContext.Provider value={{ 
      phoneNumber, 
      setPhoneNumber,street,setStreet,building,setBuilding,city,setCity
    }}>
      {children}
    </UserInfoContext.Provider>
  );
}

export const useUserInfo = () => useContext(UserInfoContext);
