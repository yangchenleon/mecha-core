'use client';

import * as React from 'react';
import { FileItem } from './types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Loader2, X, Download, Copy, ExternalLink } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { toast } from 'sonner';

interface FilePreviewProps {
  file: FileItem | null;
  onClose: () => void;
  previewUrl: string | null; // URL to fetch content or image source
  type: 'local' | 'remote';
}

export function FilePreview({ file, onClose, previewUrl, type }: FilePreviewProps) {
  const [content, setContent] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!file || !previewUrl || file.type === 'directory') {
      setContent(null);
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '');

    if (isImage) {
      // For images, we just use the URL
      return;
    }

    const fetchContent = async () => {
      setLoading(true);
      setError(null);
      try {
        // For local files, we use the content endpoint which returns the file stream
        // For remote files (MinIO), we might need to fetch the presigned URL then fetch the content
        // But previewUrl should be the direct access URL.
        
        const response = await fetch(previewUrl);
        if (!response.ok) throw new Error('Failed to load content');
        
        const text = await response.text();
        
        // If JSON, try to format it
        if (ext === 'json') {
            try {
                const json = JSON.parse(text);
                setContent(JSON.stringify(json, null, 2));
            } catch {
                setContent(text);
            }
        } else {
            setContent(text);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load preview');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [file, previewUrl]);

  if (!file) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        Select a file to preview
      </div>
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '');

  return (
    <div className="h-full flex flex-col border-l bg-background">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold truncate pr-4" title={file.name}>{file.name}</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        {file.type === 'directory' ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-2">
            <span className="text-4xl">📁</span>
            <span>Directory</span>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-destructive">
            {error}
          </div>
        ) : isImage && previewUrl ? (
          <div className="flex items-center justify-center">
            <img 
                src={previewUrl} 
                alt={file.name} 
                className="max-w-full h-auto rounded-md border shadow-sm"
            />
          </div>
        ) : (
          <pre className="text-xs font-mono bg-muted p-4 rounded-md overflow-x-auto whitespace-pre-wrap">
            {content || 'No content'}
          </pre>
        )}
      </ScrollArea>

      <div className="p-4 border-t bg-muted/20 space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
            <span>Size</span>
            <span>{file.size} bytes</span>
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
            <span>Type</span>
            <span>{ext?.toUpperCase() || 'UNKNOWN'}</span>
        </div>
        <div className="pt-2 flex gap-2">
            {previewUrl && (
                <Button variant="outline" size="sm" className="w-full" asChild>
                    <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-3 w-3" />
                        Open
                    </a>
                </Button>
            )}
        </div>
      </div>
    </div>
  );
}
