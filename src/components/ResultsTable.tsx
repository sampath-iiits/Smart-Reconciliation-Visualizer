import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Search, Filter } from 'lucide-react';
import { ReconciliationResult, MatchStatus, FilterState } from '@/types/reconciliation';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ResultsTableProps {
  results: ReconciliationResult[];
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
}

type SortField = 'invoiceNumber' | 'status' | 'amountA' | 'amountB';
type SortDirection = 'asc' | 'desc';

const statusLabels: Record<MatchStatus, string> = {
  matched: 'Matched',
  mismatched: 'Mismatched',
  missing_a: 'Missing in Dataset A',
  missing_b: 'Missing in Dataset B',
};

const statusStyles: Record<MatchStatus, string> = {
  matched: 'bg-success-muted text-success',
  mismatched: 'bg-warning-muted text-warning',
  missing_a: 'bg-error-muted text-error',
  missing_b: 'bg-error-muted text-error',
};

export function ResultsTable({ results, filter, onFilterChange }: ResultsTableProps) {
  const [sortField, setSortField] = useState<SortField>('invoiceNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const filteredAndSortedResults = useMemo(() => {
    let filtered = results;

    // Apply status filter
    if (filter.status !== 'all') {
      if (filter.status === 'missing_a') {
        filtered = filtered.filter(r => r.status === 'missing_a' || r.status === 'missing_b');
      } else {
        filtered = filtered.filter(r => r.status === filter.status);
      }
    }

    // Apply search filter
    if (filter.searchQuery) {
      const query = filter.searchQuery.toLowerCase();
      filtered = filtered.filter(r => 
        r.invoiceNumber.toLowerCase().includes(query) ||
        r.recordA?.vendor?.toLowerCase().includes(query) ||
        r.recordB?.vendor?.toLowerCase().includes(query)
      );
    }

    // Sort results
    return [...filtered].sort((a, b) => {
      let comparison = 0;
      
      switch (sortField) {
        case 'invoiceNumber':
          comparison = a.invoiceNumber.localeCompare(b.invoiceNumber);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'amountA':
          comparison = (a.recordA?.amount || 0) - (b.recordA?.amount || 0);
          break;
        case 'amountB':
          comparison = (a.recordB?.amount || 0) - (b.recordB?.amount || 0);
          break;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [results, filter, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ChevronUp className="w-4 h-4" /> : 
      <ChevronDown className="w-4 h-4" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-elevated overflow-hidden"
    >
      {/* Filters */}
      <div className="p-4 border-b border-border flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by invoice or vendor..."
            value={filter.searchQuery}
            onChange={(e) => onFilterChange({ ...filter, searchQuery: e.target.value })}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select
            value={filter.status}
            onValueChange={(value) => onFilterChange({ ...filter, status: value as MatchStatus | 'all' })}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Records</SelectItem>
              <SelectItem value="matched">Matched</SelectItem>
              <SelectItem value="mismatched">Mismatched</SelectItem>
              <SelectItem value="missing_a">Missing</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="table-header">
              <th 
                className="px-4 py-3 text-left cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleSort('invoiceNumber')}
              >
                <div className="flex items-center gap-1">
                  Invoice # <SortIcon field="invoiceNumber" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-left cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center gap-1">
                  Status <SortIcon field="status" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-right cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleSort('amountA')}
              >
                <div className="flex items-center justify-end gap-1">
                  Amount A <SortIcon field="amountA" />
                </div>
              </th>
              <th 
                className="px-4 py-3 text-right cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleSort('amountB')}
              >
                <div className="flex items-center justify-end gap-1">
                  Amount B <SortIcon field="amountB" />
                </div>
              </th>
              <th className="px-4 py-3 text-left">Details</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filteredAndSortedResults.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    No records found matching your criteria
                  </td>
                </tr>
              ) : (
                filteredAndSortedResults.map((result, index) => (
                  <motion.tr
                    key={`${result.invoiceNumber}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.02 }}
                    className="table-row-hover border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-foreground">
                      {result.invoiceNumber}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[result.status]}`}>
                        {statusLabels[result.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm">
                      {result.recordA?.amount != null 
                        ? `$${result.recordA.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-sm">
                      {result.recordB?.amount != null 
                        ? `$${result.recordB.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground max-w-xs truncate">
                      {result.mismatchReasons?.join('; ') || 
                       result.recordA?.vendor || 
                       result.recordB?.vendor || 
                       '—'}
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border bg-muted/20 text-sm text-muted-foreground">
        Showing {filteredAndSortedResults.length} of {results.length} records
      </div>
    </motion.div>
  );
}
