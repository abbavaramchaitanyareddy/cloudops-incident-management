import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { STATUS_META } from '../../utils/constants';

export const StatusChart = ({ data = [] }) => {
  const chartData = data.map((item) => ({
    name: STATUS_META[item.status]?.label || item.status,
    value: item.count,
    color: STATUS_META[item.status]?.color || '#6366F1',
  }));

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="card p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900">Incident Status</h3>
        <p className="text-xs text-slate-500">Current operational lifecycle state</p>
      </div>
      {total === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-400">
          No incident data yet
        </div>
      ) : (
        <div className="relative h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="46%"
                innerRadius={58}
                outerRadius={86}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 10px 25px -5px rgba(15,23,42,0.1)',
                  fontSize: '12px',
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#475569' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pb-7">
            <span className="text-2xl font-extrabold text-slate-900">{total}</span>
            <span className="text-[11px] font-medium text-slate-500">Total</span>
          </div>
        </div>
      )}
    </div>
  );
};
