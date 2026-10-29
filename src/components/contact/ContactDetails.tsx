"use client";

import {
  ClockIcon,
  EnvelopeSimpleIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react";

type ContactDetailsProps = {
  email: string;
  phone: string;
  address: string;
};

export function ContactDetails({ email, phone, address }: ContactDetailsProps) {
  return (
    <div className="mt-10 flex flex-col gap-4">
      <a
        href={`mailto:${email}`}
        className="inline-flex items-center gap-3 text-foreground hover:text-primary"
      >
        <span className="flex size-10 items-center justify-center border border-border bg-card">
          <EnvelopeSimpleIcon className="size-5 text-primary" />
        </span>
        {email}
      </a>
      <p className="inline-flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center border border-border bg-card">
          <PhoneIcon className="size-5 text-primary" />
        </span>
        <span className="pt-2 text-muted-foreground">{phone}</span>
      </p>
      <p className="inline-flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center border border-border bg-card">
          <MapPinIcon className="size-5 text-primary" />
        </span>
        <span className="pt-2 text-muted-foreground">{address}</span>
      </p>
      <p className="inline-flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center border border-border bg-card">
          <ClockIcon className="size-5 text-primary" />
        </span>
        <span className="pt-2 text-muted-foreground">
          Mon–Sat 9:00–18:00 · Sunday on request
        </span>
      </p>
    </div>
  );
}
