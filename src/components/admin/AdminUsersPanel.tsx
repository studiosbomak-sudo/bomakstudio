"use client";

import { useEffect, useState, useTransition } from "react";
import { UsersIcon } from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format-date";
import type { Profile, UserRole } from "@/lib/types";

type Counts = { all: number; clients: number; admins: number };

function initials(profile: Profile) {
  const source = (profile.full_name || profile.email || "?").trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function AdminUsersPanel() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [counts, setCounts] = useState<Counts>({ all: 0, clients: 0, admins: 0 });
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function load() {
    setError(null);
    const res = await fetch("/api/admin/users");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load users");
    setUsers(data.users ?? []);
    setCounts(data.counts ?? { all: 0, clients: 0, admins: 0 });
  }

  useEffect(() => {
    startTransition(() => {
      load().catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
    });
  }, []);

  async function setRole(id: string, role: UserRole) {
    setMessage(null);
    setError(null);
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to update role");
      return;
    }
    setMessage("Role updated.");
    await load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Access
        </p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">Users</h1>
        <p className="mt-3 text-muted-foreground">
          Everyone who has signed up — clients and admins.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "All signups", value: counts.all },
          { label: "Clients", value: counts.clients },
          { label: "Admins", value: counts.admins },
        ].map((card) => (
          <Card key={card.label} className="border-border/70">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-sm text-muted-foreground">
                {card.label}
              </CardTitle>
              <UsersIcon className="size-4 text-primary" weight="duotone" />
            </CardHeader>
            <CardContent>
              <p className="font-display text-4xl text-primary">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-primary">{message}</p> : null}

      <div className="space-y-3">
        {users.map((user) => (
          <div
            key={user.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card/70 px-4 py-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Avatar size="lg">
                {user.avatar_url ? (
                  <AvatarImage src={user.avatar_url} alt="" />
                ) : null}
                <AvatarFallback className="bg-primary/15 text-primary">
                  {initials(user)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {user.full_name || "Unnamed"}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {user.email || "No email"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Joined {formatDateTime(user.created_at)}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                {user.role}
              </Badge>
              {user.role === "client" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => setRole(user.id, "admin")}
                >
                  Make admin
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={pending}
                  onClick={() => setRole(user.id, "client")}
                >
                  Make client
                </Button>
              )}
            </div>
          </div>
        ))}
        {!pending && users.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
            No signed-up users yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
