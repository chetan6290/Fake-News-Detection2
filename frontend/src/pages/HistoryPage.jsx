import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Clock, AlertTriangle, CheckCircle, Trash2, RefreshCw, BarChart2, Filter } from "lucide-react";
import toast from "react-hot-toast";
import { getHistory, getStats, deleteRecord } from "../utils/api";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

function StatCard({ label, value, color }) {
  return (
    <div className="card text-center py-5" style={{ background: "var(--surface)" }}>
      <div
        className="font-display font-bold text-3xl mb-1"
        style={{ color: color || "var(--accent)" }}
      >
        {value}
      </div>
      <div className="text-xs" style={{ color: "var(--text-muted)" }}>
        {label}
      </div>
    </div>
  );
}

function RecordRow({ record, onDelete }) {
  const isFake = record.label === "FAKE";
  const color = isFake ? "#ef4444" : "#22c55e";
  const confPct = Math.round((record.confidence || 0) * 100);

  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl border transition-all hover:border-opacity-60"
      style={{ background: "var(--surface2)", borderColor: "var(--border)" }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}20` }}
      >
        {isFake ? (
          <AlertTriangle size={16} color={color} />
        ) : (
          <CheckCircle size={16} color={color} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium truncate mb-1"
          style={{ color: "var(--text)" }}
        >
          {record.headline || record.source_url || "Article analysis"}
        </p>
        <div className="flex items-center gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
          <span
            className="font-mono font-semibold"
            style={{ color }}
          >
            {record.label}
          </span>
          <span>{confPct}% confidence</span>
          <span>Score: {record.credibility_score}/100</span>
        </div>
      </div>

      {record.created_at && (
        <div
          className="hidden sm:flex items-center gap-1 text-xs shrink-0"
          style={{ color: "var(--text-muted)" }}
        >
          <Clock size={11} />
          {new Date(record.created_at).toLocaleDateString()}
        </div>
      )}

      <button
        onClick={() => onDelete(record.id)}
        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:opacity-80 shrink-0"
        style={{
          background: "rgba(239,68,68,0.1)",
          color: "#f87171",
        }}
        title="Delete record"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export default function HistoryPage() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [histData, statsData] = await Promise.all([
        getHistory(page, 10, filter || null),
        getStats(),
      ]);
      setRecords(histData.records);
      setTotalPages(histData.pages);
      setStats(statsData);
    } catch (err) {
      setError(err.message || "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id) => {
    try {
      await deleteRecord(id);
      toast.success("Record deleted");
      fetchData();
    } catch (err) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const pieData = stats
    ? [
        { name: "Fake", value: stats.fake_count, fill: "#ef4444" },
        { name: "Real", value: stats.real_count, fill: "#22c55e" },
      ]
    : [];

  return (
    <div className="page-enter max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="font-display font-bold text-4xl mb-2" style={{ color: "var(--text)" }}>
            History
          </h1>
          <p style={{ color: "var(--text-muted)" }}>
            All past prediction analyses stored in MongoDB.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all hover:opacity-80"
          style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
          title="Refresh"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Analyses" value={stats.total_predictions} />
          <StatCard label="Fake News" value={stats.fake_count} color="#ef4444" />
          <StatCard label="Real News" value={stats.real_count} color="#22c55e" />
          <StatCard label="Avg Credibility" value={`${stats.avg_credibility_score}%`} color="var(--accent)" />
        </div>
      )}

      {/* Pie chart */}
      {stats && stats.total_predictions > 0 && (
        <div className="card mb-8" style={{ background: "var(--surface)" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "var(--text-muted)" }}>
            DISTRIBUTION
          </h3>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)" }}
                />
                <Legend wrapperStyle={{ color: "var(--text-muted)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1">
              <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                Out of <strong style={{ color: "var(--text)" }}>{stats.total_predictions}</strong> analyses,{" "}
                <strong style={{ color: "#ef4444" }}>{stats.fake_percentage}%</strong> were identified as fake news.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-3 mb-5">
        <Filter size={15} style={{ color: "var(--text-muted)" }} />
        <span className="text-sm" style={{ color: "var(--text-muted)" }}>Filter:</span>
        {["", "FAKE", "REAL"].map((f) => (
          <button
            key={f || "all"}
            onClick={() => { setFilter(f); setPage(1); }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
            style={{
              background: filter === f ? "var(--accent)" : "var(--surface2)",
              borderColor: filter === f ? "var(--accent)" : "var(--border)",
              color: filter === f ? "white" : "var(--text-muted)",
            }}
          >
            {f || "All"}
          </button>
        ))}
      </div>

      {/* Records */}
      {loading ? (
        <div className="text-center py-20" style={{ color: "var(--text-muted)" }}>
          <RefreshCw size={32} className="mx-auto animate-spin mb-3 opacity-50" />
          Loading history...
        </div>
      ) : error ? (
        <div
          className="card text-center py-12"
          style={{ background: "rgba(239,68,68,0.05)", borderColor: "rgba(239,68,68,0.2)", color: "#f87171" }}
        >
          {error}
          <br />
          <button onClick={fetchData} className="text-sm underline mt-2">Retry</button>
        </div>
      ) : records.length === 0 ? (
        <div className="card text-center py-16" style={{ background: "var(--surface)" }}>
          <Clock size={40} className="mx-auto mb-4" style={{ color: "var(--text-muted)" }} />
          <p style={{ color: "var(--text-muted)" }}>No analyses found.</p>
          <Link to="/detect" className="btn-primary inline-block mt-4 text-sm">
            Analyze News
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => (
            <RecordRow key={record.id} record={record} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
          >
            Previous
          </button>
          <span
            className="px-4 py-2 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
            style={{ background: "var(--surface)", borderColor: "var(--border)", color: "var(--text-muted)" }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
