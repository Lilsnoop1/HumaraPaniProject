"use client";
import { createContext, useContext, useState } from "react";

const LocationContext = createContext<any>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [coordinates, setCoordinates] = useState<{lat: number, lng: number}>({lat: 24.8607, lng: 67.0011});

  return (
    <LocationContext.Provider value={{ 
      selectedAddress, 
      setSelectedAddress, 
      coordinates, 
      setCoordinates 
    }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => useContext(LocationContext);
