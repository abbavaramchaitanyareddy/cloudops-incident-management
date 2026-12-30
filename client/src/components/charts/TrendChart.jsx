import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatShortDate } from '../../utils/formatters';

export const TrendChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    ...item,
    label: formatShortDate(item.date),
  }));

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">14-Day Incident Velocity</h3>
        <p className="text-xs text-slate-500">Reported vs resolved incidents over the last two weeks</p>
      </div>
      {chartData.length === 0 ? (
        <div className="flex h-60 items-center justify-center text-sm text-slate-400">
          No incidents recorded in the last 14 days
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="gradCreated" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B5BFF" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#3B5BFF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#64748B', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 10px 25px -5px rgba(15,23,42,0.1)',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="created"
                name="Reported"
                stroke="#3B5BFF"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradCreated)"
              />
              <Area
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#gradResolved)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
