"use client";

import { createContext, useContext, useState } from "react";
import type { ServiceSlug } from "@/config/services";

export type EnquiryServiceValue = ServiceSlug | "other";

interface EnquiryContextValue {
  isOpen: boolean;
  selectedService: EnquiryServiceValue;
  openEnquiry: (service?: EnquiryServiceValue) => void;
  closeEnquiry: () => void;
}

const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedService, setSelectedService] =
    useState<EnquiryServiceValue>("other");

  const openEnquiry = (service?: EnquiryServiceValue) => {
    setSelectedService(service ?? "other");
    setIsOpen(true);
  };

  const closeEnquiry = () => {
    setIsOpen(false);
  };

  return (
    <EnquiryContext.Provider
      value={{ isOpen, selectedService, openEnquiry, closeEnquiry }}
    >
      {children}
    </EnquiryContext.Provider>
  );
}

export function useEnquiryModal(): EnquiryContextValue {
  const ctx = useContext(EnquiryContext);
  if (!ctx) {
    throw new Error("useEnquiryModal must be used inside EnquiryProvider");
  }
  return ctx;
}
