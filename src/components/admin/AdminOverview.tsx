"use client";

import Link from "next/link";
import {
  ArticleIcon,
  ArrowUpRightIcon,
  CreditCardIcon,
  DatabaseIcon,
  EnvelopeSimpleIcon,
  ImagesIcon,
  PackageIcon,
  ReceiptIcon,
  SparkleIcon,
  UsersIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AdminOverviewProps = {
  projectCount: number;
  postCount: number;
  packageCount: number;
  orderCount: number;
  pendingOrderCount: number;
  unreadInquiryCount: number;
  userCount: number;
  supabaseReady: boolean;
  stripeLabel: string;
  stripeReady: boolean;
};

export function AdminOverview({
  projectCount,
  postCount,
  packageCount,
  orderCount,
  pendingOrderCount,
  unreadInquiryCount,
  userCount,
  supabaseReady,
  stripeLabel,
  stripeReady,
}: AdminOverviewProps) {
  const cards = [
    {
      label: "Signed-up users",
      value: userCount,
      href: "/admin/users",
      icon: UsersIcon,
    },
    {
      label: "Portfolio projects",
      value: projectCount,
      href: "/admin/portfolio",
      icon: ImagesIcon,
    },
    {
      label: "Blog posts",
      value: postCount,
      href: "/admin/blog",
      icon: ArticleIcon,
    },
    {
      label: "Active packages",
      value: packageCount,
      href: "/admin/packages",
      icon: PackageIcon,
    },
    {
      label: "Orders",
      value: orderCount,
      href: "/admin/orders",
      icon: ReceiptIcon,
      hint: pendingOrderCount > 0 ? `${pendingOrderCount} pending` : undefined,
    },
    {
      label: "Unread inbox",
      value: unreadInquiryCount,
      href: "/admin/inbox",
      icon: EnvelopeSimpleIcon,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="studio-welcome relative overflow-hidden rounded-[28px] p-6 sm:p-8">
        <div
          className="studio-orb pointer-events-none absolute -right-6 -top-8 size-36 rounded-full bg-primary/20 blur-2xl"
          aria-hidden
        />
        <div className="relative max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <SparkleIcon className="size-3.5" weight="duotone" />
            Studio Control
          </div>
          <h1 className="mt-4 font-display text-4xl tracking-tight md:text-5xl">
            Good to see you
          </h1>
          <p className="mt-3 text-muted-foreground">
            Your calm command center for Bomak — site copy, portfolio, bookings,
            client galleries (60-day downloads), inbox, and payments.
          </p>
          <p className="mt-3 text-sm text-muted-foreground">
            To send a client their photos/video, open{" "}
            <Link href="/admin/deliveries" className="text-primary underline-offset-2 hover:underline">
              Deliveries
            </Link>
            , upload files, then publish. Clients pick them up under dashboard →
            My downloads.
          </p>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group studio-nav-group"
              style={{ animationDelay: `${80 + index * 45}ms` }}
            >
              <Card className="h-full border-border/70 transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/40">
                <CardHeader className="flex-row items-start justify-between gap-3">
                  <div>
                    <CardDescription>{card.label}</CardDescription>
                    <p className="mt-3 font-display text-4xl text-primary">{card.value}</p>
                    {card.hint ? (
                      <p className="mt-2 text-xs text-muted-foreground">{card.hint}</p>
                    ) : null}
                  </div>
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition duration-300 group-hover:scale-110 group-hover:shadow-[0_10px_24px_rgba(0,167,242,0.25)]">
                    <Icon className="size-5" weight="duotone" />
                  </span>
                </CardHeader>
                <CardContent>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground transition group-hover:text-primary">
                    Open
                    <ArrowUpRightIcon className="size-3.5" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="border-border/70">
        <CardHeader>
          <CardTitle className="font-display text-xl">Systems</CardTitle>
          <CardDescription>
            Secret API keys stay in environment variables — never in the database.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/25 px-3 py-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <DatabaseIcon className="size-4" weight="duotone" />
            </span>
            <span className="flex-1">Supabase</span>
            <Badge variant={supabaseReady ? "default" : "secondary"}>
              {supabaseReady ? "Ready" : "Add env vars"}
            </Badge>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/25 px-3 py-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CreditCardIcon className="size-4" weight="duotone" />
            </span>
            <span className="flex-1">Stripe</span>
            <Badge variant={stripeReady ? "default" : "secondary"}>{stripeLabel}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
