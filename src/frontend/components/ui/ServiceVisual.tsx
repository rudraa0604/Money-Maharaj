import Image from "next/image";
import type { ServiceConfig } from "@/config/services";
import { ServiceObjectDynamic } from "@/frontend/components/three/ServiceObjectDynamic";
import { cn } from "@/frontend/lib/utils";

export interface ServiceVisualProps {
  service: ServiceConfig;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  float?: boolean;
}

/**
 * Renders the service photo inside a soft curved full-bleed frame.
 * Square/portrait graphics receive a blurred ambient backdrop layer of the
 * same image so there are no stark empty sidebars on dark cards.
 */
export function ServiceVisual({
  service,
  alt,
  className,
  sizes = "(max-width: 1024px) 100vw, 440px",
  priority = false,
  float = false,
}: ServiceVisualProps) {
  if (!service.image) {
    return (
      <div
        className={cn(
          "relative h-full w-full overflow-hidden",
          float && "animate-float-gentle",
          className
        )}
      >
        <ServiceObjectDynamic objectId={service.object3dId} />
      </div>
    );
  }

  const isContain =
    service.imageFit !== "cover" && service.imageFit !== "cover-crop-border";

  const fitClass =
    service.imageFit === "cover"
      ? "object-cover object-center"
      : service.imageFit === "cover-crop-border"
        ? "object-cover object-center scale-[1.04]"
        : service.lightFrame
          ? "object-contain object-center p-3 sm:p-4"
          : "object-contain object-center";

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden",
        service.lightFrame ? "bg-white" : "bg-[#0B1D32]",
        float && "animate-float-gentle",
        className
      )}
    >
      {/* Ambient blurred fill behind portrait/square graphics so sides never look empty */}
      {isContain && !service.lightFrame ? (
        <>
          <Image
            src={service.image}
            alt=""
            aria-hidden="true"
            fill
            sizes={sizes}
            className="pointer-events-none scale-125 object-cover object-center opacity-85 blur-xl saturate-125"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#081526]/15 via-transparent to-[#081526]/30"
          />
        </>
      ) : null}

      <Image
        src={service.image}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn(
          "relative z-10 transition-transform duration-500 group-hover/spot:scale-[1.02]",
          fitClass
        )}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] ring-1 ring-inset ring-white/15"
      />
    </div>
  );
}
