import { motion } from 'framer-motion';
import { FileCheck, FileWarning, FileMinus, Files } from 'lucide-react';
import { ReconciliationSummary, MatchStatus } from '@/types/reconciliation';

interface SummaryCardsProps {
  summary: ReconciliationSummary;
  onFilterChange: (status: MatchStatus | 'all') => void;
  activeFilter: MatchStatus | 'all';
}

const cards = [
  { 
    key: 'all' as const, 
    label: 'Total Records', 
    icon: Files, 
    getValue: (s: ReconciliationSummary) => s.total,
    colorClass: 'bg-primary/10 text-primary',
    borderClass: 'border-primary',
  },
  { 
    key: 'matched' as const, 
    label: 'Matched', 
    icon: FileCheck, 
    getValue: (s: ReconciliationSummary) => s.matched,
    colorClass: 'bg-success-muted text-success',
    borderClass: 'border-success',
  },
  { 
    key: 'mismatched' as const, 
    label: 'Mismatched', 
    icon: FileWarning, 
    getValue: (s: ReconciliationSummary) => s.mismatched,
    colorClass: 'bg-warning-muted text-warning',
    borderClass: 'border-warning',
  },
  { 
    key: 'missing' as const, 
    label: 'Missing', 
    icon: FileMinus, 
    getValue: (s: ReconciliationSummary) => s.missingInA + s.missingInB,
    colorClass: 'bg-error-muted text-error',
    borderClass: 'border-error',
  },
];

export function SummaryCards({ summary, onFilterChange, activeFilter }: SummaryCardsProps) {
  const handleClick = (key: string) => {
    if (key === 'missing') {
      // Toggle between showing all missing or just missing_a/missing_b
      onFilterChange(activeFilter === 'missing_a' || activeFilter === 'missing_b' ? 'all' : 'missing_a');
    } else {
      onFilterChange(key as MatchStatus | 'all');
    }
  };

  const isActive = (key: string) => {
    if (key === 'missing') {
      return activeFilter === 'missing_a' || activeFilter === 'missing_b';
    }
    return activeFilter === key;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const value = card.getValue(summary);
        const active = isActive(card.key);
        
        return (
          <motion.button
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => handleClick(card.key)}
            className={`card-interactive p-5 text-left transition-all ${
              active ? `ring-2 ring-offset-2 ${card.borderClass}` : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className={`w-10 h-10 rounded-lg ${card.colorClass} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <motion.span
                key={value}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-2xl font-bold text-foreground"
              >
                {value}
              </motion.span>
            </div>
            <p className="mt-3 text-sm font-medium text-muted-foreground">{card.label}</p>
            {card.key !== 'all' && summary.total > 0 && (
              <p className="text-xs text-muted-foreground/70 mt-1">
                {((value / summary.total) * 100).toFixed(1)}% of total
              </p>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
