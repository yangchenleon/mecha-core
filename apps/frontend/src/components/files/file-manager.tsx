'use client';

import * as React from 'react';
import { FileItem } from './types';
import { fileService } from '@/services/file-service';
import { FileTree } from './file-tree';
import { FileGrid } from './file-grid';
import { FilePreview } from './file-preview';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, RefreshCw, Loader2, Home } from 'lucide-react';
import { toast } from 'sonner';

interface FileManagerProps {
  mode: 'local' | 'remote';
  initialPath?: string;
}

export function FileManager({ mode, initialPath = '' }: FileManagerProps) {
  const [currentPath, setCurrentPath] = React.useState(initialPath);
  const [files, setFiles] = React.useState<FileItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [selectedFile, setSelectedFile] = React.useState<FileItem | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const loadFiles = React.useCallback(async (path: string) => {
    setLoading(true);
    try {
      const items = mode === 'local' 
        ? await fileService.listScraperFiles(path)
        : await fileService.listStorageFiles(path);
      setFiles(items);
    } catch (error) {
      console.error('Failed to load files:', error);
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  }, [mode]);

  React.useEffect(() => {
    loadFiles(currentPath);
    setSelectedFile(null); // Clear selection on navigation
  }, [currentPath, loadFiles]);

  React.useEffect(() => {
    const updatePreview = async () => {
        if (selectedFile && selectedFile.type === 'file') {
            try {
                if (mode === 'local') {
                    setPreviewUrl(fileService.getScraperFileUrl(selectedFile.path));
                } else {
                    const url = await fileService.getStorageFileUrl(selectedFile.path);
                    setPreviewUrl(url);
                }
            } catch (error) {
                console.error('Failed to get preview URL:', error);
                setPreviewUrl(null);
            }
        } else {
            setPreviewUrl(null);
        }
    };
    updatePreview();
  }, [selectedFile, mode]);

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
  };

  const handleBreadcrumbClick = (index: number, parts: string[]) => {
    const newPath = parts.slice(0, index + 1).join('/');
    setCurrentPath(newPath);
  };

  const handleDelete = async (file: FileItem) => {
    try {
        await fileService.deleteFile(file.path);
        toast.success(`Deleted ${file.name}`);
        loadFiles(currentPath);
        if (selectedFile?.path === file.path) {
            setSelectedFile(null);
        }
    } catch (error) {
        console.error('Failed to delete file:', error);
        toast.error('Failed to delete file');
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement> | FileList) => {
    let files: FileList | null = null;
    
    if (e instanceof FileList) {
        files = e;
    } else if (e.target.files) {
        files = e.target.files;
    }
    
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    try {
        // Handle multiple files
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            await fileService.uploadFile(file);
        }
        
        toast.success(`${files.length} file(s) uploaded successfully`);
        loadFiles(currentPath);
    } catch (error) {
        console.error('Failed to upload:', error);
        toast.error('Failed to upload file');
    } finally {
        setIsUploading(false);
        // Reset input if it was an event
        if (!(e instanceof FileList)) {
             e.target.value = '';
        }
    }
  };

  const pathParts = currentPath.split('/').filter(Boolean);

  return (
    <div className="h-[calc(100vh-200px)] border rounded-lg overflow-hidden flex flex-col bg-background">
      <div className="flex items-center justify-between p-2 border-b bg-muted/40">
        <div className="flex items-center gap-2 px-2">
            <Button variant="ghost" size="icon" onClick={() => loadFiles(currentPath)} disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink 
                            className="cursor-pointer flex items-center"
                            onClick={() => setCurrentPath('')}
                        >
                            <Home className="h-4 w-4 mr-1" />
                            Root
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    {pathParts.map((part, index) => (
                        <React.Fragment key={index}>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                {index === pathParts.length - 1 ? (
                                    <BreadcrumbPage>{part}</BreadcrumbPage>
                                ) : (
                                    <BreadcrumbLink 
                                        className="cursor-pointer"
                                        onClick={() => handleBreadcrumbClick(index, pathParts)}
                                    >
                                        {part}
                                    </BreadcrumbLink>
                                )}
                            </BreadcrumbItem>
                        </React.Fragment>
                    ))}
                </BreadcrumbList>
            </Breadcrumb>
        </div>
        
        <div className="flex items-center gap-2">
            {mode === 'remote' && (
                <div className="relative">
                    <input
                        type="file"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={handleUpload}
                        disabled={isUploading}
                    />
                    <Button variant="outline" size="sm" disabled={isUploading}>
                        {isUploading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Upload className="h-4 w-4 mr-2" />
                        )}
                        Upload
                    </Button>
                </div>
            )}
        </div>
      </div>

      {/* @ts-expect-error react-resizable-panels direction prop */}
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
          <div className="h-full border-r">
            <FileTree 
                rootPath="" 
                currentPath={currentPath} 
                onSelect={handleNavigate}
                listDir={mode === 'local' ? fileService.listScraperFiles : fileService.listStorageFiles}
            />
          </div>
        </ResizablePanel>
        
        <ResizableHandle />
        
        <ResizablePanel defaultSize={50}>
            <div className="h-full bg-background">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <FileGrid 
                        files={files} 
                        currentPath={currentPath}
                        onNavigate={handleNavigate}
                        onSelect={setSelectedFile}
                        selectedFile={selectedFile || undefined}
                        onDelete={mode === 'remote' ? handleDelete : undefined}
                        onUpload={mode === 'remote' ? (files) => handleUpload(files) : undefined}
                    />
                )}
            </div>
        </ResizablePanel>

        {selectedFile && (
            <>
                <ResizableHandle />
                <ResizablePanel defaultSize={30} minSize={20} maxSize={50}>
                    <FilePreview 
                        file={selectedFile} 
                        onClose={() => setSelectedFile(null)}
                        previewUrl={previewUrl}
                        type={mode}
                    />
                </ResizablePanel>
            </>
        )}
      </ResizablePanelGroup>
    </div>
  );
}
