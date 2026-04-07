import Link from "next/link";
import { Button } from "@/components/ui/button";
import { fetchManufacturers } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function Home() {
  const manufacturers = await fetchManufacturers();

  // Custom styling for manufacturers based on their type
  const getManufacturerStyle = (type: string) => {
    switch (type) {
      case 'BANDAI':
        return { bg: 'bg-red-50 dark:bg-red-950/20', border: 'border-red-200 dark:border-red-900', text: 'text-red-700 dark:text-red-400' };
      case 'MOTOR_NUCLEAR':
        return { bg: 'bg-yellow-50 dark:bg-yellow-950/20', border: 'border-yellow-200 dark:border-yellow-900', text: 'text-yellow-700 dark:text-yellow-400' };
      case 'OTHER':
        return { bg: 'bg-slate-50 dark:bg-slate-800/50', border: 'border-slate-300 dark:border-slate-700', text: 'text-slate-800 dark:text-slate-300' };
      default:
        return { bg: 'bg-slate-50 dark:bg-slate-900', border: 'border-slate-200 dark:border-slate-800', text: 'text-slate-700 dark:text-slate-400' };
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground py-16">
      <main className="flex flex-col items-center gap-12 text-center px-4 w-full max-w-5xl">
        <div className="space-y-6">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">
            掌上军械库
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            您的模型百科全书与改件匹配助手。选择您想探索的品牌进入专区。
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full mt-8">
          <Link href="/kits" className="block group">
            <Card className="h-full hover:shadow-xl transition-all duration-300 border-2 bg-gradient-to-br from-primary/5 to-primary/10 hover:border-primary/50 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
              <CardHeader className="text-center relative z-10 pb-2 pt-8">
                <CardTitle className="text-2xl font-bold">全部机体</CardTitle>
              </CardHeader>
              <CardContent className="text-center relative z-10 pb-8">
                <p className="text-muted-foreground">浏览图鉴总库</p>
              </CardContent>
            </Card>
          </Link>

          {manufacturers.map((m) => {
            const style = getManufacturerStyle(m.type);
            return (
              <Link key={m.id} href={`/kits?manufacturer_id=${m.id}`} className="block group">
                <Card className={`h-full hover:shadow-xl transition-all duration-300 border-2 ${style.bg} ${style.border} hover:border-current cursor-pointer overflow-hidden relative`}>
                  <CardHeader className="text-center relative z-10 pb-2 pt-8">
                    <CardTitle className={`text-2xl font-bold ${style.text}`}>{m.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-center relative z-10 pb-8">
                    <p className="text-muted-foreground text-sm uppercase tracking-wider">{m.type}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </main>
      
      <footer className="absolute bottom-4 text-sm text-muted-foreground">
        © 2024 Pocket Arsenal. All rights reserved.
      </footer>
    </div>
  );
}
