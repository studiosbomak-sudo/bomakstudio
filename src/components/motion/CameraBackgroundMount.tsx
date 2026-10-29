"use client";

import dynamic from "next/dynamic";

const CameraBackground = dynamic(
  () =>
    import("@/components/motion/CameraBackground").then(
      (m) => m.CameraBackground,
    ),
  { ssr: false },
);

/** Client-only mount so the R3F canvas never touches SSR. */
export function CameraBackgroundMount() {
  return <CameraBackground />;
}
