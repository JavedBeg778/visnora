'use client';

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface VisibilityTrendChartProps {
  trends: any[];
}

export function VisibilityTrendChart({ trends }: VisibilityTrendChartProps) {
  if (!trends || trends.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-xs text-slate-400">
        No historical trend samples recorded yet. Run tracking runs to populate trajectory.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} tickLine={false} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E2E8F0',
            borderRadius: '12px',
            fontSize: '12px',
            color: '#172033',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
          }}
        />
        <Area
          type="monotone"
          dataKey="visibilityScore"
          name="Visibility Score"
          stroke="#2563EB"
          strokeWidth={2.5}
          fillOpacity={1}
          fill="url(#scoreGrad)"
        />
        <Area
          type="monotone"
          dataKey="mentionRate"
          name="Mention Rate (%)"
          stroke="#10B981"
          strokeWidth={2}
          fillOpacity={0}
          strokeDasharray="4 4"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

