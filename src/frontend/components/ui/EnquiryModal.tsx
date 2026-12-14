"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ClipboardList, ShieldAlert, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/config/site";
import { useEnquiryModal, type EnquiryServiceValue } from "./EnquiryContext";

type CustomerType =
  | "family"
  | "shopkeeper"
  | "farmer"
  | "senior_citizen"
  | "salaried"
  | "student"
  | "other";

type PreferredTime = "morning" | "afternoon" | "evening";

export function EnquiryModal() {
  const { isOpen, selectedService, closeEnquiry } = useEnquiryModal();
  const locale = useLocale() as Locale;
  const tForm = useTranslations("enquiryForm");
  const tServices = useTranslations("services");

  const [customerType, setCustomerType] = useState<CustomerType>("family");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [stateName, setStateName] = useState("");
  const [service, setService] = useState<EnquiryServiceValue>(selectedService);
  const [preferredTime, setPreferredTime] = useState<PreferredTime>("morning");
  const [note, setNote] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setService(selectedService);
      setError(null);
      setSubmitted(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [selectedService, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeEnquiry();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeEnquiry]);

  if (!isOpen) return null;

  const serviceOptions: EnquiryServiceValue[] = [
    "share-market",
    "mutual-funds",
    "gold-silver",
    "health-insurance",
    "life-insurance",
    "general-insurance",
    "csc-services",
    "sahara-refund",
    "other",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerType,
          name,
          phone,
          city,
          district,
          state: stateName,
          service,
          preferredTime,
          note,
          consent,
          locale,
          website,
        }),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? tForm("genericError"));
        return;
      }

      setSubmitted(true);
      setName("");
      setPhone("");
      setCity("");
      setDistrict("");
      setStateName("");
      setNote("");
      setConsent(false);
    } catch {
      setError(tForm("genericError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-gold/40 bg-surface p-6 text-navy shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={closeEnquiry}
          aria-label={tForm("closeLabel")}
          className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gold/30 bg-warm-white text-navy hover:bg-cream-alt cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {submitted ? (
          <div className="space-y-5 py-6 text-center">
            <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-green text-on-green shadow-md">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </span>
            <h2
              id="enquiry-modal-title"
              className="font-heading text-2xl font-bold text-navy sm:text-3xl"
            >
              {tForm("successTitle")}
            </h2>
            <p className="mx-auto max-w-md text-base leading-relaxed text-navy-soft">
              {tForm("successMessage")}
            </p>
            <div className="rounded-2xl border border-gold/30 bg-warm-white p-4 text-xs text-muted-slate">
              {tForm("safetyWarning")}
            </div>
            <button
              type="button"
              onClick={closeEnquiry}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-green px-7 text-sm font-semibold text-on-green hover:opacity-90 cursor-pointer"
            >
              {tForm("doneButton")}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 pr-10">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-green-light text-gold border border-gold/30">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="enquiry-modal-title"
                  className="font-heading text-xl font-bold text-navy sm:text-2xl"
                >
                  {tForm("title")}
                </h2>
                <p className="text-xs text-muted-slate sm:text-sm">
                  {tForm("subtitle")}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold/30 bg-warm-white p-3 text-xs text-navy-soft">
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <span>{tForm("safetyWarning")}</span>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-3 rounded-xl border border-red-400/60 bg-red-500/15 p-3 text-xs font-semibold text-navy"
              >
                {error}
              </p>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input
                  id="enquiry-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enq-type"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.customerType")}
                  </label>
                  <select
                    id="enq-type"
                    value={customerType}
                    onChange={(e) =>
                      setCustomerType(e.target.value as CustomerType)
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  >
                    {(
                      [
                        "family",
                        "shopkeeper",
                        "farmer",
                        "senior_citizen",
                        "salaried",
                        "student",
                        "other",
                      ] as const
                    ).map((ct) => (
                      <option key={ct} value={ct}>
                        {tForm(`customerTypes.${ct}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="enq-service"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.service")}
                  </label>
                  <select
                    id="enq-service"
                    value={service}
                    onChange={(e) =>
                      setService(e.target.value as EnquiryServiceValue)
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  >
                    {serviceOptions.map((slug) => (
                      <option key={slug} value={slug}>
                        {slug === "other"
                          ? tForm("otherService")
                          : tServices(`${slug}.title`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enq-name"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.name")} *
                  </label>
                  <input
                    id="enq-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={tForm("placeholders.name")}
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-phone"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.phone")} *
                  </label>
                  <input
                    id="enq-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    minLength={10}
                    maxLength={15}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={tForm("placeholders.phone")}
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="enq-city"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.city")} *
                  </label>
                  <input
                    id="enq-city"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={tForm("placeholders.city")}
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-district"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.district")} *
                  </label>
                  <input
                    id="enq-district"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder={tForm("placeholders.district")}
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enq-state"
                    className="block text-xs font-semibold text-navy"
                  >
                    {tForm("fields.state")} *
                  </label>
                  <input
                    id="enq-state"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder={tForm("placeholders.state")}
                    className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enq-time"
                  className="block text-xs font-semibold text-navy"
                >
                  {tForm("fields.preferredTime")} *
                </label>
                <select
                  id="enq-time"
                  value={preferredTime}
                  onChange={(e) =>
                    setPreferredTime(e.target.value as PreferredTime)
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-gold/35 bg-warm-white px-3 text-sm text-navy outline-none focus:border-gold"
                >
                  <option value="morning">{tForm("times.morning")}</option>
                  <option value="afternoon">{tForm("times.afternoon")}</option>
                  <option value="evening">{tForm("times.evening")}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="enq-note"
                  className="block text-xs font-semibold text-navy"
                >
                  {tForm("fields.note")}
                </label>
                <textarea
                  id="enq-note"
                  rows={2}
                  maxLength={300}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={tForm("placeholders.note")}
                  className="mt-1 w-full rounded-xl border border-gold/35 bg-warm-white p-3 text-sm text-navy outline-none focus:border-gold"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-navy-soft cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gold/40 accent-green"
                />
                <span>{tForm("consentText")}</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="h-12 w-full rounded-2xl bg-green text-base font-bold text-on-green shadow-md transition-all hover:bg-gold disabled:opacity-50 cursor-pointer"
              >
                {busy ? tForm("submitting") : tForm("submitButton")}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
