import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import {
  Layers,
  DollarSign,
  Bookmark,
  Cloud,
  ArrowRight,
  Calculator,
  BarChart3,
  RefreshCw,
  History
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

import { supabase } from "../services/supabase";

const COLORS = ["#4F46E5", "#38BDF8", "#22C55E"];

const PROVIDER_COLORS = ["#FF9900", "#0078D4", "#4285F4"];

const PROJECT_NAMES = {
  web: "Web Application",
  enterprise: "Enterprise Infrastructure",
  business: "Business Productivity Software",
  analytics: "Data Analytics Platform"
};

export default function Dashboard() {

  const [name, setName] = useState("");
  const [estimates, setEstimates] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load dashboard data from Supabase.

  async function loadDashboard() {

    setLoading(true);
    setError("");

    try {

      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in to access your dashboard.");
      }

      const [
        profileResponse,
        estimateResponse,
        advisorResponse
      ] = await Promise.all([

        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle(),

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

      if (estimateResponse.error) {
        throw estimateResponse.error;
      }

      if (advisorResponse.error) {
        throw advisorResponse.error;
      }

      setName(
        profileResponse.data?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "CloudWise User"
      );

      setEstimates(estimateResponse.data || []);

      setRecommendations(advisorResponse.data || []);

    } catch (err) {

      setError(
        err.message || "Unable to load dashboard data."
      );

      console.error(err);

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  // Calculate actual dashboard statistics.

  const totalAssessments = recommendations.length;

  const savedEstimates = estimates.length;

  const totalCost = estimates.reduce(
    (sum, item) => sum + Number(item.monthly_cost || 0),
    0
  );

  const averageCost = savedEstimates
    ? totalCost / savedEstimates
    : 0;

  // Service model distribution.

  const serviceData = ["IaaS", "PaaS", "SaaS"].map(
    (model, index) => ({
      name: model,
      value: recommendations.filter(
        (item) => item.recommended_model === model
      ).length,
      color: COLORS[index]
    })
  );

  const highestCount = Math.max(
    ...serviceData.map((item) => item.value)
  );

  const mostRecommended = highestCount > 0
    ? serviceData
        .filter((item) => item.value === highestCount)
        .map((item) => item.name)
        .join(" / ")
    : "—";

  // Cloud provider distribution.

  const providerData = ["AWS", "Azure", "GCP"].map(
    (provider, index) => ({
      name: provider,
      value: estimates.filter(
        (item) => item.provider === provider
      ).length,
      color: PROVIDER_COLORS[index]
    })
  );

  // Group saved estimates by month.

  const monthlyGroups = {};

  estimates.forEach((item) => {

    const date = new Date(item.created_at);

    const key =
      `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

    if (!monthlyGroups[key]) {

      monthlyGroups[key] = {
        total: 0,
        count: 0
      };

    }

    monthlyGroups[key].total += Number(
      item.monthly_cost || 0
    );

    monthlyGroups[key].count += 1;

  });

  const costData = Object.keys(monthlyGroups)
    .sort()
    .slice(-6)
    .map((key) => {

      const [year, month] = key.split("-");

      const label = new Date(
        Number(year),
        Number(month) - 1,
        1
      ).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit"
      });

      return {
        month: label,
        cost: Number(
          (
            monthlyGroups[key].total /
            monthlyGroups[key].count
          ).toFixed(2)
        )
      };

    });

  // Combine recent activity from both tables.

  const activities = [

    ...estimates.map((item) => ({

      id: `estimate-${item.id}`,
      type: "Cost Estimate",
      title: `${item.provider} Infrastructure`,
      provider: item.provider,
      model: "—",
      value: `$${Number(item.monthly_cost).toFixed(2)}`,
      date: item.created_at

    })),

    ...recommendations.map((item) => ({

      id: `advisor-${item.id}`,
      type: "Cloud Recommendation",
      title: PROJECT_NAMES[item.project] || item.project,
      provider: "—",
      model: item.recommended_model,
      value: `${item.suitability_score}%`,
      date: item.created_at

    }))

  ]
    .sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )
    .slice(0, 5);

  // KPI cards.

  const stats = [
    {
      title: "Total Assessments",
      value: totalAssessments,
      icon: Layers,
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      title: "Average Monthly Estimate",
      value: `$${averageCost.toFixed(2)}`,
      icon: DollarSign,
      color: "bg-green-100 text-green-600"
    },
    {
      title: "Saved Estimates",
      value: savedEstimates,
      icon: Bookmark,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Most Recommended Model",
      value: mostRecommended,
      icon: Cloud,
      color: "bg-purple-100 text-purple-600"
    }
  ];

  const quickActions = [
    {
      title: "Cloud Advisor",
      description: "Find the most suitable cloud service model.",
      path: "/advisor",
      icon: Layers
    },
    {
      title: "Cost Calculator",
      description: "Estimate your cloud infrastructure expenses.",
      path: "/calculator",
      icon: Calculator
    },
    {
      title: "Compare Providers",
      description: "Compare AWS, Azure and Google Cloud.",
      path: "/comparison",
      icon: BarChart3
    }
  ];

  // Loading state.

  if (loading) {

    return (

      <div className="min-h-[70vh] flex flex-col items-center justify-center">

        <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>

        <h2 className="text-xl font-bold mt-6">
          Loading your dashboard
        </h2>

        <p className="text-slate-500 mt-2">
          Fetching your CloudWise data...
        </p>

      </div>

    );

  }

  // Error state.

  if (error) {

    return (

      <div className="bg-white border border-red-200 rounded-xl p-10 text-center">

        <Cloud size={60} className="text-red-300 mx-auto" />

        <h2 className="text-xl font-bold mt-5">
          Unable to load dashboard
        </h2>

        <p className="text-red-600 mt-3">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg mt-6"
        >

          <RefreshCw size={18} />

          Try Again

        </button>

      </div>

    );

  }

  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold">

            Welcome back, {name.split(" ")[0]}!

          </h1>

          <p className="text-slate-500 mt-2">
            Here's an overview of your cloud assessments and estimates.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={loadDashboard}
            className="border border-slate-300 bg-white px-4 py-3 rounded-lg flex items-center gap-2 text-slate-600 hover:bg-slate-50"
          >

            <RefreshCw size={18} />

            Refresh

          </button>

          <Link
            to="/advisor"
            className="bg-primary text-white px-5 py-3 rounded-lg flex items-center gap-2 font-semibold"
          >

            New Assessment

            <ArrowRight size={18} />

          </Link>

        </div>

      </div>

      {/* Database Status */}

      <div className="flex items-center gap-2 text-sm text-green-700">

        <span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span>

        Dashboard connected to your CloudWise account

      </div>

      {/* KPI Cards */}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {stats.map(({ title, value, icon: Icon, color }) => (

          <div
            key={title}
            className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm"
          >

            <div className="flex items-center justify-between gap-3">

              <span className="text-sm text-slate-500">
                {title}
              </span>

              <div className={`p-3 rounded-lg ${color}`}>

                <Icon size={22} />

              </div>

            </div>

            <h2 className="text-3xl font-bold mt-5">

              {value}

            </h2>

          </div>

        ))}

      </div>

      {/* Cost Trend and Service Distribution */}

      <div className="grid xl:grid-cols-3 gap-6">

        {/* Cost Trend */}

        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6 min-w-0">

          <h2 className="text-lg font-bold">
            Monthly Cost Overview
          </h2>

          <p className="text-sm text-slate-500 mt-1 mb-6">
            Average saved monthly estimate by creation month
          </p>

          {costData.length > 0 ? (

            <ResponsiveContainer width="100%" height={300}>

              <AreaChart data={costData}>

                <defs>

                  <linearGradient
                    id="costGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >

                    <stop
                      offset="5%"
                      stopColor="#4F46E5"
                      stopOpacity={0.3}
                    />

                    <stop
                      offset="95%"
                      stopColor="#4F46E5"
                      stopOpacity={0}
                    />

                  </linearGradient>

                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="month" />

                <YAxis
                  tickFormatter={(value) => `$${value}`}
                />

                <Tooltip
                  formatter={(value) => [
                    `$${Number(value).toFixed(2)}`,
                    "Average Estimate"
                  ]}
                />

                <Area
                  type="monotone"
                  dataKey="cost"
                  stroke="#4F46E5"
                  strokeWidth={3}
                  fill="url(#costGradient)"
                  dot={{ r: 5 }}
                />

              </AreaChart>

            </ResponsiveContainer>

          ) : (

            <div className="h-[300px] flex flex-col items-center justify-center text-center">

              <BarChart3
                size={60}
                className="text-slate-300"
              />

              <p className="text-slate-500 mt-4">
                No saved estimates yet.
              </p>

              <Link
                to="/calculator"
                className="text-primary font-semibold mt-3"
              >

                Create your first estimate

              </Link>

            </div>

          )}

          <p className="text-xs text-slate-400 mt-4">
            Saved estimates are illustrative scenarios,
            not actual cloud spending.
          </p>

        </div>

        {/* Service Model Distribution */}

        <div className="bg-white border border-slate-200 rounded-xl p-6 min-w-0">

          <h2 className="text-lg font-bold">
            Service Model Distribution
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Your saved cloud recommendations
          </p>

          {recommendations.length > 0 ? (

            <>

              <ResponsiveContainer width="100%" height={250}>

                <PieChart>

                  <Pie
                    data={serviceData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >

                    {serviceData.map((entry) => (

                      <Cell
                        key={entry.name}
                        fill={entry.color}
                      />

                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>

              <div className="flex flex-wrap justify-center gap-4">

                {serviceData.map((item) => (

                  <div
                    key={item.name}
                    className="flex items-center gap-2 text-sm"
                  >

                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />

                    {item.name} ({item.value})

                  </div>

                ))}

              </div>

            </>

          ) : (

            <div className="h-[250px] flex flex-col items-center justify-center text-center">

              <Layers size={55} className="text-slate-300" />

              <p className="text-slate-500 mt-4">
                No recommendations yet.
              </p>

              <Link
                to="/advisor"
                className="text-primary font-semibold mt-3"
              >

                Start an assessment

              </Link>

            </div>

          )}

        </div>

      </div>

      {/* Provider Distribution */}

      <div className="bg-white border border-slate-200 rounded-xl p-6">

        <h2 className="text-lg font-bold">
          Cloud Provider Distribution
        </h2>

        <p className="text-sm text-slate-500 mt-1 mb-6">
          Distribution of your saved cost estimates by provider
        </p>

        <div className="grid md:grid-cols-3 gap-5">

          {providerData.map((provider) => {

            const percentage = savedEstimates
              ? Math.round(
                  provider.value / savedEstimates * 100
                )
              : 0;

            return (

              <div
                key={provider.name}
                className="bg-slate-50 rounded-xl p-5"
              >

                <div className="flex justify-between items-center">

                  <span className="font-bold">
                    {provider.name}
                  </span>

                  <span
                    className="font-bold"
                    style={{ color: provider.color }}
                  >

                    {percentage}%

                  </span>

                </div>

                <div className="h-3 bg-slate-200 rounded-full mt-4 overflow-hidden">

                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: provider.color
                    }}
                  />

                </div>

                <p className="text-sm text-slate-500 mt-3">

                  {provider.value} saved estimates

                </p>

              </div>

            );

          })}

        </div>

      </div>

      {/* Quick Actions */}

      <div className="grid md:grid-cols-3 gap-5">

        {quickActions.map(
          ({ title, description, path, icon: Icon }) => (

            <Link
              key={path}
              to={path}
              className="bg-white border border-slate-200 rounded-xl p-6 hover:border-primary transition"
            >

              <Icon
                className="text-primary mb-4"
                size={30}
              />

              <h3 className="font-bold">

                {title}

              </h3>

              <p className="text-sm text-slate-500 mt-2">

                {description}

              </p>

              <div className="flex items-center gap-2 text-primary text-sm font-semibold mt-5">

                Open Tool

                <ArrowRight size={16} />

              </div>

            </Link>

          )
        )}

      </div>

      {/* Recent Activity */}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

        <div className="p-6 flex justify-between items-center">

          <div>

            <h2 className="text-lg font-bold">
              Recent Activity
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Your latest saved assessments and estimates
            </p>

          </div>

          <Link
            to="/history"
            className="text-primary text-sm font-semibold"
          >

            View All

          </Link>

        </div>

        {activities.length > 0 ? (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-slate-50 text-slate-500">

                <tr>

                  <th className="p-4">Activity</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Service Model</th>
                  <th className="p-4">Provider</th>
                  <th className="p-4">Cost / Score</th>
                  <th className="p-4">Date</th>

                </tr>

              </thead>

              <tbody>

                {activities.map((item) => (

                  <tr
                    key={item.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >

                    <td className="p-4 font-medium">

                      {item.title}

                    </td>

                    <td className="p-4">

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.type === "Cost Estimate"
                            ? "bg-green-100 text-green-700"
                            : "bg-indigo-100 text-indigo-700"
                        }`}
                      >

                        {item.type}

                      </span>

                    </td>

                    <td className="p-4">
                      {item.model}
                    </td>

                    <td className="p-4">
                      {item.provider}
                    </td>

                    <td className="p-4 font-bold">
                      {item.value}
                    </td>

                    <td className="p-4 text-slate-500">

                      {new Date(item.date).toLocaleDateString()}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="py-16 text-center">

            <History
              size={60}
              className="mx-auto text-slate-300"
            />

            <h3 className="font-bold text-lg mt-5">
              No recent activity
            </h3>

            <p className="text-slate-500 mt-2">
              Your saved cloud activities will appear here.
            </p>

            <Link
              to="/advisor"
              className="inline-block bg-primary text-white px-5 py-3 rounded-lg mt-5"
            >

              Start an Assessment

            </Link>

          </div>

        )}

      </div>

      {/* Footer */}

      <p className="text-center text-xs text-slate-400 pb-4">

        CloudWise • Cloud Service Model and Cost Advisor

      </p>

    </div>

  );
}