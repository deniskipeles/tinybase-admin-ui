
import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Edit, Trash2, Calendar, Copy, FileText, Database, CheckCircle, XCircle, Code } from 'lucide-react';
import { Button, Badge, Separator } from './ui/Elements';
import { Record, Collection } from '../types';

interface RecordPreviewProps {
  record: Record | null;
  collection: Collection | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const RecordPreview = ({ record, collection, isOpen, onClose, onEdit, onDelete }: RecordPreviewProps) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen || !record || !collection) return null;

  return createPortal(
    <div className="fixed inset-0 z-[50] flex justify-end isolate">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="relative w-full max-w-lg h-full bg-background border-l border-border shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-secondary/5 shrink-0">
           <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="uppercase text-[10px] tracking-wider font-mono">{collection.name}</Badge>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Preview</span>
              </div>
              <div className="flex items-center gap-2 group">
                 <span className="font-mono font-bold text-lg truncate max-w-[200px] select-all">{record.id}</span>
                 <button 
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary p-1"
                    onClick={() => navigator.clipboard.writeText(record.id)}
                    title="Copy ID"
                 >
                    <Copy className="h-3.5 w-3.5" />
                 </button>
              </div>
           </div>
           <Button size="icon" variant="ghost" className="rounded-full h-8 w-8" onClick={onClose}>
              <X className="h-5 w-5" />
           </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
           
           {/* System Metadata */}
           <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/10 rounded-lg border border-border/50">
              <div className="space-y-1">
                 <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Created
                 </span>
                 <p className="text-xs font-mono">{new Date(record.created).toLocaleString()}</p>
              </div>
              <div className="space-y-1">
                 <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Updated
                 </span>
                 <p className="text-xs font-mono">{new Date(record.updated).toLocaleString()}</p>
              </div>
           </div>

           <Separator />

           {/* Fields */}
           <div className="space-y-6">
              {collection.schema.map(field => {
                 const value = record[field.name];
                 
                 return (
                    <div key={field.name} className="space-y-2">
                       <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-foreground/80 capitalize flex items-center gap-2">
                             {field.name}
                          </span>
                          <Badge variant="secondary" className="text-[10px] h-4 px-1.5 uppercase text-muted-foreground font-mono">{field.type}</Badge>
                       </div>
                       
                       <div className="min-h-[2.5rem] text-sm break-words rounded-md">
                          {value === null || value === undefined || value === '' ? (
                             <span className="text-muted-foreground italic text-xs">Empty</span>
                          ) : field.type === 'bool' ? (
                             value ? (
                                <Badge variant="success" className="flex w-fit items-center gap-1 pl-1 pr-2">
                                    <CheckCircle className="h-3 w-3" /> True
                                </Badge>
                             ) : (
                                <Badge variant="secondary" className="flex w-fit items-center gap-1 pl-1 pr-2">
                                    <XCircle className="h-3 w-3" /> False
                                </Badge>
                             )
                          ) : field.type === 'json' ? (
                             <div className="relative bg-secondary/20 rounded-md border border-border font-mono text-xs p-3 overflow-x-auto group">
                                <Code className="absolute top-2 right-2 h-4 w-4 text-muted-foreground opacity-50" />
                                <pre>{JSON.stringify(value, null, 2)}</pre>
                             </div>
                          ) : field.type === 'file' ? (
                             <div className="flex items-center gap-3 p-2 rounded-md border border-border bg-secondary/5 hover:bg-secondary/10 transition-colors cursor-pointer group">
                                <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-primary">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div className="flex flex-col truncate">
                                    <span className="font-medium truncate text-primary group-hover:underline">{value}</span>
                                    <span className="text-[10px] text-muted-foreground">Click to download</span>
                                </div>
                             </div>
                          ) : field.type === 'relation' ? (
                              <div className="flex items-center gap-2 p-2 rounded border border-border/50 bg-secondary/5">
                                <Database className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="font-mono text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">{value}</span>
                                <span className="text-xs text-muted-foreground italic">
                                    (Ref: {field.relationTo})
                                </span>
                              </div>
                          ) : (
                             <div className="p-2.5 rounded-md bg-secondary/5 border border-border/50 text-foreground/90">
                                {String(value)}
                             </div>
                          )}
                       </div>
                    </div>
                 )
              })}
           </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-background flex gap-3 shrink-0">
           <Button className="flex-1 shadow-sm" variant="outline" onClick={onEdit}>
              <Edit className="mr-2 h-4 w-4" /> Edit Record
           </Button>
           <Button variant="destructive" size="icon" className="shadow-sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
           </Button>
        </div>
      </div>
    </div>,
    document.body
  );
};
