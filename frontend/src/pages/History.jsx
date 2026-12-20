import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  History as HistoryIcon,
  Search,
  Trash2,
  Eye,
  X,
  Calculator,
  Bookmark,
  Layers,
  Download,
  RefreshCw
} from "lucide-react";

import { supabase } from "../services/supabase";

export default function History() {

  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("All");
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load real history from Supabase.

  async function loadHistory() {

    setLoading(true);
    setError("");

    try {

      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in to view your history.");
      }

      const [costResponse, advisorResponse] = await Promise.all([

        supabase
          .from("cost_estimates")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("advisor_history")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })

      ]);

      if (costResponse.error) {
        throw costResponse.error;
      }

      if (advisorResponse.error) {
        throw advisorResponse.error;
      }

      const costs = (costResponse.data || []).map((item) => ({
        ...item,
        type: "Cost Estimate",
        date: item.created_at,
        monthlyCost: Number(item.monthly_cost),
        yearlyCost: Number(item.yearly_cost),
        table: "cost_estimates"
      }));

      const advisors = (advisorResponse.data || []).map((item) => ({
        ...item,
        type: "Cloud Recommendation",
        date: item.created_at,
        table: "advisor_history"
      }));

      const combined = [...costs, ...advisors].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
      );

      setRecords(combined);

    } catch (err) {

      setError(err.message || "Unable to load your history.");
      console.error(err);

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  // Search and filtering.

  const filtered = records.filter((record) => {

    const matchesSearch = [
      record.provider,
      record.region,
      record.type,
      record.recommended_model,
      record.project
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesProvider =
      provider === "All" || record.provider === provider;

    const matchesType =
      type === "All" || record.type === type;

    return matchesSearch && matchesProvider && matchesType;

  });

  const costRecords = records.filter(
    (record) => record.type === "Cost Estimate"
  );

  const advisorRecords = records.filter(
    (record) => record.type === "Cloud Recommendation"
  );

  const totalCost = costRecords.reduce(
    (sum, record) => sum + Number(record.monthlyCost || 0),
    0
  );

  const averageCost = costRecords.length
    ? totalCost / costRecords.length
    : 0;

  // Delete individual records.

  async function deleteRecord(record) {

    if (!window.confirm("Permanently delete this record?")) {
      return;
    }

    setDeleting(true);
    setError("");
    setMessage("");

    try {

      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const { data, error } = await supabase
        .from(record.table)
        .delete()
        .eq("id", record.id)
        .eq("user_id", user.id)
        .select("id");

      if (error) throw error;

      if (!data?.length) {
        throw new Error("Record could not be deleted.");
      }

      setRecords((previous) =>
        previous.filter(
          (item) =>
            !(item.id === record.id && item.table === record.table)
        )
      );

      setSelected(null);
      setMessage("Record deleted successfully.");

    } catch (err) {

      setError(err.message || "Unable to delete record.");

    } finally {

      setDeleting(false);

    }
  }

  // Clear all records belonging to the current user.

  async function clearHistory() {

    if (!window.confirm(
      "Permanently delete all your saved estimates and recommendations? This cannot be undone."
    )) {
      return;
    }

    setDeleting(true);
    setError("");
    setMessage("");

    try {

      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const responses = await Promise.all([

        supabase
          .from("cost_estimates")
          .delete()
          .eq("user_id", user.id),

        supabase
          .from("advisor_history")
          .delete()
          .eq("user_id", user.id)

      ]);

      const failed = responses.find(
        (response) => response.error
      );

      await loadHistory();

      if (failed) {
        throw failed.error;
      }

      setSelected(null);
      setMessage("Your history has been cleared.");

    } catch (err) {

      setError(err.message || "Unable to clear all history.");

    } finally {

      setDeleting(false);

    }
  }

  // Export filtered records as CSV.

  function exportCSV() {

    const headers = [
      "Date",
      "Type",
      "Provider",
      "Region",
      "Project",
      "Recommended Model",
      "Suitability Score",
      "Monthly Cost USD",
      "Yearly Cost USD"
    ];

    const rows = filtered.map((record) => [

      record.date,
      record.type,
      record.provider || "",
      record.region || "",
      record.project || "",
      record.recommended_model || "",
      record.suitability_score ?? "",
      record.monthlyCost ?? "",
      record.yearlyCost ?? ""

    ]);

    const escapeCSV = (value) => {

      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "cloudwise_history.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const summaryCards = [
    {
      label: "Saved Estimates",
      value: costRecords.length,
      icon: Calculator,
      color: "text-primary"
    },
    {
      label: "Saved Recommendations",
      value: advisorRecords.length,
      icon: Layers,
      color: "text-blue-600"
    },
    {
      label: "Combined Monthly Estimates",
      value: `$${totalCost.toFixed(2)}`,
      icon: Bookmark,
      color: "text-green-600"
    },
    {
      label: "Average Monthly Estimate",
      value: `$${averageCost.toFixed(2)}`,
      icon: HistoryIcon,
      color: "text-indigo-600"
    }
  ];

  const details = selected
    ? selected.type === "Cost Estimate"
      ? [
          ["Provider", selected.provider],
          ["Region", selected.region],
          ["CPU", `${selected.cpu} vCPU`],
          ["RAM", `${selected.ram} GB`],
          ["Storage", `${selected.storage} GB`],
          ["Bandwidth", `${selected.bandwidth} GB`],
          ["Usage Hours", `${selected.hours} hrs`],
          ["Monthly Cost", `$${selected.monthlyCost.toFixed(2)}`],
          ["Yearly Cost", `$${selected.yearlyCost.toFixed(2)}`]
        ]
      : [
          ["Project Type", selected.project],
          ["Technical Expertise", selected.expertise],
          ["Infrastructure Control", selected.control],
          ["Expected Traffic", selected.traffic],
          ["Monthly Budget", `$${Number(selected.budget).toFixed(2)}`],
          ["Recommended Model", selected.recommended_model],
          ["Suitability Score", `${selected.suitability_score}%`]
        ]
    : [];

  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold">
            History
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your saved cloud estimates and recommendations.
          </p>

        </div>

        <Link
          to="/calculator"
          className="bg-primary text-white px-5 py-3 rounded-lg font-semibold flex items-center gap-2"
        >

          <Calculator size={18} />
          New Estimate

        </Link>

      </div>

      {/* Summary Cards */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">

        {summaryCards.map(({ label, value, icon: Icon, color }) => (

          <div
            key={label}
            className="bg-white border border-slate-200 rounded-xl p-6"
          >

            <Icon className={`${color} mb-4`} />

            <p className="text-slate-500 text-sm">
              {label}
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {loading || error ? "—" : value}
            </h2>

          </div>

        ))}

      </div>

      <p className="text-xs text-slate-500">
        Combined estimates represent saved scenarios,
        not actual cloud spending.
      </p>

      {/* Messages */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4"
        >
          {error}
        </div>

      )}

      {message && (

        <div
          role="status"
          className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4"
        >
          {message}
        </div>

      )}

      {/* History Table */}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        {/* Search and Controls */}

        <div className="p-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4">

            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search history..."
              aria-label="Search history"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="py-3 outline-none"
            />

          </div>

          <div className="flex flex-wrap gap-3">

            <select
              aria-label="Filter record type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-3"
            >

              <option value="All">All Records</option>
              <option>Cost Estimate</option>
              <option>Cloud Recommendation</option>

            </select>

            <select
              aria-label="Filter cloud provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="border border-slate-300 rounded-lg px-4 py-3"
            >

              <option value="All">All Providers</option>
              <option>AWS</option>
              <option>Azure</option>
              <option>GCP</option>

            </select>

            <button
              onClick={() => {
                setMessage("");
                loadHistory();
              }}
              disabled={loading || deleting}
              className="border border-slate-300 rounded-lg px-4 py-3 flex items-center gap-2 hover:bg-slate-50 disabled:opacity-40"
            >

              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />

              Refresh

            </button>

            <button
              onClick={exportCSV}
              disabled={loading || deleting || filtered.length === 0}
              className="border border-primary text-primary px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-indigo-50 disabled:opacity-40"
            >

              <Download size={18} />
              Export CSV

            </button>

            <button
              onClick={clearHistory}
              disabled={loading || deleting || records.length === 0}
              className="border border-red-200 text-red-600 px-4 py-3 rounded-lg flex items-center gap-2 hover:bg-red-50 disabled:opacity-40"
            >

              <Trash2 size={18} />
              Clear History

            </button>

          </div>

        </div>

        {/* Loading State */}

        {loading ? (

          <div className="py-20 text-center">

            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>

            <p className="text-slate-500 mt-4">
              Loading your cloud history...
            </p>

          </div>

        ) : error && records.length === 0 ? (

          <div className="py-16 text-center text-slate-500">
            History could not be loaded. Try refreshing.
          </div>

        ) : filtered.length === 0 ? (

          <div className="py-20 text-center">

            <HistoryIcon
              size={65}
              className="mx-auto text-slate-300 mb-5"
            />

            <h2 className="text-xl font-bold">
              No records found
            </h2>

            <p className="text-slate-500 mt-3">

              {records.length === 0
                ? "Your saved estimates and recommendations will appear here."
                : "Try changing your search or filters."}

            </p>

            <Link
              to="/calculator"
              className="inline-block bg-primary text-white px-6 py-3 rounded-lg mt-6"
            >
              Create an Estimate
            </Link>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-slate-100 text-slate-600">

                <tr>

                  <th className="p-4">Date</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Provider / Model</th>
                  <th className="p-4">Region / Project</th>
                  <th className="p-4">Cost / Score</th>
                  <th className="p-4">Actions</th>

                </tr>

              </thead>

              <tbody>

                {filtered.map((record) => (

                  <tr
                    key={`${record.table}-${record.id}`}
                    className="border-t border-slate-200 hover:bg-slate-50"
                  >

                    <td className="p-4">

                      {new Date(record.date).toLocaleDateString()}

                      <p className="text-xs text-slate-400 mt-1">

                        {new Date(record.date).toLocaleTimeString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit"
                          }
                        )}

                      </p>

                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          record.type === "Cost Estimate"
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >

                        {record.type}

                      </span>

                    </td>

                    <td className="p-4">

                      <span className="bg-indigo-50 text-primary px-3 py-1 rounded-full font-semibold">

                        {record.provider || record.recommended_model}

                      </span>

                    </td>

                    <td className="p-4 capitalize">

                      {record.region || record.project}

                    </td>

                    <td className="p-4 font-bold">

                      {record.type === "Cost Estimate"
                        ? `$${record.monthlyCost.toFixed(2)}`
                        : `${record.suitability_score}%`}

                    </td>

                    <td className="p-4">

                      <div className="flex gap-4">

                        <button
                          onClick={() => setSelected(record)}
                          className="text-primary"
                          title="View Details"
                          aria-label="View record details"
                        >

                          <Eye size={20} />

                        </button>

                        <button
                          onClick={() => deleteRecord(record)}
                          disabled={deleting}
                          className="text-red-500 disabled:opacity-40"
                          title="Delete"
                          aria-label="Delete record"
                        >

                          <Trash2 size={20} />

                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        <div className="border-t border-slate-200 px-6 py-4 text-sm text-slate-500">

          Showing {filtered.length} of {records.length} records

        </div>

      </div>

      {/* Details Modal */}

      {selected && (

        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-6"
          onClick={() => setSelected(null)}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Record details"
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto"
          >

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-2xl font-bold">

                {selected.type === "Cost Estimate"
                  ? "Estimate Details"
                  : "Recommendation Details"}

              </h2>

              <button
                onClick={() => setSelected(null)}
                aria-label="Close details"
              >

                <X />

              </button>

            </div>

            {details.map(([label, value]) => (

              <div
                key={label}
                className="flex justify-between gap-4 py-3 border-b border-slate-100"
              >

                <span className="text-slate-500">
                  {label}
                </span>

                <span className="font-semibold capitalize text-right">
                  {value}
                </span>

              </div>

            ))}

            <p className="text-xs text-slate-400 mt-4">

              Saved on {new Date(selected.date).toLocaleString()}

            </p>

            <button
              onClick={() => setSelected(null)}
              className="w-full bg-primary text-white rounded-lg py-3 mt-6 font-semibold"
            >

              Close

            </button>

          </div>

        </div>

      )}

    </div>

  );
}