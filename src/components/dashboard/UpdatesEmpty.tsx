"use client";

import { NewspaperIcon } from "@phosphor-icons/react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function UpdatesEmpty() {
  return (
    <Empty className="border border-border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <NewspaperIcon />
        </EmptyMedia>
        <EmptyTitle>No updates yet</EmptyTitle>
        <EmptyDescription>
          Studio notes and booking reminders will show up here.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
