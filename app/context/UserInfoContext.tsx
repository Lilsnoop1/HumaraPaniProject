
"use client";
import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

type UserInfoContextValue = {
  phoneNumber: string;
  setPhoneNumber: Dispatch<SetStateAction<string>>;
  street?: string;
  setStreet: Dispatch<SetStateAction<string | undefined>>;
  building?: string;
  setBuilding: Dispatch<SetStateAction<string | undefined>>;
  city: string;
  setCity: Dispatch<SetStateAction<string>>;
};

const UserInfoContext = createContext<UserInfoContextValue | undefined>(undefined);

export function UserInfoProvider({ children }: { children: ReactNode }) {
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

export const useUserInfo = () => {
  const context = useContext(UserInfoContext);
  if (!context) {
    throw new Error("useUserInfo must be used within UserInfoProvider");
  }
  return context;
};
