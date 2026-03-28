'use client';

import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileManager } from '@/components/files/file-manager';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FilesPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">File Manager</h1>
        <p className="text-muted-foreground">
          Manage local scraper data and remote MinIO storage assets.
        </p>
      </div>

      <Tabs defaultValue="source" className="w-full">
        <div className="flex items-center justify-between mb-4">
            <TabsList>
                <TabsTrigger value="source">Source (Scraper Data)</TabsTrigger>
                <TabsTrigger value="destination">Destination (MinIO)</TabsTrigger>
            </TabsList>
        </div>

        <TabsContent value="source" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Local Source Data</CardTitle>
              <CardDescription>
                Browse read-only files from the local mount (/mnt/scraper_data).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileManager mode="local" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="destination" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Remote Storage</CardTitle>
              <CardDescription>
                Manage uploaded assets in MinIO object storage.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FileManager mode="remote" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
