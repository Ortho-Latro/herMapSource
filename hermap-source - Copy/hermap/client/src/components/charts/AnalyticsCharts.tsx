interface BarItem {
  label: string;
  value: number;
  color?: string;
}

export function HorizontalBarChart({
  title,
  items,
  emptyLabel = 'No aggregated data available yet',
}: {
  title: string;
  items: BarItem[];
  emptyLabel?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));

  return (
    <div className="hermap-card p-6">
      <h3 className="text-base font-semibold text-[#24202B] mb-4">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-500">{emptyLabel}</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item, idx) => {
            const pct = Math.round((item.value / max) * 100);
            const barColor =
              item.color || (idx % 2 === 0 ? 'bg-[#7546A5]' : 'bg-[#D98BB5]');
            return (
              <div key={item.label}>
                <div className="flex justify-between text-xs font-medium text-[#24202B] mb-1">
                  <span className="truncate pr-2">{item.label}</span>
                  <span className="text-[#542C78] font-semibold">{item.value}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#F2ECF8] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor} transition-all duration-500`}
                    style={{ width: `${Math.max(pct, 6)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MonthlyTrendSvgChart({
  title,
  data,
}: {
  title: string;
  data: { month: string; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="hermap-card p-6">
      <h3 className="text-base font-semibold text-[#24202B] mb-4">{title}</h3>
      {data.length === 0 ? (
        <p className="text-sm text-gray-500">No trend data available yet.</p>
      ) : (
        <div className="flex items-end gap-4 h-44 pt-4 border-b border-purple-100">
          {data.map((d) => {
            const heightPct = Math.max(14, Math.round((d.count / max) * 100));
            return (
              <div key={d.month} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-xs font-semibold text-[#542C78] mb-1">{d.count}</span>
                <div
                  className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-[#542C78] to-[#7546A5] transition-all"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[11px] text-gray-500 mt-2">{d.month}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
