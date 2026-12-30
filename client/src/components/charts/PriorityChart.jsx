import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { PRIORITY_META } from '../../utils/constants';

export const PriorityChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    name: PRIORITY_META[item.priority]?.label || item.priority,
    count: item.count,
    color: PRIORITY_META[item.priority]?.color || '#3B5BFF',
  }));

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Priority Distribution</h3>
        <p className="text-xs text-slate-500">Breakdown of incidents by severity level</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 10px 25px -5px rgba(15,23,42,0.1)',
                fontSize: '12px',
              }}
            />
            <Bar dataKey="count" name="Incidents" radius={[8, 8, 0, 0]} maxBarSize={52}>
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
