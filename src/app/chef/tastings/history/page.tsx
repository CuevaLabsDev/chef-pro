"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { statusColor, formatDate } from "@/lib/utils";

interface Session {
  id: string;
  date: string;
  status: string;
  location: { name: string };
  tastingPeriod: { name: string };
  items: { id: string }[];
}

export default function HistoryPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tastings")
      .then((r) => r.json())
      .then((data) => setSessions(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-foreground">Tasting History</h1>

      {sessions.length === 0 ? (
        <Card className="text-center py-10">
          <p className="text-muted-foreground">No tasting sessions found</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Card
              key={s.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/chef/tastings/${s.id}`)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{s.location.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {s.tastingPeriod.name} &middot; {formatDate(s.date)}
                  </p>
                </div>
                <div className="text-right">
                  <Badge className={statusColor(s.status)}>{s.status.replace("_", " ")}</Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    {s.items.length} item{s.items.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
