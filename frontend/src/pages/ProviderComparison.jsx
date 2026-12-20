import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Cloud,
  CheckCircle,
  ArrowRight,
  Trophy,
  TrendingDown,
  DollarSign
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

import { compareProviders } from "../services/api";

const providers = [
  {
    name: "Amazon Web Services",
    short: "AWS",
    color: "#FF9900",
    compute: "Amazon EC2",
    platform: "Elastic Beanstalk",
    objectStorage: "Amazon S3",
    database: "Amazon RDS",
    bestFor: "Flexible infrastructure and enterprise applications"
  },
  {
    name: "Microsoft Azure",
    short: "Azure",
    color: "#0078D4",
    compute: "Azure Virtual Machines",
    platform: "Azure App Service",
    objectStorage: "Azure Blob Storage",
    database: "Azure SQL Database",
    bestFor: "Microsoft ecosystem and enterprise integration"
  },
  {
    name: "Google Cloud",
    short: "GCP",
    color: "#4285F4",
    compute: "Compute Engine",
    platform: "App Engine",
    objectStorage: "Cloud Storage",
    database: "Cloud SQL",
    bestFor: "Data analytics and cloud-native applications"
  }
];

export default function ProviderComparison() {

  const [cpu, setCpu] = useState(2);
  const [ram, setRam] = useState(4);
  const [storage, setStorage] = useState(50);
  const [bandwidth, setBandwidth] = useState(100);
  const [region, setRegion] = useState("US East");
  const [hours, setHours] = useState(730);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch comparison from FastAPI.

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");
    setResult(null);

    const timer = setTimeout(async () => {

      try {

        const response = await compareProviders({
          cpu,
          ram,
          storage,
          bandwidth,
          region,
          hours
        });

        if (active) {
          setResult(response.data);
        }

      } catch (err) {

        if (active) {

          setError(
            "Unable to compare providers. Please check your backend connection."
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

  }, [cpu, ram, storage, bandwidth, region, hours]);

  // Merge backend pricing with provider information.

  const results = providers.map((provider) => {

    const backendProvider = result?.comparison?.find(
      (item) => item.provider === provider.short
    );

    return {
      ...provider,
      cost: backendProvider
        ? Number(backendProvider.monthly_cost)
        : null,
      yearlyCost: backendProvider
        ? Number(backendProvider.yearly_cost)
        : null
    };
  });

  const cheapest = results.find(
    (provider) => provider.short === result?.recommended_provider
  );

  const monthlySavings = Number(
    result?.potential_monthly_savings || 0
  );

  const yearlySavings = Number(
    result?.potential_yearly_savings || 0
  );

  const chartData = results
    .filter((provider) => provider.cost !== null)
    .map((provider) => ({
      name: provider.short,
      cost: provider.cost,
      color: provider.color
    }));

  const fields = [
    {
      label: "Virtual CPUs",
      value: cpu,
      setter: setCpu,
      min: 1,
      max: 32
    },
    {
      label: "RAM (GB)",
      value: ram,
      setter: setRam,
      min: 1,
      max: 128
    },
    {
      label: "Storage (GB)",
      value: storage,
      setter: setStorage,
      min: 10,
      max: 1000
    },
    {
      label: "Bandwidth (GB)",
      value: bandwidth,
      setter: setBandwidth,
      min: 0,
      max: 2000
    }
  ];

  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold">
          Provider Comparison
        </h1>

        <p className="text-slate-500 mt-2">
          Compare leading cloud providers and discover the best
          option for your workload.
        </p>

      </div>

      {/* Pricing Disclaimer */}

      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 text-sm">

        All prices are illustrative estimates based on your selected
        region and monthly usage hours. Actual cloud provider
        charges may vary.

      </div>

      {/* Configuration */}

      <div className="bg-white border border-slate-200 rounded-xl p-6">

        <h2 className="text-xl font-bold mb-6">
          Compare Your Workload
        </h2>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6">

          {fields.map((field) => (

            <div key={field.label}>

              <div className="flex justify-between mb-3">

                <label className="text-sm font-semibold">
                  {field.label}
                </label>

                <span className="text-primary font-bold">
                  {field.value}
                </span>

              </div>

              <input
                type="range"
                aria-label={field.label}
                min={field.min}
                max={field.max}
                value={field.value}
                onChange={(e) =>
                  field.setter(Number(e.target.value))
                }
                className="w-full accent-indigo-600"
              />

            </div>

          ))}

        </div>

        {/* Region and Hours */}

        <div className="grid md:grid-cols-2 gap-6 mt-8">

          <div>

            <label className="text-sm font-semibold">
              Deployment Region
            </label>

            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 mt-2 bg-white outline-none focus:border-indigo-500"
            >

              <option>US East</option>
              <option>India</option>
              <option>Europe</option>
              <option>Asia Pacific</option>

            </select>

          </div>

          <div>

            <div className="flex justify-between">

              <label className="text-sm font-semibold">
                Monthly Usage Hours
              </label>

              <span className="text-primary font-bold">
                {hours} hrs
              </span>

            </div>

            <input
              type="range"
              aria-label="Monthly usage hours"
              min="0"
              max="744"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full mt-5 accent-indigo-600"
            />

          </div>

        </div>

      </div>

      {/* Error Message */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4"
        >

          {error}

        </div>

      )}

      {/* Loading State */}

      {loading && (

        <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center">

          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>

          <p className="text-slate-500 mt-4 font-medium">
            Comparing cloud providers...
          </p>

        </div>

      )}

      {/* Comparison Results */}

      {!loading && result && (

        <>

          {/* Savings Cards */}

          <div className="grid md:grid-cols-3 gap-6">

            <div className="bg-white border border-slate-200 rounded-xl p-6">

              <Trophy className="text-primary" size={28} />

              <p className="text-slate-500 text-sm mt-4">
                Lowest Cost Provider
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {cheapest?.short || "—"}
              </h2>

            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">

              <TrendingDown className="text-green-600" size={28} />

              <p className="text-slate-500 text-sm mt-4">
                Potential Monthly Savings
              </p>

              <h2 className="text-3xl font-bold text-green-600 mt-2">
                ${monthlySavings.toFixed(2)}
              </h2>

            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">

              <DollarSign className="text-primary" size={28} />

              <p className="text-slate-500 text-sm mt-4">
                Potential Yearly Savings
              </p>

              <h2 className="text-3xl font-bold text-green-600 mt-2">
                ${yearlySavings.toFixed(2)}
              </h2>

            </div>

          </div>

          {/* Provider Cards */}

          <div className="grid lg:grid-cols-3 gap-6">

            {results.map((provider) => (

              <div
                key={provider.short}
                className={`bg-white rounded-xl border-2 p-6 ${
                  provider.short === cheapest?.short
                    ? "border-green-500"
                    : "border-slate-200"
                }`}
              >

                <div className="flex justify-between items-center">

                  <Cloud
                    size={40}
                    style={{ color: provider.color }}
                  />

                  {provider.short === cheapest?.short && (

                    <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-3 py-2 rounded-full">

                      <Trophy size={14} />

                      Lowest Cost

                    </span>

                  )}

                </div>

                <h2 className="text-xl font-bold mt-5">
                  {provider.name}
                </h2>

                <p className="text-slate-500 text-sm mt-3 min-h-12">
                  {provider.bestFor}
                </p>

                <div className="bg-slate-50 rounded-xl p-5 mt-6">

                  <p className="text-sm text-slate-500">
                    Estimated Monthly Cost
                  </p>

                  <h3 className="text-4xl font-bold mt-2">

                    {provider.cost !== null
                      ? `$${provider.cost.toFixed(2)}`
                      : "—"}

                  </h3>

                  <p className="text-sm text-slate-500 mt-2">

                    {provider.yearlyCost !== null
                      ? `$${provider.yearlyCost.toFixed(2)} / year`
                      : "—"}

                  </p>

                </div>

                <div className="space-y-3 mt-6">

                  {[
                    provider.compute,
                    provider.platform,
                    provider.objectStorage,
                    provider.database
                  ].map((service) => (

                    <div
                      key={service}
                      className="flex items-center gap-3 text-sm"
                    >

                      <CheckCircle
                        size={18}
                        className="text-green-600 shrink-0"
                      />

                      {service}

                    </div>

                  ))}

                </div>

              </div>

            ))}

          </div>

          {/* Comparison Chart */}

          <div className="bg-white border border-slate-200 rounded-xl p-6">

            <h2 className="text-xl font-bold">
              Monthly Cost Comparison
            </h2>

            <p className="text-sm text-slate-500 mt-2 mb-6">
              Estimated monthly infrastructure costs in USD.
            </p>

            <ResponsiveContainer width="100%" height={320}>

              <BarChart data={chartData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="name" />

                <YAxis
                  tickFormatter={(value) => `$${value}`}
                />

                <Tooltip
                  formatter={(value) => [
                    `$${Number(value).toFixed(2)}`,
                    "Monthly Cost"
                  ]}
                />

                <Bar
                  dataKey="cost"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={100}
                >

                  {chartData.map((entry) => (

                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />

                  ))}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

          {/* Recommendation */}

          {cheapest && (

            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6">

              <div className="flex items-center gap-3">

                <Trophy className="text-primary" size={28} />

                <h2 className="text-xl font-bold">
                  Cost Recommendation
                </h2>

              </div>

              <p className="text-slate-600 mt-4">

                Based on your selected workload,{" "}

                <strong>{cheapest.name}</strong>{" "}

                has the lowest illustrative monthly cost of{" "}

                <strong>${cheapest.cost.toFixed(2)}</strong>.

              </p>

              <p className="text-slate-600 mt-3">

                Compared with the most expensive provider in this
                estimate, you could save{" "}

                <strong className="text-green-600">
                  ${monthlySavings.toFixed(2)} per month
                </strong>

                {" "}or{" "}

                <strong className="text-green-600">
                  ${yearlySavings.toFixed(2)} per year.
                </strong>

              </p>

              <p className="text-sm text-slate-500 mt-3">

                Actual provider suitability also depends on
                performance, availability, security and application
                requirements.

              </p>

              <Link
                to="/calculator"
                className="inline-flex items-center gap-2 bg-primary text-white px-5 py-3 rounded-lg mt-5 font-semibold hover:bg-indigo-700 transition"
              >

                Detailed Cost Calculator

                <ArrowRight size={18} />

              </Link>

            </div>

          )}

        </>

      )}

      {/* Detailed Service Comparison */}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <h2 className="text-xl font-bold p-6">
          Detailed Service Comparison
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-100">

              <tr>

                <th className="p-4">Feature</th>
                <th className="p-4">AWS</th>
                <th className="p-4">Azure</th>
                <th className="p-4">Google Cloud</th>

              </tr>

            </thead>

            <tbody>

              {[
                ["Compute", "compute"],
                ["Platform Service", "platform"],
                ["Object Storage", "objectStorage"],
                ["Database", "database"],
                ["Best For", "bestFor"]
              ].map(([label, key]) => (

                <tr
                  key={key}
                  className="border-t border-slate-200"
                >

                  <td className="p-4 font-semibold">
                    {label}
                  </td>

                  {providers.map((provider) => (

                    <td
                      key={provider.short}
                      className="p-4"
                    >

                      {provider[key]}

                    </td>

                  ))}

                </tr>

              ))}

              <tr className="border-t border-slate-200">

                <td className="p-4 font-semibold">
                  Monthly Cost
                </td>

                {results.map((provider) => (

                  <td
                    key={provider.short}
                    className={`p-4 font-bold ${
                      provider.short === cheapest?.short
                        ? "text-green-600"
                        : ""
                    }`}
                  >

                    {loading
                      ? "Calculating..."
                      : provider.cost !== null
                        ? `$${provider.cost.toFixed(2)}`
                        : "—"}

                  </td>

                ))}

              </tr>

              <tr className="border-t border-slate-200">

                <td className="p-4 font-semibold">
                  Yearly Cost
                </td>

                {results.map((provider) => (

                  <td
                    key={provider.short}
                    className={`p-4 font-bold ${
                      provider.short === cheapest?.short
                        ? "text-green-600"
                        : ""
                    }`}
                  >

                    {loading
                      ? "Calculating..."
                      : provider.yearlyCost !== null
                        ? `$${provider.yearlyCost.toFixed(2)}`
                        : "—"}

                  </td>

                ))}

              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );
}