export type ServiceSlug =
  | "share-market"
  | "mutual-funds"
  | "gold-silver"
  | "health-insurance"
  | "life-insurance"
  | "general-insurance"
  | "csc-services"
  | "sahara-refund";

export type Service3DObjectId =
  | "bar-chart"
  | "coin-stack"
  | "gold-bars"
  | "shield-health"
  | "shield-life"
  | "wallet-general"
  | "id-card"
  | "claim-shield";

export interface ServiceConfig {
  slug: ServiceSlug;
  icon:
    | "TrendingUp"
    | "PieChart"
    | "Coins"
    | "HeartPulse"
    | "ShieldCheck"
    | "Car"
    | "FileBadge"
    | "Landmark";
  object3dId: Service3DObjectId;
  accentTone: "gold" | "green" | "navy";
  image?: string;
  imageFit?: "contain" | "cover-crop-border" | "cover";
  lightFrame?: boolean;
}

export const servicesConfig: readonly ServiceConfig[] = [
  {
    slug: "share-market",
    icon: "TrendingUp",
    object3dId: "bar-chart",
    accentTone: "navy",
    image: "/services/share-market-v2.webp",
    imageFit: "cover",
  },
  {
    slug: "mutual-funds",
    icon: "PieChart",
    object3dId: "coin-stack",
    accentTone: "green",
    image: "/services/mutual-funds-v2.webp",
    imageFit: "cover",
  },
  {
    slug: "gold-silver",
    icon: "Coins",
    object3dId: "gold-bars",
    accentTone: "gold",
    image: "/services/gold-silver.webp",
    imageFit: "cover-crop-border",
  },
  {
    slug: "health-insurance",
    icon: "HeartPulse",
    object3dId: "shield-health",
    accentTone: "green",
    image: "/services/health-insurance.webp",
    imageFit: "cover",
  },
  {
    slug: "life-insurance",
    icon: "ShieldCheck",
    object3dId: "shield-life",
    accentTone: "navy",
    image: "/services/life-insurance-v3.webp",
    imageFit: "cover",
  },
  {
    slug: "general-insurance",
    icon: "Car",
    object3dId: "wallet-general",
    accentTone: "gold",
    image: "/services/general-insurance-v2.webp",
    imageFit: "cover",
  },
  {
    slug: "csc-services",
    icon: "FileBadge",
    object3dId: "id-card",
    accentTone: "navy",
    image: "/services/csc-services-v2.webp",
    imageFit: "cover",
    lightFrame: true,
  },
  {
    slug: "sahara-refund",
    icon: "Landmark",
    object3dId: "claim-shield",
    accentTone: "green",
    image: "/services/sahara-refund-v2.webp",
    imageFit: "cover",
    lightFrame: true,
  },
] as const;

export function getServiceBySlug(slug: string): ServiceConfig | undefined {
  return servicesConfig.find((item) => item.slug === slug);
}
