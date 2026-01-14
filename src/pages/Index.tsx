import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Download, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { FileUpload } from '@/components/FileUpload';
import { SummaryCards } from '@/components/SummaryCards';
import { ResultsTable } from '@/components/ResultsTable';
import { ReconciliationCharts } from '@/components/ReconciliationCharts';
import { Button } from '@/components/ui/button';
import { 
  ParsedDataset, 
  ReconciliationResult, 
  ReconciliationSummary,
  FilterState,
  MatchStatus 
} from '@/types/reconciliation';
import { reconcileDatasets, calculateSummary } from '@/utils/reconciliation';

const Index = () => {
  const [datasetA, setDatasetA] = useState<ParsedDataset | null>(null);
  const [datasetB, setDatasetB] = useState<ParsedDataset | null>(null);
  const [results, setResults] = useState<ReconciliationResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [filter, setFilter] = useState<FilterState>({ status: 'all', searchQuery: '' });

  const canReconcile = datasetA && datasetB && datasetA.records.length > 0 && datasetB.records.length > 0;
  const hasResults = results.length > 0;

  const summary: ReconciliationSummary = useMemo(() => 
    calculateSummary(results), [results]
  );

  const handleReconcile = useCallback(() => {
    if (!datasetA || !datasetB) return;
    
    setIsProcessing(true);
    
    // Simulate processing delay for UX
    setTimeout(() => {
      const reconciliationResults = reconcileDatasets(
        datasetA.records,
        datasetB.records
      );
      setResults(reconciliationResults);
      setIsProcessing(false);
    }, 500);
  }, [datasetA, datasetB]);

  const handleReset = useCallback(() => {
    setDatasetA(null);
    setDatasetB(null);
    setResults([]);
    setFilter({ status: 'all', searchQuery: '' });
  }, []);

  const handleFilterChange = useCallback((status: MatchStatus | 'all') => {
    setFilter(prev => ({ ...prev, status }));
  }, []);

  const handleExport = useCallback(() => {
    if (results.length === 0) return;

    const csvContent = [
      ['Invoice Number', 'Status', 'Date A', 'Date B', 'Amount A', 'Amount B', 'Mismatch Reasons'].join(','),
      ...results.map(r => [
        r.invoiceNumber,
        r.status,
        r.recordA?.date || '',
        r.recordB?.date || '',
        r.recordA?.amount || '',
        r.recordB?.amount || '',
        r.mismatchReasons?.join('; ') || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reconciliation-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [results]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Upload Section */}
        <AnimatePresence mode="wait">
          {!hasResults ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto"
            >
              <div className="text-center mb-8">
                <motion.h2 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-3xl font-bold text-foreground mb-3"
                >
                  Reconcile Your Financial Data
                </motion.h2>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Upload two CSV files to compare records. We'll automatically match invoices 
                  and highlight discrepancies.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <FileUpload
                  label="Dataset A (e.g., Purchase Register)"
                  datasetName="datasetA"
                  onDataParsed={setDatasetA}
                  currentDataset={datasetA}
                />
                <FileUpload
                  label="Dataset B (e.g., Sales Register)"
                  datasetName="datasetB"
                  onDataParsed={setDatasetB}
                  currentDataset={datasetB}
                />
              </div>

              <div className="flex justify-center">
                <Button
                  onClick={handleReconcile}
                  disabled={!canReconcile || isProcessing}
                  className="btn-gradient min-w-[200px] h-12 text-base"
                >
                  {isProcessing ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Start Reconciliation
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>

              {/* Instructions */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-12 card-elevated p-6"
              >
                <h3 className="font-semibold text-foreground mb-4">How it works</h3>
                <div className="grid sm:grid-cols-3 gap-6">
                  {[
                    { step: '1', title: 'Upload Files', desc: 'Drop or select two CSV files containing your financial records' },
                    { step: '2', title: 'Auto-Match', desc: 'Records are matched by invoice number, date, and amount' },
                    { step: '3', title: 'Review Results', desc: 'See matched, mismatched, and missing records with detailed breakdown' },
                  ].map((item) => (
                    <div key={item.step} className="flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{item.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">
                    Reconciliation Results
                  </h2>
                  <p className="text-muted-foreground">
                    {datasetA?.name} vs {datasetB?.name}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Comparison
                  </Button>
                  <Button variant="outline" onClick={handleExport}>
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>

              {/* Summary Cards */}
              <SummaryCards 
                summary={summary} 
                onFilterChange={handleFilterChange}
                activeFilter={filter.status}
              />

              {/* Charts */}
              <ReconciliationCharts summary={summary} results={results} />

              {/* Results Table */}
              <ResultsTable 
                results={results} 
                filter={filter}
                onFilterChange={setFilter}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Smart Reconciliation Visualizer • Built for Financial Data Analysis
        </div>
      </footer>
    </div>
  );
};

export default Index;
