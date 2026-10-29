"use client";

import { CheckIcon } from "@phosphor-icons/react";

export function ServicesPackageFeatures({ features }: { features: string[] }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" weight="bold" />
          {feature}
        </li>
      ))}
    </ul>
  );
}
