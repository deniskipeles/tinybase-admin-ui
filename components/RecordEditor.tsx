
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Save, X, ArrowLeft, Calendar, Link as LinkIcon, Type, Hash, CheckSquare, Mail, FileCode, UploadCloud, Database, Search, Loader2, ChevronDown, Check, FileText, Plus } from 'lucide-react';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle, Switch, Select, Textarea } from './ui/Elements';
import { JSONEditor } from './ui/JSONEditor';
import { FileUploader } from './ui/FileUploader';
import { Collection, SchemaField, Record } from '../types';
import { api } from '../services/api';

interface RecordEditorProps {
  collection: Collection;
  record?: Record;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
  depth?: number; // For nested stacking
}

// --- Local Foreign List Modal Component ---
interface ForeignListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (recordId: string) => void;
  relationTo: string;
  currentValue?: string;
  depth: number;
}

function ForeignListModal({ isOpen, onClose, onSelect, relationTo, currentValue, depth }: ForeignListModalProps) {
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  
  // State for nested creation
  const [isCreating, setIsCreating] = useState(false);
  const [targetCollection, setTargetCollection] = useState<Collection | null>(null);

  // Calculate Z-Indexes dynamically based on depth
  // Editor Base Z = 50 + (depth * 20)
  // This Modal Z = Editor + 10 = 60 + (depth * 20)
  const modalZIndex = 60 + (depth * 20);
  
  // Next level editor will receive depth + 1
  // Next Editor Z = 50 + ((depth+1) * 20) = 70 + (depth * 20)
  // Which is exactly 10 higher than this modal. Stack is preserved.

  useEffect(() => {
    if (isOpen && relationTo) {
      setLoading(true);
      setError('');
      
      // Fetch records
      api.records.list(relationTo)
        .then(res => {
          setRecords(res.items);
        })
        .catch(err => {
          setError('Failed to load records. Check if collection exists.');
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });

      // Fetch collection definition for the "New Record" form
      api.collections.get(relationTo).then(setTargetCollection);
    }
  }, [isOpen, relationTo]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleCreate = async (data: any) => {
      if (!targetCollection) return;
      const newRec = await api.records.create(targetCollection.id, data);
      onSelect(newRec.id);
      setIsCreating(false);
      onClose();
  };

  const filteredRecords = records.filter(r => {
    const term = search.toLowerCase();
    return (
      r.id.toLowerCase().includes(term) || 
      (r.email && r.email.toLowerCase().includes(term)) ||
      (r.username && r.username.toLowerCase().includes(term)) ||
      (r.title && r.title.toLowerCase().includes(term)) ||
      (r.name && r.name.toLowerCase().includes(term))
    );
  });

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center" style={{ zIndex: modalZIndex }}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />
      
      {/* Modal Panel - Full screen on mobile, Centered on desktop */}
      <div className="relative bg-background flex flex-col animate-in zoom-in-95 fade-in slide-in-from-bottom-4 duration-200 w-full h-full md:h-[80vh] md:w-[600px] md:rounded-xl md:border md:border-border md:shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-4 bg-secondary/10 shrink-0">
          <div className="flex items-center gap-2 overflow-hidden">
             <div className="p-2 bg-primary/10 rounded-md hidden sm:block shrink-0">
                <Database className="h-5 w-5 text-primary" />
             </div>
             <div className="truncate">
                <h3 className="font-semibold text-lg leading-none">Select Record</h3>
                <p className="text-xs text-muted-foreground mt-1 truncate">From collection: <span className="font-mono text-primary">{relationTo}</span></p>
             </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {targetCollection && (
                <Button size="sm" onClick={() => setIsCreating(true)} className="h-8">
                    <Plus className="h-3.5 w-3.5 mr-1" /> <span className="hidden sm:inline">New</span>
                </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-border bg-background/50 backdrop-blur shrink-0">
           <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                 placeholder="Search..." 
                 className="pl-9 h-10"
                 value={search}
                 onChange={(e: any) => setSearch(e.target.value)}
                 autoFocus={!isCreating}
              />
           </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-secondary/5">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm">Fetching records...</p>
            </div>
          ) : error ? (
             <div className="flex flex-col items-center justify-center h-full text-destructive gap-2">
               <X className="h-8 w-8" />
               <p className="text-sm">{error}</p>
             </div>
          ) : filteredRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2 opacity-50">
              <FileText className="h-12 w-12" />
              <p className="text-sm">No records found matching "{search}"</p>
            </div>
          ) : (
            filteredRecords.map(rec => {
              const label = rec.email || rec.username || rec.title || rec.name || rec.id;
              const isSelected = currentValue === rec.id;
              
              return (
                <div 
                  key={rec.id}
                  onClick={() => {
                    onSelect(rec.id);
                    onClose();
                  }}
                  className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer border border-transparent transition-all duration-200 ${
                    isSelected 
                      ? 'bg-primary/10 border-primary/20 shadow-sm' 
                      : 'hover:bg-background hover:border-border hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold uppercase shrink-0 ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary'}`}>
                        {label.substring(0, 2)}
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className={`font-medium truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>{label}</span>
                      <span className="text-[10px] text-muted-foreground font-mono truncate">ID: {rec.id}</span>
                    </div>
                  </div>
                  
                  {isSelected && (
                     <div className="h-6 w-6 bg-primary rounded-full flex items-center justify-center shrink-0">
                        <Check className="h-3.5 w-3.5 text-primary-foreground" />
                     </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border bg-secondary/10 flex justify-between items-center shrink-0">
            <span className="text-xs text-muted-foreground px-2">
                {filteredRecords.length} records
            </span>
            {currentValue && (
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => {
                        onSelect('');
                        onClose();
                    }}
                >
                    Clear
                </Button>
            )}
        </div>

        {/* Nested Record Editor Overlay */}
        {/* Note: RecordEditor is a Portal itself, so we just render it. */}
        {isCreating && targetCollection && (
             <RecordEditor 
                collection={targetCollection}
                onSave={handleCreate}
                onCancel={() => setIsCreating(false)}
                depth={depth + 1} 
            />
        )}
      </div>
    </div>,
    document.body
  );
}

function RelationSelect({ value, onChange, relationTo, error, depth = 0 }: any) {
  const [isOpen, setIsOpen] = useState(false);
  const [cachedRecord, setCachedRecord] = useState<Record | null>(null);

  useEffect(() => {
    if (value && relationTo && (!cachedRecord || cachedRecord.id !== value)) {
       api.records.list(relationTo).then(res => {
          const found = res.items.find(r => r.id === value);
          if (found) setCachedRecord(found);
       });
    }
  }, [value, relationTo]);

  const displayValue = cachedRecord 
    ? (cachedRecord.email || cachedRecord.username || cachedRecord.title || cachedRecord.name || cachedRecord.id)
    : value || 'Select record...';

  return (
    <div className="relative w-full">
       <div 
         onClick={() => setIsOpen(true)}
         className={`flex h-9 w-full cursor-pointer items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors hover:bg-accent hover:border-primary/50 ${error ? 'border-destructive' : ''}`}
       >
          <div className="flex items-center gap-2 truncate">
             <Database className={`h-3.5 w-3.5 shrink-0 ${value ? 'text-primary' : 'text-muted-foreground'}`} />
             <span className={`truncate ${value ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                {displayValue}
             </span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
       </div>
       {error && <span className="text-[10px] text-destructive absolute -bottom-4 left-0">{error}</span>}

       <ForeignListModal 
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          onSelect={onChange}
          relationTo={relationTo}
          currentValue={value}
          depth={depth}
       />
    </div>
  );
}

export function RecordEditor({ collection, record, onSave, onCancel, depth = 0 }: RecordEditorProps) {
  const [formData, setFormData] = useState<any>({});
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  
  // Z-Index calculation for the editor panel
  // Base = 50. Increment by 20 for each depth to allow space for Modal (Base + 10)
  const zIndex = 50 + (depth * 20);

  useEffect(() => {
    if (record) {
      setFormData({ ...record });
    } else {
      // Initialize default values based on schema
      const defaults: any = {};
      collection.schema.forEach(field => {
        if (field.type === 'bool') defaults[field.name] = false;
        if (field.type === 'number') defaults[field.name] = field.min || 0;
        if (field.type === 'json') defaults[field.name] = '{}';
        if (field.type === 'select' && field.options && field.options.length > 0) defaults[field.name] = field.options[0];
      });
      setFormData(defaults);
    }
  }, [record, collection]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    
    collection.schema.forEach(field => {
      const value = formData[field.name];
      const isEmpty = value === undefined || value === null || value === '';

      // 1. Required Check
      if (field.required && isEmpty) {
        newErrors[field.name] = 'This field is required';
        return;
      }

      if (!isEmpty) {
        // 2. Min/Max for Number
        if (field.type === 'number') {
          const numVal = Number(value);
          if (field.min !== undefined && field.min !== null && numVal < field.min) {
            newErrors[field.name] = `Value must be at least ${field.min}`;
          }
          if (field.max !== undefined && field.max !== null && numVal > field.max) {
            newErrors[field.name] = `Value must be at most ${field.max}`;
          }
        }

        // 3. Min/Max Length & Pattern for String types
        if (['text', 'email', 'url'].includes(field.type)) {
          const strVal = String(value);
          if (field.min !== undefined && field.min !== null && strVal.length < field.min) {
             newErrors[field.name] = `Must be at least ${field.min} characters`;
          }
          if (field.max !== undefined && field.max !== null && strVal.length > field.max) {
             newErrors[field.name] = `Must be at most ${field.max} characters`;
          }
          if (field.pattern) {
            try {
              const regex = new RegExp(field.pattern);
              if (!regex.test(strVal)) {
                newErrors[field.name] = `Format does not match pattern: ${field.pattern}`;
              }
            } catch (e) {
              console.warn('Invalid regex pattern:', field.pattern);
            }
          }
        }

        // 4. Email Validation
        if (field.type === 'email') {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
            newErrors[field.name] = 'Invalid email address';
          }
        }

        // 5. URL Validation
        if (field.type === 'url') {
          try {
             new URL(String(value));
          } catch (_) {
             newErrors[field.name] = 'Invalid URL (must include http:// or https://)';
          }
        }

        // 6. JSON Validation
        if (field.type === 'json') {
           if (typeof value === 'string') {
             try {
               JSON.parse(value);
             } catch (_) {
               newErrors[field.name] = 'Invalid JSON format';
             }
           }
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      await onSave(formData);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const renderFieldInput = (field: SchemaField) => {
    const value = formData[field.name] ?? '';
    const error = errors[field.name];

    switch (field.type) {
      case 'bool':
        return (
          <div className="flex items-center gap-2 h-9">
            <Switch 
              checked={!!value} 
              onCheckedChange={(checked: boolean) => handleChange(field.name, checked)} 
            />
            <span className="text-sm text-muted-foreground">{value ? 'True' : 'False'}</span>
            {error && <span className="text-[10px] text-destructive ml-2">{error}</span>}
          </div>
        );
      
      case 'select':
        return (
          <Select 
            value={value} 
            onChange={(e: any) => handleChange(field.name, e.target.value)}
            error={error}
            className="w-full"
          >
            <option value="">Select an option</option>
            {field.options?.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </Select>
        );

      case 'json':
        return (
          <div className="mt-1 w-full overflow-hidden">
            <JSONEditor 
              value={typeof value === 'string' ? value : JSON.stringify(value, null, 2)} 
              onChange={(val) => handleChange(field.name, val)}
              height="200px" 
            />
            {error && <p className="text-[10px] text-destructive mt-1">{error}</p>}
          </div>
        );

      case 'file':
        return (
          <div className="mt-1 space-y-2 w-full">
            <FileUploader 
              onUpload={(files) => handleChange(field.name, files[0]?.name || 'file_uploaded')} 
            />
            {value && (
              <div className="flex items-center gap-2 text-xs bg-secondary/30 p-2 rounded border border-border max-w-full">
                 <CheckSquare className="h-3 w-3 text-emerald-500 shrink-0" />
                 <span className="truncate">{value}</span>
              </div>
            )}
            {error && <p className="text-[10px] text-destructive">{error}</p>}
          </div>
        );
      
      case 'date':
        return (
          <div className="relative w-full">
            <Input 
              type="datetime-local"
              value={value ? new Date(value).toISOString().slice(0, 16) : ''}
              onChange={(e: any) => handleChange(field.name, new Date(e.target.value).toISOString())}
              error={error}
              className="w-full"
            />
          </div>
        );
        
      case 'number':
        return (
          <Input 
            type="number" 
            value={value} 
            onChange={(e: any) => handleChange(field.name, parseFloat(e.target.value))}
            min={field.min ?? undefined}
            max={field.max ?? undefined}
            error={error}
            className="w-full"
          />
        );
        
      case 'relation':
          return (
            <RelationSelect 
                value={value}
                onChange={(val: string) => handleChange(field.name, val)}
                relationTo={field.relationTo}
                error={error}
                depth={depth}
            />
          );

      case 'email':
          return <Input type="email" value={value} onChange={(e: any) => handleChange(field.name, e.target.value)} error={error} className="w-full" />;
      
      case 'url':
          return <Input type="url" value={value} onChange={(e: any) => handleChange(field.name, e.target.value)} error={error} className="w-full" />;

      case 'text':
      default:
        return <Input type="text" value={value} onChange={(e: any) => handleChange(field.name, e.target.value)} error={error} className="w-full" />;
    }
  };

  const getIconForType = (type: string) => {
      switch(type) {
          case 'text': return <Type className="h-3.5 w-3.5" />;
          case 'number': return <Hash className="h-3.5 w-3.5" />;
          case 'bool': return <CheckSquare className="h-3.5 w-3.5" />;
          case 'date': return <Calendar className="h-3.5 w-3.5" />;
          case 'email': return <Mail className="h-3.5 w-3.5" />;
          case 'url': return <LinkIcon className="h-3.5 w-3.5" />;
          case 'json': return <FileCode className="h-3.5 w-3.5" />;
          case 'file': return <UploadCloud className="h-3.5 w-3.5" />;
          case 'relation': return <Database className="h-3.5 w-3.5" />;
          default: return <Type className="h-3.5 w-3.5" />;
      }
  };

  return createPortal(
    <div className="fixed inset-0 flex justify-end isolate" style={{ zIndex }}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-300"
        onClick={onCancel}
      />

      {/* Side Panel */}
      <div className="relative w-full max-w-2xl h-full bg-background border-l border-border shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/5 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
              <span className="font-bold text-primary">{collection.name}</span>
              <span>/</span>
              <span>{record ? 'Edit' : 'Create'}</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight truncate pr-4">
              {record ? 'Edit Record' : 'New Record'}
            </h2>
          </div>
          <Button size="icon" variant="ghost" className="rounded-full h-8 w-8 shrink-0" onClick={onCancel}>
             <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="space-y-6">
              {collection.schema.map((field) => (
                  <div key={field.name} className="grid gap-2 md:grid-cols-4 md:gap-4 items-start">
                      <Label className="md:col-span-1 pt-2 text-sm font-medium text-muted-foreground flex items-center gap-2">
                          {getIconForType(field.type)}
                          <span className="truncate" title={field.name}>{field.name}</span>
                          {field.required && <span className="text-destructive">*</span>}
                      </Label>
                      <div className="md:col-span-3 w-full min-w-0">
                          {renderFieldInput(field)}
                      </div>
                  </div>
              ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-background flex gap-3 shrink-0">
            <Button variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSubmit} isLoading={isSaving} className="flex-1">
                <Save className="mr-2 h-4 w-4" /> Save Record
            </Button>
        </div>

      </div>
    </div>,
    document.body
  );
}
