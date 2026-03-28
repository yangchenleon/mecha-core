'use client';

import * as React from 'react';
import { FileItem } from './types';
import { FileIcon } from './file-icon';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, Copy, Download } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from 'sonner';

interface FileGridProps {
  files: FileItem[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onSelect: (file: FileItem) => void;
  selectedFile?: FileItem;
  onDelete?: (file: FileItem) => Promise<void>;
  onUpload?: (files: FileList) => Promise<void>;
  viewMode?: 'grid' | 'list';
}

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function FileGrid({ 
    files, 
    currentPath, 
    onNavigate, 
    onSelect, 
    selectedFile,
    onDelete,
    onUpload,
    viewMode = 'list' 
}: FileGridProps) {
  
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (onUpload) {
        setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    if (onUpload) {
        setIsDragging(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (onUpload && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        await onUpload(e.dataTransfer.files);
    }
  };

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    toast.success('Path copied to clipboard');
  };

  const handleDelete = async (e: React.MouseEvent, file: FileItem) => {
    e.stopPropagation();
    if (onDelete && confirm(`Are you sure you want to delete ${file.name}?`)) {
        await onDelete(file);
    }
  };

  if (viewMode === 'list') {
    return (
      <div 
        className={cn("h-full relative", isDragging && "bg-primary/10")}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm border-2 border-dashed border-primary m-2 rounded-lg">
            <div className="text-xl font-medium text-primary">Drop files here to upload</div>
        </div>
      )}
      <ScrollArea className="h-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40px]"></TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[100px]">Size</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                        Empty directory
                    </TableCell>
                </TableRow>
            ) : (
                files.map((file) => (
                <TableRow 
                    key={file.path}
                    className={cn(
                        "cursor-pointer",
                        selectedFile?.path === file.path && "bg-muted"
                    )}
                    onClick={() => onSelect(file)}
                    onDoubleClick={() => file.type === 'directory' && onNavigate(file.path)}
                >
                    <TableCell>
                        <FileIcon file={file} className="h-4 w-4" />
                    </TableCell>
                    <TableCell className="font-medium">
                        {file.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                        {file.type === 'file' ? formatBytes(file.size) : '--'}
                    </TableCell>
                    <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleCopyPath(file.path)}>
                                    <Copy className="mr-2 h-4 w-4" />
                                    Copy Path
                                </DropdownMenuItem>
                                {onDelete && (
                                    <DropdownMenuItem 
                                        onClick={(e) => handleDelete(e as any, file)}
                                        className="text-red-600 focus:text-red-600"
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </ScrollArea>
      </div>
    );
  }

  // Grid View Implementation (Optional/Future)
  return (
    <ScrollArea className="h-full p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {files.map((file) => (
                <div 
                    key={file.path}
                    className={cn(
                        "flex flex-col items-center justify-center p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors gap-2",
                        selectedFile?.path === file.path && "border-primary bg-muted"
                    )}
                    onClick={() => onSelect(file)}
                    onDoubleClick={() => file.type === 'directory' && onNavigate(file.path)}
                >
                    <FileIcon file={file} className="h-10 w-10 text-muted-foreground" />
                    <span className="text-xs text-center truncate w-full">{file.name}</span>
                </div>
            ))}
        </div>
    </ScrollArea>
  );
}
