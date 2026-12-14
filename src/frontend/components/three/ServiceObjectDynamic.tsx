"use client";

import dynamic from "next/dynamic";
import type { Service3DObjectId } from "@/config/services";
import { ServiceObjectFallback } from "./ServiceObject3D";

const DynamicService3D = dynamic(() => import("./ServiceObject3D"), {
  ssr: false,
});

export function ServiceObjectDynamic({
  objectId,
}: {
  objectId: Service3DObjectId;
}) {
  return (
    <div className="h-full w-full">
      <DynamicService3D objectId={objectId} />
    </div>
  );
}

export { ServiceObjectFallback };
