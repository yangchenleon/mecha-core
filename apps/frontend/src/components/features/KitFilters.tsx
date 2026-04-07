"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";

interface Manufacturer {
  id: number;
  name: string;
  type: string;
}

export function KitFilters({ manufacturers }: { manufacturers: Manufacturer[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  
  const currentGrade = searchParams.get("grade") || "";
  const currentManufacturer = searchParams.get("manufacturer_id") || "";
  const currentTag = searchParams.get("tag") || "";

  // Common grades for quick filtering
  const grades = ["HG", "MG", "PG", "RG", "EG", "SD", "FM"];
  
  // Common tags mapped from DB values to display labels
  const tagOptions = [
    { value: "general", label: "一般店頭発売" },
    { value: "premium", label: "プレミアムバンダイ" },
    { value: "gbase", label: "ガンダムベース" },
    { value: "event", label: "イベント" },
    { value: "sidef", label: "SIDE-F" },
    { value: "online", label: "オンライン" },
    { value: "other", label: "その他(限定品)" }
  ];

  const selectedManufacturerData = manufacturers.find(m => String(m.id) === currentManufacturer);
  const isBandai = selectedManufacturerData?.type === 'BANDAI';

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // reset page to 1 when filters change
    params.delete("page");
    router.push(`/kits?${params.toString()}`);
  };

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      if (search !== (searchParams.get("search") || "")) {
        updateFilters("search", search);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [search, searchParams]);

  return (
    <div className="space-y-8 bg-card text-card-foreground p-6 rounded-xl border shadow-sm">
      <div className="space-y-4">
        <h3 className="font-semibold text-lg flex items-center justify-between">
          查阅检索
          {(search || currentGrade || currentManufacturer || currentTag) && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setSearch("");
                router.push("/kits");
              }}
              className="h-8 px-2 text-muted-foreground hover:text-foreground"
            >
              清空 <X className="ml-1 h-3 w-3" />
            </Button>
          )}
        </h3>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="搜索机体名称..." 
            className="pl-10 h-10 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-sm tracking-wider text-muted-foreground uppercase">模型厂商</h3>
        <div className="flex flex-col space-y-1.5">
          {manufacturers.map(m => (
             <Button
               key={m.id}
               variant={currentManufacturer === String(m.id) ? "default" : "ghost"}
               className="justify-start w-full h-9 px-3"
               onClick={() => updateFilters("manufacturer_id", currentManufacturer === String(m.id) ? "" : String(m.id))}
             >
               {m.name}
             </Button>
          ))}
        </div>
      </div>

      {(!currentManufacturer || isBandai) && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm tracking-wider text-muted-foreground uppercase">骨架与级别 (Grade)</h3>
          <div className="flex flex-wrap gap-2">
            {grades.map(grade => (
              <Badge 
                key={grade}
                variant={currentGrade === grade ? "default" : "outline"}
                className={`cursor-pointer transition-colors px-3 py-1 text-xs ${currentGrade === grade ? "hover:bg-primary/90" : "hover:bg-secondary"}`}
                onClick={() => updateFilters("grade", currentGrade === grade ? "" : grade)}
              >
                {grade}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {(!currentManufacturer || isBandai) && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm tracking-wider text-muted-foreground uppercase">发售渠道 (Tags)</h3>
          <div className="flex flex-wrap gap-2">
            {tagOptions.map(tag => (
              <Badge 
                key={tag.value}
                variant={currentTag === tag.value ? "default" : "outline"}
                className={`cursor-pointer transition-colors px-3 py-1 text-xs ${currentTag === tag.value ? "hover:bg-primary/90" : "hover:bg-secondary"}`}
                onClick={() => updateFilters("tag", currentTag === tag.value ? "" : tag.value)}
              >
                {tag.label}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
