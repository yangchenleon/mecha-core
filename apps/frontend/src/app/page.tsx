import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
      <main className="flex flex-col items-center gap-8 text-center px-4">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">
          掌上军械库
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          您的模型百科全书与改件匹配助手。
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Link href="/kits">
            <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8">
              浏览模型图鉴
            </Button>
          </Link>

        </div>
      </main>
      
      <footer className="absolute bottom-4 text-sm text-muted-foreground">
        © 2024 Pocket Arsenal. All rights reserved.
      </footer>
    </div>
  );
}
