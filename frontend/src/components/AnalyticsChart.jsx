import React from 'react';

// Custom SVG Line Chart: Client Growth
export const ClientGrowthChart = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-52 text-neutral-500 text-sm font-medium">
        No growth data recorded.
      </div>
    );
  }

  const height = 160;
  const width = 340;
  const padding = 30;

  const maxVal = Math.max(...data.map(d => d.count), 5);
  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    const y = height - padding - (d.count / maxVal) * (height - padding * 2);
    return { x, y, name: d.name, count: d.count };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  return (
    <div className="w-full overflow-x-auto py-2">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Draw background grid lines */}
        {[0, 0.5, 1].map((level, i) => {
          const y = padding + level * (height - padding * 2);
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="var(--border-color)"
              strokeDasharray="4 4"
              strokeWidth="0.8"
            />
          );
        })}

        {/* Draw line */}
        {pathD && (
          <path
            d={pathD}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Draw points & labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#white"
              stroke="var(--primary)"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              fill="var(--text-secondary)"
              style={{ fontSize: '0.7rem', fontWeight: 600 }}
            >
              {p.name}
            </text>
            <text
              x={p.x}
              y={p.y - 8}
              textAnchor="middle"
              fill="var(--text-primary)"
              style={{ fontSize: '0.7rem', fontWeight: 700 }}
            >
              {p.count}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

// Custom SVG Donut Chart: Booking Trends
export const BookingTrendsChart = ({ data = [] }) => {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  
  if (total === 0) {
    return (
      <div className="flex items-center justify-center h-52 text-neutral-500 text-sm font-medium">
        No booking records.
      </div>
    );
  }

  const colors = [
    'var(--success)', // Approved
    'var(--warning)', // Pending
    'var(--danger)',  // Rejected
  ];

  let currentPercentage = 0;
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~314.16

  const slices = data.map((item, index) => {
    const percentage = total > 0 ? (item.count / total) * 100 : 0;
    const strokeLength = (percentage / 100) * circumference;
    const strokeOffset = circumference - (currentPercentage / 100) * circumference;
    
    currentPercentage += percentage;

    return {
      ...item,
      percentage,
      strokeLength,
      strokeOffset,
      color: colors[index % colors.length],
    };
  });

  return (
    <div className="flex items-center justify-around gap-5 flex-wrap py-2">
      <svg width="150" height="150" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="transparent"
          stroke="var(--bg-tertiary)"
          strokeWidth={strokeWidth}
        />
        {slices.map((slice, index) => (
          <circle
            key={index}
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke={slice.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${slice.strokeLength} ${circumference}`}
            strokeDashoffset={slice.strokeOffset}
            transform="rotate(-90 60 60)"
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease',
              cursor: 'pointer',
            }}
          />
        ))}
        <text
          x="60"
          y="56"
          textAnchor="middle"
          fill="var(--text-primary)"
          style={{ fontSize: '1.2rem', fontWeight: 850 }}
        >
          {total}
        </text>
        <text
          x="60"
          y="72"
          textAnchor="middle"
          fill="var(--text-secondary)"
          style={{ fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}
        >
          Bookings
        </text>
      </svg>

      {/* Legend */}
      <div className="flex flex-col gap-2.5 min-w-[130px]">
        {slices.map((slice, index) => (
          <div key={index} className="flex items-center gap-2.5">
            <div className="w-3 h-3 rounded-md" style={{ backgroundColor: slice.color }} />
            <div className="flex-1">
              <p className="text-xs font-bold text-neutral-800">{slice.name}</p>
              <p className="text-[10px] text-neutral-450">
                {slice.count} event ({Math.round(slice.percentage)}%)
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Custom SVG Bar Chart: Revenue Analytics
export const RevenueAnalyticsChart = ({ data = [] }) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-52 text-neutral-500 text-sm font-medium">
        No sales revenue logged.
      </div>
    );
  }

  const chartHeight = 140;
  const barWidth = 36;
  const gap = 20;
  const paddingX = 40;
  const chartWidth = Math.max(340, data.length * (barWidth + gap) + paddingX * 2);

  const maxVal = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="w-full overflow-x-auto py-2">
      <svg width="100%" height={chartHeight + 40} viewBox={`0 0 ${chartWidth} ${chartHeight + 40}`}>
        {/* Grid tracker tracks */}
        {[0, 0.5, 1].map((level, i) => {
          const y = chartHeight - level * chartHeight + 10;
          return (
            <g key={i}>
              <line
                x1={paddingX}
                y1={y}
                x2={chartWidth - paddingX}
                y2={y}
                stroke="var(--border-color)"
                strokeDasharray="4 4"
                strokeWidth="0.8"
              />
              <text x={paddingX - 10} y={y + 4} textAnchor="end" fill="var(--text-muted)" style={{ fontSize: '0.65rem', fontWeight: 650 }}>
                ₹{Math.round(level * maxVal)}
              </text>
            </g>
          );
        })}

        {/* Draw bars */}
        {data.map((item, index) => {
          const x = paddingX + index * (barWidth + gap) + gap / 2;
          const barHeight = (item.count / maxVal) * chartHeight;
          const y = chartHeight - barHeight + 10;

          return (
            <g key={index} style={{ cursor: 'pointer' }}>
              <title>{`${item.name}: ₹${item.count} revenue`}</title>
              <rect
                x={x}
                y={10}
                width={barWidth}
                height={chartHeight}
                rx="6"
                fill="var(--bg-tertiary)"
                opacity="0.4"
              />
              {barHeight > 0 && (
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill="var(--primary)"
                  style={{
                    transition: 'height 0.8s ease, y 0.8s ease',
                  }}
                />
              )}
              {/* Category label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 24}
                textAnchor="middle"
                fill="var(--text-secondary)"
                style={{ fontSize: '0.7rem', fontWeight: 600 }}
              >
                {item.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
