export {};

declare global {
  interface Window {
    electronAPI: {
      openFile: () => Promise<{
        name: string;
        path: string;
        content: string;
        language: string;
      } | null>;
      saveFile: (path: string, content: string) => Promise<void>;
      saveFileAs: (content: string) => Promise<{
        name: string;
        path: string;
      } | null>;
      openFolder: (folderPath?: string) => Promise<{
        name: string;
        path: string;
      } | null>;
      readDirectory: (dirPath: string) => Promise<Array<{
        name: string;
        path: string;
        type: 'file' | 'directory';
        children?: any[];
      }>>;
      readFile: (filePath: string) => Promise<{
        name: string;
        path: string;
        content: string;
        language: string;
      } | null>;
    };
  }
}
