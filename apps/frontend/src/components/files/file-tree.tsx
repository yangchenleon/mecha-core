'use client';

import * as React from 'react';
import { ChevronRight, ChevronDown, Folder, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FileItem } from './types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';

interface FileTreeProps {
  rootPath?: string;
  currentPath: string;
  onSelect: (path: string) => void;
  listDir: (path: string) => Promise<FileItem[]>;
}

interface TreeItemProps {
  item: FileItem;
  level: number;
  currentPath: string;
  onSelect: (path: string) => void;
  listDir: (path: string) => Promise<FileItem[]>;
}

function TreeItem({ item, level, currentPath, onSelect, listDir }: TreeItemProps) {
  const [expanded, setExpanded] = React.useState(false);
  const [children, setChildren] = React.useState<FileItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const hasLoaded = React.useRef(false);

  const isSelected = currentPath === item.path || currentPath.startsWith(item.path + '/');

  const handleExpand = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (expanded) {
      setExpanded(false);
      return;
    }

    setExpanded(true);
    
    if (!hasLoaded.current) {
      setLoading(true);
      try {
        const files = await listDir(item.path);
        // Only show directories in the tree view
        setChildren(files.filter(f => f.type === 'directory'));
        hasLoaded.current = true;
      } catch (error) {
        console.error('Failed to load directory:', error);
        setExpanded(false);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleClick = () => {
    onSelect(item.path);
    if (!expanded && !hasLoaded.current) {
        handleExpand({ stopPropagation: () => {} } as React.MouseEvent);
    }
  };

  return (
    <div>
      <div 
        className={cn(
          "flex items-center py-1 px-2 cursor-pointer hover:bg-accent/50 rounded-sm text-sm",
          currentPath === item.path && "bg-accent text-accent-foreground font-medium"
        )}
        style={{ paddingLeft: `${level * 12 + 4}px` }}
        onClick={handleClick}
      >
        <div 
          role="button"
          onClick={handleExpand}
          className="p-0.5 hover:bg-muted rounded-sm mr-1"
        >
          {loading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : expanded ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronRight className="h-3 w-3" />
          )}
        </div>
        <Folder className="h-4 w-4 mr-2 text-blue-500 fill-blue-500/20" />
        <span className="truncate">{item.name}</span>
      </div>
      
      {expanded && (
        <div>
          {children.map((child) => (
            <TreeItem
              key={child.path}
              item={child}
              level={level + 1}
              currentPath={currentPath}
              onSelect={onSelect}
              listDir={listDir}
            />
          ))}
          {children.length === 0 && !loading && (
            <div 
                className="text-xs text-muted-foreground py-1 px-2"
                style={{ paddingLeft: `${(level + 1) * 12 + 20}px` }}
            >
                No subfolders
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function FileTree({ rootPath = '', currentPath, onSelect, listDir }: FileTreeProps) {
  const [roots, setRoots] = React.useState<FileItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const loadRoots = async () => {
      setLoading(true);
      try {
        const files = await listDir(rootPath);
        setRoots(files.filter(f => f.type === 'directory'));
      } catch (error) {
        console.error('Failed to load root:', error);
      } finally {
        setLoading(false);
      }
    };
    loadRoots();
  }, [rootPath, listDir]);

  if (loading) {
    return (
        <div className="flex items-center justify-center h-20">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-2">
        <div 
            className={cn(
              "flex items-center py-1 px-2 cursor-pointer hover:bg-accent/50 rounded-sm text-sm mb-1",
              currentPath === rootPath && "bg-accent text-accent-foreground font-medium"
            )}
            onClick={() => onSelect(rootPath)}
        >
            <Folder className="h-4 w-4 mr-2 text-blue-500 fill-blue-500/20" />
            <span className="truncate">Root</span>
        </div>
        {roots.map((item) => (
          <TreeItem
            key={item.path}
            item={item}
            level={0}
            currentPath={currentPath}
            onSelect={onSelect}
            listDir={listDir}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
