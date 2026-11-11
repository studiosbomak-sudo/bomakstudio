"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  CalendarPlusIcon,
  ImagesIcon,
  PackageIcon,
  SparkleIcon,
  UserCircleIcon,
} from "@phosphor-icons/react";
import { UpdatesEmpty } from "@/components/dashboard/UpdatesEmpty";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format-date";
import type { StudioUpdate } from "@/lib/types";

export function DashboardHome({
  firstName,
  orderCount,
  updates,
}: {
  firstName: string;
  orderCount: number;
  updates: StudioUpdate[];
}) {
  const shortcuts = [
    {
      href: "/services",
      label: "Book a package",
      body: "Choose a session that fits your story.",
      icon: CalendarPlusIcon,
    },
    {
      href: "/dashboard/orders",
      label: "View orders",
      body:
        orderCount > 0
          ? `${orderCount} booking${orderCount === 1 ? "" : "s"} on file.`
          : "Track bookings and payment status.",
      icon: PackageIcon,
    },
    {
      href: "/dashboard/galleries",
      label: "My downloads",
      body: "Receive delivered photos and video here (60 days after publish).",
      icon: ImagesIcon,
    },
    {
      href: "/dashboard/profile",
      label: "Edit profile",
      body: "Details and email notification prefs.",
      icon: UserCircleIcon,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="studio-welcome relative overflow-hidden rounded-[28px] p-6 sm:p-8">
        <div
          className="studio-orb pointer-events-none absolute -right-8 -top-10 size-40 rounded-full bg-primary/20 blur-2xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <SparkleIcon className="size-3.5" weight="duotone" />
              Your Bomak home
            </div>
            <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 text-muted-foreground">
              Bookings, studio news, and your delivered photos & video live here.
              When a gallery is ready, open <span className="text-foreground">My downloads</span>.
            </p>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/galleries" />}
            size="lg"
          >
            My downloads
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {shortcuts.map((item, index) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="studio-nav-group group"
              style={{ animationDelay: `${80 + index * 50}ms` }}
            >
              <Card className="h-full border-border/70 transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/35">
                <CardHeader className="flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">{item.label}</CardTitle>
                    <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
                  </div>
                  <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary transition duration-300 group-hover:scale-110">
                    <Icon className="size-5" weight="duotone" />
                  </span>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              From the studio
            </p>
            <h2 className="mt-1 font-display text-2xl tracking-tight">Updates</h2>
          </div>
          <Badge variant="secondary">{updates.length} live</Badge>
        </div>
        <div className="flex flex-col gap-3">
          {updates.map((update, index) => (
            <Card
              key={update.id}
              className="studio-nav-group border-border/70"
              style={{ animationDelay: `${120 + index * 40}ms` }}
            >
              <CardHeader className="flex-row items-baseline justify-between gap-4">
                <CardTitle className="font-display text-xl">{update.title}</CardTitle>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={update.created_at}
                >
                  {formatDate(update.created_at)}
                </time>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {update.body}
                </p>
              </CardContent>
            </Card>
          ))}
          {updates.length === 0 ? <UpdatesEmpty /> : null}
        </div>
      </section>
    </div>
  );
}
