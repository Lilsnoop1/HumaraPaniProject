
"use client";
import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

type Coordinates = { lat: number; lng: number };

type LocationContextValue = {
  selectedAddress: string;
  setSelectedAddress: Dispatch<SetStateAction<string>>;
  coordinates: Coordinates;
  setCoordinates: Dispatch<SetStateAction<Coordinates>>;
};

const LocationContext = createContext<LocationContextValue | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [coordinates, setCoordinates] = useState<Coordinates>({ lat: 24.8607, lng: 67.0011 });

  return (
    <LocationContext.Provider value={{
      selectedAddress,
      setSelectedAddress,
      coordinates,
      setCoordinates,
    }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within LocationProvider");
  }
  return context;
};
