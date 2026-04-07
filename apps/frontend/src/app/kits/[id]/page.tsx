import { notFound } from "next/navigation";
import Image from "next/image";
import { fetchKitDetail } from "@/lib/api";
import { DynamicAttributeRenderer } from "@/components/features/DynamicAttributeRenderer";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { Kit } from "@/lib/types";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function KitDetailPage({ params }: PageProps) {
  const { id } = await params;
  let kit: Kit;
  try {
    kit = await fetchKitDetail(id);
  } catch (error) {
    notFound();
  }

  const tagMap: Record<string, string> = {
    "general": "一般店頭発売",
    "premium": "PB限定",
    "gbase": "ガンダムベース",
    "event": "イベント",
    "sidef": "SIDE-F",
    "online": "オンライン",
    "other": "限定品"
  };

  return (
    <div className="container py-8 space-y-8 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Left: Image */}
        <div className="relative aspect-square w-full bg-muted rounded-xl overflow-hidden border shadow-sm">
          {kit.image_url ? (
            <Image
              src={kit.image_url}
              alt={kit.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              暂无图片
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-sm px-3 py-1">{kit.manufacturer.name}</Badge>
              {kit.attributes && 'product_id' in kit.attributes && (
                <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">
                  ID: {kit.attributes.product_id as string}
                </span>
              )}
              {kit.updated_at && (
                <span className="text-xs text-muted-foreground ml-auto">
                  更新于 {new Date(kit.updated_at).toLocaleDateString()}
                </span>
              )}
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">{kit.name}</h1>
            
            {/* Tags */}
            {kit.attributes && 'tags' in kit.attributes && Array.isArray(kit.attributes.tags) && kit.attributes.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2 mt-3">
                {kit.attributes.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="px-2 py-0.5 text-xs font-medium">
                    {tagMap[tag] || tag}
                  </Badge>
                ))}
              </div>
            ) : null}

            <div className="flex flex-col gap-2 mt-4">
              {kit.price && (
                <p className="text-3xl font-bold text-primary">
                  ¥{kit.price}
                </p>
              )}
              {kit.release_date && (
                <div className="flex items-center text-sm text-muted-foreground mt-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                  发售日期: {kit.release_date}
                </div>
              )}
            </div>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none text-muted-foreground">
            <p>{kit.description || "暂无描述"}</p>
          </div>

          <Separator />

          <DynamicAttributeRenderer 
            manufacturerType={kit.manufacturer.type} 
            attributes={kit.attributes} 
          />
        </div>
      </div>

      {/* Gallery Section */}
      {kit.attributes?.gallery && Array.isArray(kit.attributes.gallery) && kit.attributes.gallery.length > 0 ? (
        <div className="space-y-6 pt-8">
          <Separator />
          <h2 className="text-2xl font-bold tracking-tight">实物详情</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {kit.attributes.gallery.map((url, index) => (
              <div key={index} className="relative aspect-square w-full bg-white dark:bg-muted/20 rounded-lg overflow-hidden border shadow-sm group p-2">
                <Image
                  src={url}
                  alt={`${kit.name} detail ${index + 1}`}
                  fill
                  className="object-contain group-hover:scale-105 transition-transform duration-300 p-2"
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
