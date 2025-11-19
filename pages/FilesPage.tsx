import React from 'react';
import { Upload, Folder } from 'lucide-react';
import { Button, Card } from '../components/ui/Elements';

export const FilesPage = () => {
  return (
    <div className="p-6 space-y-6">
       <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">File Storage</h2>
        <Button>
          <Upload className="mr-2 h-4 w-4" /> Upload File
        </Button>
      </div>
      
      <Card>
         <div className="p-12 text-center border-2 border-dashed border-border rounded-lg bg-secondary/10">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Folder className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No files uploaded</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">Files uploaded to record 'file' fields will appear here. You can also manually upload assets.</p>
            <Button variant="outline">Browse Files</Button>
         </div>
      </Card>
    </div>
  );
};
