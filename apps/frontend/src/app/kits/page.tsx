import { fetchKits, fetchManufacturers } from "@/lib/api";
import { KitCard } from "@/components/features/KitCard";
import { KitFilters } from "@/components/features/KitFilters";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function KitsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Number(params?.page) || 1;
  const limit = 24; // 较好的3列或4列倍数
  const skip = (page - 1) * limit;
  const search = params?.search as string | undefined;
  const grade = params?.grade as string | undefined;
  const manufacturer_id = params?.manufacturer_id ? Number(params.manufacturer_id) : undefined;
  const tag = params?.tag as string | undefined;

  const [kits, manufacturers] = await Promise.all([
    fetchKits({ skip, limit, search, grade, manufacturer_id, tag }),
    fetchManufacturers()
  ]);
  
  const hasNextPage = kits.length === limit;

  // Preserve other query params for pagination links
  const createPageUrl = (newPage: number) => {
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (grade) q.set('grade', grade);
    if (manufacturer_id) q.set('manufacturer_id', String(manufacturer_id));
    if (tag) q.set('tag', tag);
    q.set('page', String(newPage));
    return `/kits?${q.toString()}`;
  };

  return (
    <div className="container py-8 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8 pl-1">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">模型图鉴库</h1>
        <p className="text-muted-foreground mt-3 text-lg">
          全网最全的机甲模型数据，浏览高达、摩动核等的精准档案。
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 lg:w-72 flex-shrink-0">
          <div className="sticky top-8">
            <KitFilters manufacturers={manufacturers} />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {kits.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {kits.map((kit) => (
                  <KitCard key={kit.id} kit={kit} />
                ))}
              </div>

              {/* Pagination */}
              <div className="flex justify-center items-center gap-4 pt-12 pb-8 mt-12 border-t">
                {page > 1 ? (
                  <Link href={createPageUrl(page - 1)}>
                    <Button variant="outline" size="lg" className="w-32 shadow-sm font-medium">上一页</Button>
                  </Link>
                ) : (
                  <Button variant="outline" size="lg" className="w-32 opacity-50" disabled>上一页</Button>
                )}
                
                <span className="text-sm font-semibold text-muted-foreground px-4">第 {page} 页</span>
                
                {hasNextPage ? (
                  <Link href={createPageUrl(page + 1)}>
                    <Button variant="default" size="lg" className="w-32 shadow-sm font-medium">下一页</Button>
                  </Link>
                ) : (
                  <Button variant="outline" size="lg" className="w-32 opacity-50" disabled>下一页</Button>
                )}
              </div>
            </>
          ) : (
             <div className="flex flex-col items-center justify-center py-32 text-center border rounded-2xl border-dashed bg-muted/20">
               <h3 className="text-2xl font-semibold mb-3">未找到符合条件的模型</h3>
               <p className="text-muted-foreground text-lg">尝试调整左侧的搜索条件，或者清除过滤选项。</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
