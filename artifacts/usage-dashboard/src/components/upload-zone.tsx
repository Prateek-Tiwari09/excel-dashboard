import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileSpreadsheet, AlertCircle, RefreshCw } from 'lucide-react';
import { parseFile, ParsedData } from '@/lib/parser';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface UploadZoneProps {
  onDataParsed: (data: ParsedData) => void;
  isProcessing?: boolean;
}

export function UploadZone({ onDataParsed, isProcessing }: UploadZoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFile = async (file: File) => {
    setError(null);
    if (!file.name.match(/\.(csv|xlsx|xls)$/i)) {
      setError("Please upload a .csv or .xlsx file.");
      return;
    }

    try {
      const parsed = await parseFile(file);
      onDataParsed(parsed);
    } catch (err: any) {
      setError(err.message || "Failed to parse file.");
    }
  };

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const loadSampleData = async () => {
    try {
      const csvContent = `timestamp,user_id,event_name,plan
2023-10-01T08:00:00Z,user_1,login,pro
2023-10-01T08:05:00Z,user_1,view_dashboard,pro
2023-10-01T09:15:00Z,user_2,login,free
2023-10-01T09:20:00Z,user_2,export_report,free
2023-10-02T10:00:00Z,user_1,create_project,pro
2023-10-02T11:00:00Z,user_3,login,enterprise
2023-10-03T14:00:00Z,user_1,login,pro
2023-10-03T15:30:00Z,user_3,view_dashboard,enterprise
2023-10-04T09:00:00Z,user_2,view_dashboard,free
2023-10-05T16:45:00Z,user_3,export_report,enterprise`;

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const file = new File([blob], 'sample_usage_data.csv', { type: 'text/csv' });
      await processFile(file);
    } catch (err) {
      setError("Failed to load sample data");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-12 flex flex-col items-center">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-3">
          Drop your usage export
        </h1>
        <p className="text-muted-foreground text-lg">
          Upload a raw CSV or Excel file. We'll instantly process it into a polished, presentation-ready report.
        </p>
      </div>

      <motion.div
        className={cn(
          "w-full rounded-2xl border-2 border-dashed transition-colors duration-200 ease-out flex flex-col items-center justify-center p-12 text-center bg-card shadow-sm cursor-pointer relative overflow-hidden",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/50",
          error ? "border-destructive/50 bg-destructive/5" : ""
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileSelect}
        />
        
        <AnimatePresence mode="wait">
          {isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center"
            >
              <RefreshCw className="w-12 h-12 text-primary animate-spin mb-4" />
              <p className="text-lg font-medium">Processing your data...</p>
            </motion.div>
          ) : (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center"
            >
              <div className={cn(
                "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors",
                isDragging ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}>
                <UploadCloud className="w-8 h-8" />
              </div>
              <p className="text-xl font-medium mb-1">
                Click to upload or drag and drop
              </p>
              <p className="text-muted-foreground mb-6">
                CSV, XLSX up to 50MB
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 rounded-lg bg-destructive/10 text-destructive flex items-center gap-3 w-full"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8">
        <Button variant="ghost" onClick={loadSampleData} className="text-muted-foreground hover:text-foreground">
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Try with sample data
        </Button>
      </div>
    </div>
  );
}
