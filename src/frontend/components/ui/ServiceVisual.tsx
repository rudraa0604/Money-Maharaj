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
 * Renders the user-provided image for mapped services or falls back to
 * the interactive 3D/vector visual for services without a photo asset.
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

  const fitClass =
    service.imageFit === "cover"
      ? "object-cover object-center"
      : service.imageFit === "cover-crop-border"
        ? "object-cover object-center scale-[1.03]"
        : "object-contain object-center p-3";

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden",
        service.lightFrame ? "bg-white" : "bg-[#081526]",
        float && "animate-float-gentle",
        className
      )}
    >
      <Image
        src={service.image}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("transition-transform duration-500", fitClass)}
      />
    </div>
  );
}
