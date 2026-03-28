"use client";

import { useEffect, useState } from "react";
import { KitForm } from "../_components/KitForm";
import { fetchKitDetail } from "@/lib/api";
import { Kit } from "@/lib/types";
import { toast } from "sonner";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditKitPage() {
  const params = useParams();
  const [kit, setKit] = useState<Kit | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchKitDetail(params.id as string);
        setKit(data);
      } catch (error) {
        toast.error("Failed to load kit");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params.id]);

  if (loading) {
    return <div className="space-y-6">
        <Skeleton className="h-8 w-[200px]" />
        <Skeleton className="h-[500px] w-full" />
    </div>;
  }

  if (!kit) return <div>Kit not found</div>;

  return (
    <div className="space-y-6">
      <div className="space-y-0.5">
        <h2 className="text-2xl font-bold tracking-tight">Edit Kit</h2>
        <p className="text-muted-foreground">
          Update kit details and attributes.
        </p>
      </div>
      <KitForm initialData={kit} />
    </div>
  );
}
