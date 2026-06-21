import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Database, Zap, CheckCircle, Clock } from "lucide-react";

interface Summary {
  total_datasets: number;
  enriched: number;
  pending: number;
  enrichment_rate: number;
}

export default function DashboardPage() {
  const { data: summary } = useQuery<Summary>({
    queryKey: ["analytics-summary"],
    queryFn: () => api.get("/analytics/summary").then((r) => r.data),
  });

  const stats = [
    { label: "Total Datasets", value: summary?.total_datasets ?? 0, icon: Database, color: "text-blue-400" },
    { label: "Enriched", value: summary?.enriched ?? 0, icon: CheckCircle, color: "text-green-400" },
    { label: "Pending", value: summary?.pending ?? 0, icon: Clock, color: "text-yellow-400" },
    { label: "Enrichment Rate", value: `${summary?.enrichment_rate ?? 0}%`, icon: Zap, color: "text-stellar-500" },
  ];

  const chartData = summary ? [
    { name: "Enriched", value: summary.enriched, fill: "#4f46e5" },
    { name: "Pending", value: summary.pending, fill: "#eab308" },
    { name: "Failed", value: Math.max(0, summary.total_datasets - summary.enriched - summary.pending), fill: "#ef4444" },
  ] : [];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">{label}</span>
              <Icon size={18} className={color} />
            </div>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Dataset Status Overview</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }} labelStyle={{ color: "#f9fafb" }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
