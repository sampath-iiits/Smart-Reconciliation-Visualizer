import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileSpreadsheet, X, CheckCircle2 } from 'lucide-react';
import Papa from 'papaparse';
import { ParsedDataset, RecordData } from '@/types/reconciliation';
import { normalizeRecord } from '@/utils/reconciliation';

interface FileUploadProps {
  label: string;
  datasetName: string;
  onDataParsed: (dataset: ParsedDataset | null) => void;
  currentDataset: ParsedDataset | null;
}

export function FileUpload({ label, datasetName, onDataParsed, currentDataset }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback((file: File) => {
    setIsProcessing(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (results.errors.length > 0) {
            console.warn('CSV parsing warnings:', results.errors);
          }

          const records: RecordData[] = results.data.map((row) => 
            normalizeRecord(row as Record<string, string>)
          ).filter(record => record.invoiceNumber);

          if (records.length === 0) {
            setError('No valid records found. Ensure the file has an invoice number column.');
            setIsProcessing(false);
            return;
          }

          const dataset: ParsedDataset = {
            name: file.name,
            records,
            headers: results.meta.fields || [],
          };

          onDataParsed(dataset);
          setIsProcessing(false);
        } catch (e) {
          setError('Failed to parse file. Please check the format.');
          setIsProcessing(false);
        }
      },
      error: () => {
        setError('Failed to read file');
        setIsProcessing(false);
      },
    });
  }, [onDataParsed]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      processFile(file);
    } else {
      setError('Please upload a CSV file');
    }
  }, [processFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleRemove = useCallback(() => {
    onDataParsed(null);
    setError(null);
  }, [onDataParsed]);

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-foreground">{label}</label>
      
      <AnimatePresence mode="wait">
        {currentDataset ? (
          <motion.div
            key="uploaded"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card-elevated p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success-muted flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="font-medium text-foreground">{currentDataset.name}</p>
                <p className="text-sm text-muted-foreground">
                  {currentDataset.records.length} records parsed
                </p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`upload-zone cursor-pointer ${isDragging ? 'upload-zone-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById(`file-${datasetName}`)?.click()}
          >
            <input
              id={`file-${datasetName}`}
              type="file"
              accept=".csv"
              onChange={handleFileInput}
              className="hidden"
            />
            
            <div className="flex flex-col items-center gap-3 text-center">
              {isProcessing ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-12 h-12 rounded-full border-2 border-primary border-t-transparent"
                />
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    {isDragging ? (
                      <FileSpreadsheet className="w-6 h-6 text-primary" />
                    ) : (
                      <Upload className="w-6 h-6 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {isDragging ? 'Drop file here' : 'Upload CSV file'}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Drag and drop or click to browse
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm text-error"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
