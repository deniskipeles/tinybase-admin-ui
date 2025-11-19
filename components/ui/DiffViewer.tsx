import React from 'react';
import { Badge } from './Elements';

interface DiffViewerProps {
  oldValue: string;
  newValue: string;
  height?: string;
}

export const DiffViewer = ({ oldValue, newValue, height = "300px" }: DiffViewerProps) => {
  return (
    <div className="grid grid-cols-2 gap-px bg-border border border-border rounded-md overflow-hidden">
      {/* Old Version */}
      <div className="bg-secondary/5 flex flex-col">
        <div className="bg-secondary/30 px-3 py-2 text-xs font-medium text-muted-foreground flex justify-between items-center">
            <span>Original</span>
            <Badge variant="secondary" className="text-[10px] h-5">Read-only</Badge>
        </div>
        <div className="flex-1 overflow-auto bg-background/50 p-0">
            <pre className="p-4 text-xs font-mono text-muted-foreground whitespace-pre-wrap h-full" style={{ height }}>
                {oldValue}
            </pre>
        </div>
      </div>

      {/* New Version */}
      <div className="bg-secondary/5 flex flex-col">
        <div className="bg-secondary/30 px-3 py-2 text-xs font-medium text-muted-foreground flex justify-between items-center">
            <span>New Version</span>
            <Badge variant="default" className="text-[10px] h-5">Modified</Badge>
        </div>
         <div className="flex-1 overflow-auto bg-background p-0">
            <pre className="p-4 text-xs font-mono text-foreground whitespace-pre-wrap h-full" style={{ height }}>
                {newValue}
            </pre>
        </div>
      </div>
    </div>
  );
};