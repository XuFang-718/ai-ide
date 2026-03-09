import MonacoEditor from '@monaco-editor/react';
import { useStore } from '../store/useStore';

export default function Editor() {
  const { currentFile, updateFileContent } = useStore();

  if (!currentFile) return null;

  return (
    <MonacoEditor
      height="100%"
      language={currentFile.language}
      value={currentFile.content}
      onChange={(value) => updateFileContent(currentFile.id, value || '')}
      theme="vs-dark"
      options={{
        fontSize: 14,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        formatOnPaste: true,
        formatOnType: true,
      }}
    />
  );
}
