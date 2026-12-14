import Image from "next/image";
import NextLink from "next/link";
import { MapPin, Phone, Clock, ShieldAlert, Lock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig, type Locale } from "@/config/site";

export async function Footer({ locale }: { locale: Locale }) {
  const tFooter = await getTranslations({ locale, namespace: "footer" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gold/30 bg-cream-alt/75 pb-20 text-navy-soft sm:pb-16">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="ring-gradient-border inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full p-0.5">
                <Image
                  src="/logo.png"
                  alt={tBrand("name")}
                  width={48}
                  height={48}
                  className="h-full w-full rounded-full bg-white object-cover"
                />
              </span>
              <div>
                <p className="font-heading text-lg font-bold text-navy">
                  {tBrand("name")}
                </p>
                <p className="text-xs font-semibold text-gold">
                  {tBrand("tagline")}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-navy-soft">
              {tFooter("description")}
            </p>
            <p className="mt-3 text-sm font-semibold text-navy">
              {siteConfig.legalName}
            </p>
            <p className="mt-2 text-xs text-muted-slate">
              {tCommon("noWebsitePayments")}
            </p>
          </div>

          <div>
            <h3 className="font-heading text-base font-bold text-navy">
              {tFooter("quickLinksTitle")}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <li>
                <Link href="/" className="hover:text-navy hover:underline">
                  {tNav("home")}
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-navy hover:underline">
                  {tNav("services")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-navy hover:underline">
                  {tNav("about")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-navy hover:underline">
                  {tNav("contact")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-navy hover:underline">
                  {tNav("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-navy hover:underline">
                  {tNav("terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="hover:text-navy hover:underline"
                >
                  {tNav("disclaimer")}
                </Link>
              </li>
            </ul>

            <h4 className="mt-6 font-heading text-sm font-bold text-navy">
              {tFooter("registrationsTitle")}
            </h4>
            <ul className="mt-2 space-y-1 text-xs text-muted-slate">
              <li>AMFI: {siteConfig.registrations.amfiArn}</li>
              <li>{siteConfig.registrations.sebiReg}</li>
              <li>{siteConfig.registrations.irdaiPosp}</li>
              <li>{siteConfig.registrations.cscVle}</li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{tBrand("address")}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-green" aria-hidden="true" />
              <span className="font-semibold text-navy">
                {siteConfig.contact.phoneDisplay}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{tBrand("workingHours")}</span>
            </div>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-gold/35 bg-surface/90 p-4 sm:p-5">
          <div className="flex items-start gap-2.5">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-gold"
              aria-hidden="true"
            />
            <div className="space-y-2 text-xs leading-relaxed text-navy-soft sm:text-sm">
              <p className="font-bold text-navy">{tFooter("disclaimerTitle")}</p>
              <p>{tFooter("disclaimerHi")}</p>
              <p className="text-muted-slate">{tFooter("disclaimerEn")}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-gold/25 pt-5 text-center text-xs text-muted-slate sm:flex-row sm:text-left">
          <p>
            © {year} {siteConfig.legalName} ({siteConfig.brandName}).{" "}
            {tFooter("copyright")}
          </p>
          <NextLink
            href="/admin"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/30 bg-surface px-3 py-1.5 text-xs font-semibold text-navy-soft transition-colors hover:border-gold/60 hover:text-navy"
          >
            <Lock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{tFooter("adminLogin")}</span>
          </NextLink>
        </div>
      </div>
    </footer>
  );
}
