import { useState, useEffect } from "react";

import {
  Calculator,
  Cpu,
  HardDrive,
  MemoryStick,
  Globe,
  DollarSign,
  Save
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { calculateCost } from "../services/api";
import { supabase } from "../services/supabase";

const COLORS = [
  "#4F46E5",
  "#38BDF8",
  "#22C55E",
  "#F59E0B"
];

export default function CostCalculator() {

  const [provider, setProvider] = useState("AWS");
  const [region, setRegion] = useState("India");
  const [cpu, setCpu] = useState(2);
  const [ram, setRam] = useState(4);
  const [storage, setStorage] = useState(50);
  const [bandwidth, setBandwidth] = useState(100);
  const [hours, setHours] = useState(730);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  // Automatically calculate costs when inputs change.

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");
    setSaveError("");
    setSaved(false);
    setResult(null);

    const timer = setTimeout(async () => {

      try {

        const payload = {
          provider,
          region,
          cpu,
          ram,
          storage,
          bandwidth,
          hours
        };

        const response = await calculateCost(payload);

        if (active) {
          setResult({
            ...response.data,
            configuration: payload
          });
        }

      } catch (err) {

        if (active) {

          setError(
            "Unable to calculate costs. Please check your backend connection."
          );

          console.error(err);
        }

      } finally {

        if (active) {
          setLoading(false);
        }

      }

    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };

  }, [
    provider,
    region,
    cpu,
    ram,
    storage,
    bandwidth,
    hours
  ]);

  const monthlyCost = Number(result?.monthly_cost || 0);
  const yearlyCost = Number(result?.yearly_cost || 0);

  const breakdown = [
    {
      name: "CPU",
      value: Number(result?.breakdown?.cpu || 0)
    },
    {
      name: "RAM",
      value: Number(result?.breakdown?.ram || 0)
    },
    {
      name: "Storage",
      value: Number(result?.breakdown?.storage || 0)
    },
    {
      name: "Bandwidth",
      value: Number(result?.breakdown?.bandwidth || 0)
    }
  ];

  const isCurrentResult = result &&
    result.configuration.provider === provider &&
    result.configuration.region === region &&
    result.configuration.cpu === cpu &&
    result.configuration.ram === ram &&
    result.configuration.storage === storage &&
    result.configuration.bandwidth === bandwidth &&
    result.configuration.hours === hours;

  // Save the estimate permanently in Supabase.

  async function saveEstimate() {

    if (!isCurrentResult || loading || saving || saved) {
      return;
    }

    setSaving(true);
    setSaveError("");
    setSaved(false);

    try {

      const { error } = await supabase
        .from("cost_estimates")
        .insert({
          ...result.configuration,
          monthly_cost: monthlyCost,
          yearly_cost: yearlyCost
        });

      if (error) {
        throw error;
      }

      setSaved(true);

    } catch (err) {

      setSaveError(
        err.message || "Unable to save your estimate."
      );

      console.error(err);

    } finally {

      setSaving(false);

    }
  }

  const inputStyle =
    "w-full border border-slate-300 rounded-lg px-4 py-3 mt-2 bg-white outline-none focus:border-indigo-500";

  return (

    <div className="space-y-8">

      <div>

        <h1 className="text-3xl font-bold">
          Cost Calculator
        </h1>

        <p className="text-slate-500 mt-2">
          Estimate your cloud infrastructure expenses.
        </p>

      </div>

      {/* Pricing Disclaimer */}

      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 text-sm">

        Pricing is illustrative and intended for educational
        estimation. Actual cloud provider charges may vary.

      </div>

      <div className="grid xl:grid-cols-2 gap-8">

        {/* Resource Configuration */}

        <fieldset
          disabled={saving}
          className="bg-white border border-slate-200 rounded-xl p-8 space-y-6 min-w-0"
        >

          <h2 className="text-xl font-bold flex items-center gap-3">

            <Calculator className="text-primary" />

            Resource Configuration

          </h2>

          {/* Cloud Provider */}

          <div>

            <label className="font-semibold text-sm">
              Cloud Provider
            </label>

            <select
              className={inputStyle}
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >

              <option value="AWS">
                Amazon Web Services
              </option>

              <option value="Azure">
                Microsoft Azure
              </option>

              <option value="GCP">
                Google Cloud Platform
              </option>

            </select>

          </div>

          {/* Deployment Region */}

          <div>

            <label className="font-semibold text-sm">
              Deployment Region
            </label>

            <select
              className={inputStyle}
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >

              <option>India</option>
              <option>US East</option>
              <option>Europe</option>
              <option>Asia Pacific</option>

            </select>

          </div>

          {/* CPU */}

          <div>

            <div className="flex justify-between">

              <label className="flex items-center gap-2 font-semibold">

                <Cpu size={20} />

                Virtual CPUs

              </label>

              <span className="text-primary font-bold">
                {cpu} vCPU
              </span>

            </div>

            <input
              type="range"
              min="1"
              max="32"
              value={cpu}
              onChange={(e) => setCpu(Number(e.target.value))}
              className="w-full mt-4 accent-indigo-600"
            />

          </div>

          {/* RAM */}

          <div>

            <div className="flex justify-between">

              <label className="flex items-center gap-2 font-semibold">

                <MemoryStick size={20} />

                RAM

              </label>

              <span className="text-primary font-bold">
                {ram} GB
              </span>

            </div>

            <input
              type="range"
              min="1"
              max="128"
              value={ram}
              onChange={(e) => setRam(Number(e.target.value))}
              className="w-full mt-4 accent-indigo-600"
            />

          </div>

          {/* Storage */}

          <div>

            <div className="flex justify-between">

              <label className="flex items-center gap-2 font-semibold">

                <HardDrive size={20} />

                Storage

              </label>

              <span className="text-primary font-bold">
                {storage} GB
              </span>

            </div>

            <input
              type="range"
              min="10"
              max="1000"
              step="10"
              value={storage}
              onChange={(e) => setStorage(Number(e.target.value))}
              className="w-full mt-4 accent-indigo-600"
            />

          </div>

          {/* Bandwidth */}

          <div>

            <div className="flex justify-between">

              <label className="flex items-center gap-2 font-semibold">

                <Globe size={20} />

                Monthly Bandwidth

              </label>

              <span className="text-primary font-bold">
                {bandwidth} GB
              </span>

            </div>

            <input
              type="range"
              min="0"
              max="2000"
              step="10"
              value={bandwidth}
              onChange={(e) => setBandwidth(Number(e.target.value))}
              className="w-full mt-4 accent-indigo-600"
            />

          </div>

          {/* Usage Hours */}

          <div>

            <div className="flex justify-between">

              <label className="font-semibold">
                Monthly Usage Hours
              </label>

              <span className="text-primary font-bold">
                {hours} hrs
              </span>

            </div>

            <input
              type="range"
              min="0"
              max="744"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full mt-4 accent-indigo-600"
            />

          </div>

          <div className="bg-indigo-50 text-indigo-700 rounded-lg p-4 text-sm">

            Estimates are automatically recalculated by the
            CloudWise backend whenever your configuration changes.

          </div>

        </fieldset>

        {/* Estimated Costs */}

        <div className="space-y-6 min-w-0">

          {error && (

            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm"
            >

              {error}

            </div>

          )}

          {/* Monthly and Yearly Cost Card */}

          <div className="bg-indigo-600 text-white rounded-2xl p-8">

            <DollarSign size={32} />

            <p className="text-indigo-200 mt-4">
              Estimated Monthly Cost
            </p>

            <h2 className="text-5xl font-bold mt-3">

              {loading
                ? "Calculating..."
                : isCurrentResult
                  ? `$${monthlyCost.toFixed(2)}`
                  : "—"}

            </h2>

            <hr className="border-indigo-400 my-6" />

            <p className="text-indigo-200">
              Estimated Yearly Cost
            </p>

            <h3 className="text-3xl font-bold mt-2">

              {loading
                ? "..."
                : isCurrentResult
                  ? `$${yearlyCost.toFixed(2)}`
                  : "—"}

            </h3>

            <p className="text-indigo-200 text-xs mt-5">
              Currency: USD • Illustrative Estimate
            </p>

          </div>

          {/* Cost Breakdown Chart */}

          <div className="bg-white border border-slate-200 rounded-xl p-6">

            <h2 className="text-xl font-bold">
              Cost Breakdown
            </h2>

            {loading ? (

              <div className="h-64 flex flex-col items-center justify-center">

                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>

                <p className="text-slate-500 mt-4">
                  Calculating cloud expenses...
                </p>

              </div>

            ) : isCurrentResult ? (

              <>

                <ResponsiveContainer width="100%" height={250}>

                  <PieChart>

                    <Pie
                      data={breakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >

                      {breakdown.map((entry, index) => (

                        <Cell
                          key={entry.name}
                          fill={COLORS[index]}
                        />

                      ))}

                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        `$${Number(value).toFixed(2)}`
                      }
                    />

                  </PieChart>

                </ResponsiveContainer>

                {breakdown.map((item, index) => (

                  <div
                    key={item.name}
                    className="flex justify-between items-center py-3 border-b border-slate-100"
                  >

                    <div className="flex items-center gap-3">

                      <span
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: COLORS[index]
                        }}
                      />

                      {item.name}

                    </div>

                    <span className="font-semibold">
                      ${item.value.toFixed(2)}
                    </span>

                  </div>

                ))}

              </>

            ) : (

              <div className="h-64 flex items-center justify-center text-slate-500">

                No cost estimate available.

              </div>

            )}

          </div>

          {/* Save Error */}

          {saveError && (

            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm"
            >

              {saveError}

            </div>

          )}

          {/* Save Success */}

          {saved && (

            <div
              role="status"
              className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 text-sm"
            >

              Estimate successfully saved to your CloudWise history.

            </div>

          )}

          {/* Save Estimate Button */}

          <button
            onClick={saveEstimate}
            disabled={loading || saving || !isCurrentResult || saved}
            className="w-full bg-primary text-white py-4 rounded-xl font-semibold flex items-center justify-center gap-3 hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >

            <Save size={20} />

            {saving
              ? "Saving Estimate..."
              : saved
                ? "Estimate Saved!"
                : "Save Estimate"}

          </button>

        </div>

      </div>

    </div>

  );
}