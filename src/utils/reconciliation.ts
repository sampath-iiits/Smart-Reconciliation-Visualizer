import { RecordData, ReconciliationResult, ReconciliationSummary } from '@/types/reconciliation';

/**
 * Normalize field names to standard format
 */
export function normalizeRecord(record: Record<string, string>): RecordData {
  const normalized: RecordData = {
    invoiceNumber: '',
    date: '',
    amount: 0,
  };

  // Map common field name variations
  const invoiceFields = ['invoice', 'invoicenumber', 'invoice_number', 'inv_no', 'invoice_no', 'invno'];
  const dateFields = ['date', 'invoicedate', 'invoice_date', 'trans_date', 'transaction_date'];
  const amountFields = ['amount', 'total', 'value', 'sum', 'amt'];
  const vendorFields = ['vendor', 'supplier', 'party', 'customer', 'name'];
  const descFields = ['description', 'desc', 'particulars', 'details', 'narration'];

  for (const [key, value] of Object.entries(record)) {
    const lowerKey = key.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    
    if (invoiceFields.some(f => lowerKey.includes(f))) {
      normalized.invoiceNumber = String(value).trim();
    } else if (dateFields.some(f => lowerKey.includes(f))) {
      normalized.date = String(value).trim();
    } else if (amountFields.some(f => lowerKey.includes(f))) {
      normalized.amount = parseFloat(String(value).replace(/[^0-9.-]/g, '')) || 0;
    } else if (vendorFields.some(f => lowerKey.includes(f))) {
      normalized.vendor = String(value).trim();
    } else if (descFields.some(f => lowerKey.includes(f))) {
      normalized.description = String(value).trim();
    }
    
    // Keep original field as well
    normalized[key] = value;
  }

  return normalized;
}

/**
 * Parse date string to comparable format
 */
function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  
  // Try various date formats
  const formats = [
    /(\d{4})-(\d{2})-(\d{2})/, // YYYY-MM-DD
    /(\d{2})\/(\d{2})\/(\d{4})/, // DD/MM/YYYY or MM/DD/YYYY
    /(\d{2})-(\d{2})-(\d{4})/, // DD-MM-YYYY
  ];

  for (const format of formats) {
    const match = dateStr.match(format);
    if (match) {
      const parsed = new Date(dateStr);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  }
  
  return new Date(dateStr);
}

/**
 * Compare two dates with tolerance
 */
function datesMatch(date1: string, date2: string, toleranceDays = 0): boolean {
  const d1 = parseDate(date1);
  const d2 = parseDate(date2);
  
  if (!d1 || !d2) return date1 === date2;
  
  const diffTime = Math.abs(d1.getTime() - d2.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays <= toleranceDays;
}

/**
 * Compare two amounts with tolerance
 */
function amountsMatch(amount1: number, amount2: number, tolerancePercent = 0.01): boolean {
  if (amount1 === amount2) return true;
  
  const diff = Math.abs(amount1 - amount2);
  const avg = (Math.abs(amount1) + Math.abs(amount2)) / 2;
  
  if (avg === 0) return diff === 0;
  
  return (diff / avg) <= tolerancePercent;
}

/**
 * Main reconciliation function
 */
export function reconcileDatasets(
  datasetA: RecordData[],
  datasetB: RecordData[],
  options = { dateTolerance: 1, amountTolerance: 0.01 }
): ReconciliationResult[] {
  const results: ReconciliationResult[] = [];
  const matchedBIndices = new Set<number>();

  // Create a map for faster lookup in dataset B
  const bByInvoice = new Map<string, { record: RecordData; index: number }[]>();
  datasetB.forEach((record, index) => {
    const key = record.invoiceNumber.toLowerCase().trim();
    if (!bByInvoice.has(key)) {
      bByInvoice.set(key, []);
    }
    bByInvoice.get(key)!.push({ record, index });
  });

  // Process each record in dataset A
  for (const recordA of datasetA) {
    const invoiceKey = recordA.invoiceNumber.toLowerCase().trim();
    const potentialMatches = bByInvoice.get(invoiceKey) || [];

    if (potentialMatches.length === 0) {
      // Missing in B
      results.push({
        status: 'missing_b',
        recordA,
        invoiceNumber: recordA.invoiceNumber,
      });
    } else {
      // Find best match
      let bestMatch: { record: RecordData; index: number } | null = null;
      let bestMismatchReasons: string[] = [];
      let isExactMatch = false;

      for (const { record: recordB, index } of potentialMatches) {
        if (matchedBIndices.has(index)) continue;

        const mismatchReasons: string[] = [];

        // Check date match
        if (!datesMatch(recordA.date, recordB.date, options.dateTolerance)) {
          mismatchReasons.push(`Date mismatch: ${recordA.date} vs ${recordB.date}`);
        }

        // Check amount match
        if (!amountsMatch(recordA.amount, recordB.amount, options.amountTolerance)) {
          mismatchReasons.push(`Amount mismatch: ${recordA.amount.toFixed(2)} vs ${recordB.amount.toFixed(2)}`);
        }

        if (mismatchReasons.length === 0) {
          // Exact match found
          bestMatch = { record: recordB, index };
          bestMismatchReasons = [];
          isExactMatch = true;
          break;
        } else if (!bestMatch || mismatchReasons.length < bestMismatchReasons.length) {
          bestMatch = { record: recordB, index };
          bestMismatchReasons = mismatchReasons;
        }
      }

      if (bestMatch) {
        matchedBIndices.add(bestMatch.index);
        results.push({
          status: isExactMatch ? 'matched' : 'mismatched',
          recordA,
          recordB: bestMatch.record,
          mismatchReasons: isExactMatch ? undefined : bestMismatchReasons,
          invoiceNumber: recordA.invoiceNumber,
        });
      } else {
        results.push({
          status: 'missing_b',
          recordA,
          invoiceNumber: recordA.invoiceNumber,
        });
      }
    }
  }

  // Find records in B that weren't matched (missing in A)
  datasetB.forEach((recordB, index) => {
    if (!matchedBIndices.has(index)) {
      results.push({
        status: 'missing_a',
        recordB,
        invoiceNumber: recordB.invoiceNumber,
      });
    }
  });

  return results;
}

/**
 * Calculate summary statistics
 */
export function calculateSummary(results: ReconciliationResult[]): ReconciliationSummary {
  return {
    total: results.length,
    matched: results.filter(r => r.status === 'matched').length,
    mismatched: results.filter(r => r.status === 'mismatched').length,
    missingInA: results.filter(r => r.status === 'missing_a').length,
    missingInB: results.filter(r => r.status === 'missing_b').length,
  };
}
