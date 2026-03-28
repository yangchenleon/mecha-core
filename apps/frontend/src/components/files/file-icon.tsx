import { File, Folder, FileJson, FileImage, FileText } from 'lucide-react';
import { FileItem } from './types';

interface FileIconProps {
  file: FileItem;
  className?: string;
}

export function FileIcon({ file, className }: FileIconProps) {
  if (file.type === 'directory') {
    return <Folder className={className} />;
  }

  const ext = file.name.split('.').pop()?.toLowerCase();

  switch (ext) {
    case 'json':
      return <FileJson className={className} />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'webp':
    case 'svg':
      return <FileImage className={className} />;
    case 'txt':
    case 'md':
      return <FileText className={className} />;
    default:
      return <File className={className} />;
  }
}
