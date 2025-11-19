
import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, FileText, Trash2, MoreVertical, Edit, Copy, Check, X, Loader2 } from 'lucide-react';
import { Button, Input, Badge, Skeleton, Select, Checkbox } from '../components/ui/Elements';
import { Overlay } from '../components/ui/Overlay';
import { RecordEditor } from '../components/RecordEditor';
import { RecordPreview } from '../components/RecordPreview';
import { api } from '../services/api';
import { Record, Collection } from '../types';

// --- Row Actions Component ---
function RowActions({ record, onEdit, onDelete }: { record: Record, onEdit: (r: Record) => void, onDelete: (r: Record) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button 
        ref={triggerRef} 
        variant="ghost" 
        size="icon" 
        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity" 
        onClick={(e: any) => { e.stopPropagation(); setIsOpen(!isOpen); }}
      >
        <MoreVertical className="h-4 w-4 text-muted-foreground" />
      </Button>
      
      <Overlay 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        anchorRef={triggerRef} 
        align="end"
        className="bg-popover border border-border shadow-lg rounded-md py-1 w-32 z-50"
      >
        <button 
          onClick={(e) => { e.stopPropagation(); onEdit(record); setIsOpen(false); }}
          className="w-full text-left px-3 py-2 text-sm hover:bg-secondary flex items-center gap-2 text-foreground transition-colors"
        >
          <Edit className="h-3.5 w-3.5" /> Edit
        </button>
        <div className="h-px bg-border my-1" />
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(record); setIsOpen(false); }}
          className="w-full text-left px-3 py-2 text-sm hover:bg-destructive/10 text-destructive flex items-center gap-2 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </Overlay>
    </>
  );
}

export const RecordsList = ({ collectionName }: { collectionName?: string }) => {
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit'>('list');
  const [records, setRecords] = useState<Record[]>([]);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeCol, setActiveCol] = useState(collectionName || 'users');
  const [availableCols, setAvailableCols] = useState<Collection[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<Record | undefined>(undefined);
  
  // Preview State
  const [previewRecord, setPreviewRecord] = useState<Record | null>(null);
  
  // Bulk Actions State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [activeCol]);

  // Clear selection and preview when changing collections
  useEffect(() => {
    setSelectedIds([]);
    setPreviewRecord(null);
  }, [activeCol]);

  const fetchData = () => {
    setLoading(true);
    api.collections.list().then(cols => {
      setAvailableCols(cols);
      const target = activeCol 
        ? cols.find(c => c.name === activeCol) 
        : cols[0];
      
      if (target) {
        setCollection(target);
        api.records.list(target.id).then(res => {
          setRecords(res.items);
          setLoading(false);
        });
      }
    });
  };

  const handleSaveRecord = async (data: any) => {
    if (!collection) return;
    
    if (viewMode === 'edit' && selectedRecord) {
       await api.records.update(collection.id, selectedRecord.id, data);
    } else {
       await api.records.create(collection.id, data);
    }
    
    setViewMode('list');
    setSelectedRecord(undefined);
    fetchData(); // Refresh list
  };

  const handleEdit = (rec: Record) => {
    setPreviewRecord(null); // Close preview if open
    setSelectedRecord(rec);
    setViewMode('edit');
  };

  const handleDelete = async (rec: Record) => {
    if (window.confirm(`Are you sure you want to delete record ${rec.id}?`)) {
      await api.records.delete(rec.id);
      setPreviewRecord(null); // Close preview if open
      fetchData();
      // Remove from selection if present
      setSelectedIds(prev => prev.filter(id => id !== rec.id));
    }
  };

  // --- Bulk Actions Handlers ---

  const toggleSelectAll = () => {
    if (selectedIds.length === records.length && records.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(records.map(r => r.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id) 
        : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} records? This cannot be undone.`)) {
      return;
    }

    setIsBulkDeleting(true);
    try {
      // In a real app, use a batch endpoint. Here we iterate.
      await Promise.all(selectedIds.map(id => api.records.delete(id)));
      setSelectedIds([]);
      fetchData();
    } catch (error) {
      console.error("Bulk delete failed", error);
      alert("Some records could not be deleted.");
    } finally {
      setIsBulkDeleting(false);
    }
  };

  if (!collection && !loading) return <div className="p-6">Collection not found</div>;

  return (
    <div className="flex flex-col h-full md:flex-row relative">
      {/* Mobile Collection Selector */}
      <div className="p-4 border-b border-border bg-secondary/5 md:hidden">
         <Select 
            value={activeCol} 
            onChange={(e: any) => setActiveCol(e.target.value)}
            className="w-full bg-background"
         >
            {availableCols.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
            ))}
         </Select>
      </div>

      {/* Desktop Collection Sidebar */}
      <div className="w-48 border-r border-border bg-secondary/10 p-4 hidden md:block overflow-y-auto shrink-0">
        <h3 className="mb-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">Collections</h3>
        <nav className="space-y-1">
           {availableCols.map(c => (
             <button 
                key={c.id}
                onClick={() => setActiveCol(c.name)} 
                className={`w-full text-left px-3 py-2 rounded text-sm ${activeCol === c.name ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}
             >
               {c.name}
             </button>
           ))}
        </nav>
      </div>

      {/* Main Table Area */}
      <div className="flex-1 flex flex-col overflow-hidden w-full relative">
        <div className="border-b border-border p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-background">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{collection?.name}</h2>
            <Badge variant="outline" className="text-xs">{records.length} records</Badge>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
             <div className="relative flex-1 sm:flex-none">
                <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Filter..." className="pl-8 h-8 w-full sm:w-48" />
             </div>
             <Button size="sm" className="shrink-0" onClick={() => { setSelectedRecord(undefined); setViewMode('create'); }}>
               <Plus className="mr-2 h-4 w-4" /> <span className="hidden sm:inline">New Record</span><span className="sm:hidden">New</span>
             </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-0 relative bg-background pb-16">
          {loading ? (
            <div className="space-y-2 p-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : (
            <div className="min-w-[600px]">
                <table className="w-full text-sm text-left">
                <thead className="bg-secondary/50 text-muted-foreground sticky top-0 z-10 shadow-sm">
                    <tr>
                    <th className="px-4 py-3 w-[40px]">
                        <Checkbox 
                            checked={records.length > 0 && selectedIds.length === records.length} 
                            onChange={toggleSelectAll}
                        />
                    </th>
                    <th className="px-4 py-3 font-medium w-[150px]">id</th>
                    {collection?.schema.slice(0, 4).map(f => (
                        <th key={f.name} className="px-4 py-3 font-medium">{f.name}</th>
                    ))}
                    <th className="px-4 py-3 font-medium">created</th>
                    <th className="px-4 py-3 font-medium w-16"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-border">
                    {records.map(rec => {
                        const isSelected = selectedIds.includes(rec.id);
                        return (
                            <tr 
                                key={rec.id} 
                                className={`group transition-colors cursor-pointer ${
                                  isSelected ? 'bg-primary/5' : 'hover:bg-secondary/20'
                                }`}
                                onClick={() => setPreviewRecord(rec)}
                            >
                                <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                                    <Checkbox 
                                        checked={isSelected} 
                                        onChange={() => toggleSelectRow(rec.id)}
                                    />
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-muted-foreground flex items-center gap-2">
                                <span className="truncate w-[100px]">{rec.id}</span>
                                <button 
                                    className="opacity-0 group-hover:opacity-50 hover:opacity-100" 
                                    onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(rec.id); }}
                                >
                                    <Copy className="h-3 w-3" />
                                </button>
                                </td>
                                {collection?.schema.slice(0, 4).map(f => (
                                <td key={f.name} className="px-4 py-3 max-w-[200px] truncate">
                                    {typeof rec[f.name] === 'object' ? <Badge variant="outline" className="text-[10px] font-mono">JSON</Badge> : String(rec[f.name] ?? '-')}
                                </td>
                                ))}
                                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(rec.created).toLocaleDateString()}</td>
                                <td className="px-4 py-3 text-right">
                                <RowActions record={rec} onEdit={handleEdit} onDelete={handleDelete} />
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
                </table>
            </div>
          )}
        </div>
        
        <div className="border-t border-border p-2 bg-secondary/10 flex justify-between items-center text-xs text-muted-foreground px-4 shrink-0">
           <span>Showing {records.length} records</span>
           <div className="flex gap-2">
             <Button size="sm" variant="outline" disabled>Prev</Button>
             <Button size="sm" variant="outline" disabled>Next</Button>
           </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
            <div className="absolute bottom-4 left-4 right-4 md:left-1/4 md:right-1/4 bg-foreground text-background rounded-lg shadow-2xl p-2 flex items-center justify-between animate-in slide-in-from-bottom-4 z-20">
                <div className="flex items-center gap-3 px-2">
                    <div className="bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">
                        {selectedIds.length}
                    </div>
                    <span className="text-sm font-medium">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                    <Button 
                        size="sm" 
                        variant="ghost" 
                        className="hover:bg-background/20 text-background hover:text-background"
                        onClick={() => setSelectedIds([])}
                    >
                        Cancel
                    </Button>
                    <Button 
                        size="sm" 
                        variant="destructive" 
                        onClick={handleBulkDelete}
                        isLoading={isBulkDeleting}
                    >
                        <Trash2 className="h-3 w-3 mr-2" />
                        Delete Selected
                    </Button>
                </div>
            </div>
        )}

        {/* Record Preview Overlay */}
        <RecordPreview 
          isOpen={!!previewRecord} 
          record={previewRecord} 
          collection={collection}
          onClose={() => setPreviewRecord(null)}
          onEdit={() => previewRecord && handleEdit(previewRecord)}
          onDelete={() => previewRecord && handleDelete(previewRecord)}
        />

        {/* Record Editor Overlay */}
        {((viewMode === 'create' || viewMode === 'edit') && collection) && (
          <RecordEditor 
            collection={collection} 
            record={selectedRecord}
            onCancel={() => {
              setViewMode('list');
              setSelectedRecord(undefined);
            }}
            onSave={handleSaveRecord}
          />
        )}

      </div>
    </div>
  );
};
