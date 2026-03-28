export interface FileItem {
  name: string;
  path: string; // Full path or key
  type: 'file' | 'directory';
  size: number;
}
