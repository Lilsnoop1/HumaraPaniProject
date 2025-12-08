"use client";
import { createContext, useContext, useState } from "react";

const LoginModalContext = createContext<any>(null);

export function LoginModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEmployee, setIsEmployee] = useState(false);

  return (
    <LoginModalContext.Provider value={{ isOpen, setIsOpen, isEmployee, setIsEmployee }}>
      {children}
    </LoginModalContext.Provider>
  );
}

export const useLoginModal = () => useContext(LoginModalContext);