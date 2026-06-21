import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Upload, Zap, RefreshCw, Database } from "lucide-react";

interface Dataset {
  id: string;
  name: string;
  source_type: string;
  status: string;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400",
  processing: "bg-blue-500/10 text-blue-400",
  enriched: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
};

export default function DatasetsPage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [enrichingId, setEnrichingId] = useState<string | null>(null);

  const { data: datasets = [], isLoading } = useQuery<Dataset[]>({
    queryKey: ["datasets"],
    queryFn: () => api.get("/datasets/").then((r) => r.data),
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return api.post("/datasets/upload", form);
    },
    onSuccess: () => { toast.success("File uploaded"); qc.invalidateQueries({ queryKey: ["datasets"] }); },
    onError: () => toast.error("Upload failed"),
  });

  const enrichMutation = useMutation({
    mutationFn: (id: string) => api.post("/datasets/enrich", { dataset_id: id }),
    onSuccess: () => {
      toast.success("Enrichment complete");
      qc.invalidateQueries({ queryKey: ["datasets"] });
      qc.invalidateQueries({ queryKey: ["analytics-summary"] });
      setEnrichingId(null);
    },
    onError: () => { toast.error("Enrichment failed"); setEnrichingId(null); },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Datasets</h1>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-2 bg-stellar-600 hover:bg-stellar-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          <Upload size={16} /> Upload CSV / Excel
        </button>
        <input ref={fileRef} type="file" accept=".csv,.xlsx" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadMutation.mutate(f); }} />
      </div>

      {isLoading ? (
        <p className="text-gray-400">Loading...</p>
      ) : datasets.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Database className="mx-auto mb-3 opacity-30" size={48} />
          <p>No datasets yet. Upload a CSV or Excel file to get started.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Name</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Source</th>
                <th className="text-left px-5 py-3 text-gray-400 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {datasets.map((ds) => (
                <tr key={ds.id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/40">
                  <td className="px-5 py-3 text-white font-medium">{ds.name}</td>
                  <td className="px-5 py-3 text-gray-400">{ds.source_type}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[ds.status] ?? ""}`}>
                      {ds.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {ds.status === "pending" && (
                      <button
                        onClick={() => { setEnrichingId(ds.id); enrichMutation.mutate(ds.id); }}
                        disabled={enrichingId === ds.id}
                        className="flex items-center gap-1 ml-auto text-xs bg-stellar-600/20 hover:bg-stellar-600/40 text-stellar-400 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {enrichingId === ds.id ? <RefreshCw size={12} className="animate-spin" /> : <Zap size={12} />}
                        Enrich
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
