import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Kit, ManufacturerType } from "@/lib/types";

interface KitCardProps {
  kit: Kit;
}

const getManufacturerBadgeColor = (type: ManufacturerType) => {
  switch (type) {
    case 'BANDAI':
      return 'bg-red-600 hover:bg-red-700'; // Bandai Red
    case 'MOTOR_NUCLEAR':
      return 'bg-yellow-500 hover:bg-yellow-600 text-black'; // Motor Nuclear Gold
    case 'OTHER':
      return 'bg-slate-600 hover:bg-slate-700 text-white';
    default:
      return 'bg-gray-500';
  }
};

const getManufacturerLabel = (type: ManufacturerType) => {
  switch (type) {
    case 'BANDAI': return '万代';
    case 'MOTOR_NUCLEAR': return '摩动核';
    case 'OTHER': return '其他/国产';
    default: return type;
  }
};

const tagMap: Record<string, string> = {
  "general": "一般店頭発売",
  "premium": "PB限定",
  "gbase": "ガンダムベース",
  "event": "イベント",
  "sidef": "SIDE-F",
  "online": "オンライン",
  "other": "限定品"
};

export function KitCard({ kit }: KitCardProps) {
  return (
    <Link href={`/kits/${kit.id}`} className="block h-full">
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer overflow-hidden group flex flex-col">
        <div className="relative aspect-square w-full bg-muted flex items-center justify-center overflow-hidden">
          {kit.image_url ? (
             <Image 
               src={kit.image_url} 
               alt={kit.name} 
               fill 
               className="object-cover group-hover:scale-105 transition-transform duration-300"
             />
          ) : (
            <div className="text-muted-foreground">暂无图片</div>
          )}
          <div className="absolute top-2 right-2">
            <Badge className={getManufacturerBadgeColor(kit.manufacturer.type)}>
              {getManufacturerLabel(kit.manufacturer.type)}
            </Badge>
          </div>
        </div>
        <CardHeader className="p-4 pb-2">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-semibold px-2">
                {kit.grade}
              </Badge>
              {kit.attributes && 'product_id' in kit.attributes && (
                <span className="text-[10px] font-mono text-muted-foreground/60">{kit.attributes.product_id as string}</span>
              )}
            </div>
            {kit.scale && (
              <span className="text-xs text-muted-foreground font-medium">{kit.scale}</span>
            )}
          </div>
          <CardTitle className="text-lg line-clamp-1 leading-tight" title={kit.name}>
            {kit.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-1 flex-grow flex flex-col justify-between">
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
            {kit.description || '暂无详细描述'}
          </p>
          {kit.attributes && 'tags' in kit.attributes && Array.isArray(kit.attributes.tags) && kit.attributes.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1 mb-2">
              {kit.attributes.tags.slice(0, 2).map((tag: string) => (
                <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded-sm">
                  {tagMap[tag] || tag}
                </span>
              ))}
              {kit.attributes.tags.length > 2 && (
                <span className="text-[10px] px-1.5 py-0.5 text-muted-foreground">
                  +{kit.attributes.tags.length - 2}
                </span>
              )}
            </div>
          ) : null}
          {kit.release_date && (
            <div className="text-xs text-muted-foreground mb-2 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
              发售日: {kit.release_date}
            </div>
          )}
          {kit.price ? (
             <div className="flex items-end justify-between mt-auto">
               <span className="text-sm text-muted-foreground">指导价</span>
               <span className="text-xl font-bold text-primary">¥{kit.price}</span>
             </div>
          ) : (
             <div className="flex items-end justify-between mt-auto">
               <span className="text-sm text-muted-foreground">指导价</span>
               <span className="text-sm font-medium text-muted-foreground">暂无参考价</span>
             </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
