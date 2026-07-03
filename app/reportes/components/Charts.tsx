'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

const PAYMENT_COLORS = ['#6EE7B7', '#7CD4FD', '#C4B5FD', '#FDBA74']
const SERVICE_COLORS = ['#7CD4FD', '#F9A8D4', '#6EE7B7', '#FDBA74', '#C4B5FD']

type PaymentChartProps = { data: { name: string; value: number; amount: number }[] }
type ServiceChartProps = { data: { name: string; cantidad: number }[] }

function CustomTooltipPayment({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-lg px-4 py-2 text-sm shadow-xl">
        <p className="text-white font-bold">{payload[0].name}</p>
        <p className="text-brand-white/70">{payload[0].value} transacciones</p>
        <p className="text-green-400 font-semibold">${payload[0].payload.amount.toFixed(2)}</p>
      </div>
    )
  }
  return null
}

function CustomTooltipService({ active, payload }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-lg px-4 py-2 text-sm shadow-xl">
        <p className="text-white font-bold">{payload[0].payload.name}</p>
        <p className="text-[#7CD4FD] font-semibold">{payload[0].value} realizados</p>
      </div>
    )
  }
  return null
}

export function PaymentPieChart({ data }: PaymentChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={110}
          paddingAngle={4}
          dataKey="value"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltipPayment />} />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function ServiceBarChart({ data }: ServiceChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: 'rgba(255,255,255,0.7)', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          width={140}
        />
        <Tooltip content={<CustomTooltipService />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar dataKey="cantidad" radius={[0, 6, 6, 0]} maxBarSize={28}>
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={SERVICE_COLORS[index % SERVICE_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
