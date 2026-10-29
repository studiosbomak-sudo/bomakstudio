"use client";

import {
  EnvelopeSimpleIcon,
  HouseIcon,
  InfoIcon,
  ListIcon,
  ReceiptIcon,
} from "@phosphor-icons/react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

const icons = {
  homepage: HouseIcon,
  header: ListIcon,
  about: InfoIcon,
  orders: ReceiptIcon,
  inbox: EnvelopeSimpleIcon,
} as const;

export type AdminComingSoonIcon = keyof typeof icons;

type AdminComingSoonProps = {
  title: string;
  description: string;
  icon: AdminComingSoonIcon;
};

export function AdminComingSoon({
  title,
  description,
  icon,
}: AdminComingSoonProps) {
  const IconComponent = icons[icon];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl text-foreground">{title}</h1>
      <Empty className="border border-border bg-card">
        <EmptyHeader>
          <EmptyMedia variant="icon" className="bg-muted text-foreground">
            <IconComponent />
          </EmptyMedia>
          <EmptyTitle className="text-foreground">{title}</EmptyTitle>
          <EmptyDescription className="text-muted-foreground">
            {description} Editable in a later phase.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
