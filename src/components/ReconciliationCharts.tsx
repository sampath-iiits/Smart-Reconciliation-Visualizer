import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { ReconciliationSummary, ReconciliationResult } from '@/types/reconciliation';

interface ChartsProps {
  summary: ReconciliationSummary;
  results: ReconciliationResult[];
}

const COLORS = {
  matched: 'hsl(152, 69%, 40%)',
  mismatched: 'hsl(38, 92%, 50%)',
  missing: 'hsl(0, 84%, 60%)',
};

export function ReconciliationCharts({ summary, results }: ChartsProps) {
  const pieData = [
    { name: 'Matched', value: summary.matched, color: COLORS.matched },
    { name: 'Mismatched', value: summary.mismatched, color: COLORS.mismatched },
    { name: 'Missing', value: summary.missingInA + summary.missingInB, color: COLORS.missing },
  ].filter(d => d.value > 0);

  // Calculate amount differences for mismatched records
  const mismatchedWithAmounts = results
    .filter(r => r.status === 'mismatched' && r.recordA && r.recordB)
    .slice(0, 10)
    .map(r => ({
      invoice: r.invoiceNumber.length > 10 
        ? r.invoiceNumber.slice(0, 10) + '...' 
        : r.invoiceNumber,
      'Dataset A': r.recordA?.amount || 0,
      'Dataset B': r.recordB?.amount || 0,
    }));

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
          <p className="text-sm font-medium text-foreground">{payload[0].name}</p>
          <p className="text-sm text-muted-foreground">
            {payload[0].value} records ({((payload[0].value / summary.total) * 100).toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card-elevated p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">Status Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => <span className="text-sm text-muted-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Bar Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="card-elevated p-6"
      >
        <h3 className="text-lg font-semibold text-foreground mb-4">Amount Comparison (Mismatched)</h3>
        {mismatchedWithAmounts.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mismatchedWithAmounts} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => `$${v.toLocaleString()}`} />
                <YAxis type="category" dataKey="invoice" width={80} tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(value: number) => `$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="Dataset A" fill="hsl(221, 83%, 53%)" radius={[0, 4, 4, 0]} />
                <Bar dataKey="Dataset B" fill="hsl(250, 83%, 60%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            No mismatched records to display
          </div>
        )}
      </motion.div>
    </div>
  );
}
