export interface RecordData {
  invoiceNumber: string;
  date: string;
  amount: number;
  vendor?: string;
  description?: string;
  [key: string]: string | number | undefined;
}

export interface ParsedDataset {
  name: string;
  records: RecordData[];
  headers: string[];
}

export type MatchStatus = 'matched' | 'mismatched' | 'missing_a' | 'missing_b';

export interface ReconciliationResult {
  status: MatchStatus;
  recordA?: RecordData;
  recordB?: RecordData;
  mismatchReasons?: string[];
  invoiceNumber: string;
}

export interface ReconciliationSummary {
  total: number;
  matched: number;
  mismatched: number;
  missingInA: number;
  missingInB: number;
}

export interface FilterState {
  status: MatchStatus | 'all';
  searchQuery: string;
}
