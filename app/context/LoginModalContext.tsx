
"use client";
import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

type LoginModalContextValue = {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  isEmployee: boolean;
  setIsEmployee: Dispatch<SetStateAction<boolean>>;
};

const LoginModalContext = createContext<LoginModalContextValue | undefined>(undefined);

export function LoginModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEmployee, setIsEmployee] = useState(false);

  return (
    <LoginModalContext.Provider value={{ isOpen, setIsOpen, isEmployee, setIsEmployee }}>
      {children}
    </LoginModalContext.Provider>
  );
}

export const useLoginModal = () => {
  const context = useContext(LoginModalContext);
  if (!context) {
    throw new Error("useLoginModal must be used within LoginModalProvider");
  }
  return context;
};
