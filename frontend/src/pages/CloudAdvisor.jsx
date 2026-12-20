import { useState } from "react";
import { Layers, Server, Cloud, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getRecommendation } from "../services/api";
import { supabase } from "../services/supabase";

export default function CloudAdvisor() {

  const [project, setProject] = useState("web");
  const [expertise, setExpertise] = useState("intermediate");
  const [control, setControl] = useState("medium");
  const [traffic, setTraffic] = useState("medium");
  const [budget, setBudget] = useState(100);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  async function generateRecommendation(e) {

    e.preventDefault();

    setLoading(true);
    setError("");
    setSaveMessage("");
    setResult(null);

    const payload = {
      project,
      expertise,
      control,
      traffic,
      budget: Number(budget)
    };

    const benefits = {
      IaaS: [
        "Full infrastructure control",
        "Flexible resource configuration",
        "Custom operating systems",
        "Scalable infrastructure"
      ],

      PaaS: [
        "Simplified application deployment",
        "Reduced server management",
        "Developer-friendly environment",
        "Managed infrastructure"
      ],

      SaaS: [
        "Minimal technical management",
        "Ready-to-use applications",
        "Automatic software updates",
        "Easy accessibility"
      ]
    };

    try {

      const response = await getRecommendation(payload);
      const data = response.data;

      setResult({
        model: data.recommended_model,
        suitability: data.suitability_score,
        scores: data.scores,
        name: data.details.full_form,
        description: data.details.description,
        examples: Array.isArray(data.details.examples)
          ? data.details.examples.join(", ")
          : data.details.examples,
        benefits: benefits[data.recommended_model] || []
      });

      try {

        const { error: dbError } = await supabase
          .from("advisor_history")
          .insert({
            ...payload,
            recommended_model: data.recommended_model,
            suitability_score: data.suitability_score
          });

        if (dbError) {
          throw dbError;
        }

        setSaveMessage("Recommendation saved to your history.");

      } catch (dbError) {

        setSaveMessage(
          "Recommendation generated, but history could not be saved."
        );

        console.error(dbError);
      }

    } catch (err) {

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to generate recommendation. Check your inputs and backend connection."
      );

      console.error(err);

    } finally {

      setLoading(false);

    }
  }

  const inputStyle =
    "w-full border border-slate-300 rounded-lg px-4 py-3 mt-2 bg-white outline-none focus:border-indigo-500";

  return (

    <div className="space-y-8">

      <div>

        <h1 className="text-3xl font-bold">
          Cloud Advisor
        </h1>

        <p className="text-slate-500 mt-2">
          Discover the most suitable cloud service model for your project.
        </p>

      </div>

      <div className="grid xl:grid-cols-2 gap-8">

        {/* Project Requirements Form */}

        <form
          onSubmit={generateRecommendation}
          className="bg-white border border-slate-200 rounded-xl p-8 space-y-6"
        >

          <h2 className="text-xl font-bold flex items-center gap-3">
            <Layers className="text-primary" />
            Project Requirements
          </h2>

          {/* Project Type */}

          <div>

            <label className="font-semibold text-sm">
              Project Type
            </label>

            <select
              className={inputStyle}
              value={project}
              onChange={(e) => setProject(e.target.value)}
            >

              <option value="web">
                Web Application
              </option>

              <option value="enterprise">
                Enterprise Infrastructure
              </option>

              <option value="business">
                Business Productivity Software
              </option>

              <option value="analytics">
                Data Analytics Platform
              </option>

            </select>

          </div>

          {/* Technical Expertise */}

          <div>

            <label className="font-semibold text-sm">
              Technical Expertise
            </label>

            <select
              className={inputStyle}
              value={expertise}
              onChange={(e) => setExpertise(e.target.value)}
            >

              <option value="beginner">
                Beginner
              </option>

              <option value="intermediate">
                Intermediate
              </option>

              <option value="advanced">
                Advanced
              </option>

            </select>

          </div>

          {/* Infrastructure Control */}

          <div>

            <label className="font-semibold text-sm">
              Infrastructure Control Required
            </label>

            <select
              className={inputStyle}
              value={control}
              onChange={(e) => setControl(e.target.value)}
            >

              <option value="low">
                Low — Fully Managed
              </option>

              <option value="medium">
                Medium — Partial Control
              </option>

              <option value="high">
                High — Full Control
              </option>

            </select>

          </div>

          {/* Expected Traffic */}

          <div>

            <label className="font-semibold text-sm">
              Expected Traffic
            </label>

            <select
              className={inputStyle}
              value={traffic}
              onChange={(e) => setTraffic(e.target.value)}
            >

              <option value="low">
                Low Traffic
              </option>

              <option value="medium">
                Medium Traffic
              </option>

              <option value="high">
                High Traffic
              </option>

            </select>

          </div>

          {/* Monthly Budget */}

          <div>

            <label className="font-semibold text-sm">
              Monthly Budget (USD)
            </label>

            <input
              type="number"
              min="0"
              required
              className={inputStyle}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />

          </div>

          {/* Error Message */}

          {error && (

            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm"
            >
              {error}
            </div>

          )}

          {/* Database Save Message */}

          {saveMessage && (

            <div
              role="status"
              className="bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-lg p-3 text-sm"
            >
              {saveMessage}
            </div>

          )}

          {/* Generate Button */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-lg py-4 font-semibold flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-indigo-700 transition"
          >

            {loading
              ? "Analyzing Requirements..."
              : "Generate Recommendation"}

            <ArrowRight size={20} />

          </button>

        </form>

        {/* Recommendation Results */}

        <div className="bg-white border border-slate-200 rounded-xl p-8">

          <h2 className="text-xl font-bold mb-6">
            Recommendation Results
          </h2>

          {loading ? (

            <div className="flex flex-col items-center justify-center min-h-96 text-center">

              <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-6"></div>

              <h3 className="text-xl font-bold">
                Analyzing your requirements
              </h3>

              <p className="text-slate-500 mt-3">
                Finding the most suitable cloud service model.
              </p>

            </div>

          ) : !result ? (

            <div className="flex flex-col items-center justify-center min-h-96 text-center">

              <Cloud
                size={80}
                className="text-indigo-200 mb-6"
              />

              <h3 className="text-xl font-bold">
                Your recommendation awaits
              </h3>

              <p className="text-slate-500 mt-3">
                Complete the assessment to discover your ideal
                cloud service model.
              </p>

            </div>

          ) : (

            <div className="space-y-6">

              {/* Recommended Model */}

              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-6">

                <p className="text-primary text-sm font-semibold">
                  RECOMMENDED SERVICE MODEL
                </p>

                <h2 className="text-4xl font-bold text-primary mt-3">
                  {result.model}
                </h2>

                <p className="font-semibold mt-2">
                  {result.name}
                </p>

              </div>

              {/* Suitability Score */}

              <div>

                <div className="flex justify-between mb-2">

                  <span className="font-semibold">
                    Relative Suitability Score
                  </span>

                  <span className="text-primary font-bold">
                    {result.suitability}%
                  </span>

                </div>

                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">

                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{
                      width: `${result.suitability}%`
                    }}
                  />

                </div>

                <p className="text-xs text-slate-400 mt-2">
                  Based on weighted project requirements,
                  not prediction accuracy.
                </p>

              </div>

              {/* Description */}

              <p className="text-slate-600 leading-relaxed">
                {result.description}
              </p>

              {/* Key Benefits */}

              <div>

                <h3 className="font-bold mb-3">
                  Key Benefits
                </h3>

                {result.benefits.map((benefit) => (

                  <div
                    key={benefit}
                    className="flex items-center gap-3 mb-3 text-sm"
                  >

                    <CheckCircle
                      size={18}
                      className="text-green-600 shrink-0"
                    />

                    {benefit}

                  </div>

                ))}

              </div>

              {/* Example Services */}

              <div className="bg-slate-50 rounded-lg p-4">

                <h3 className="font-bold flex items-center gap-2 mb-2">

                  <Server size={18} />

                  Example Services

                </h3>

                <p className="text-sm text-slate-600">
                  {result.examples}
                </p>

              </div>

              {/* Cost Calculator Link */}

              <Link
                to="/calculator"
                className="block text-center bg-primary text-white rounded-lg py-3 font-semibold hover:bg-indigo-700 transition"
              >

                Calculate Estimated Cost

              </Link>

            </div>

          )}

        </div>

      </div>

    </div>

  );
}