
import { Link } from "react-router-dom";
import { Cloud, ArrowRight, Layers, Calculator, BarChart3 } from "lucide-react";
import heroImage from "../assets/hero.png";

export default function Landing() {
  const features = [
    {
      icon: Layers,
      title: "Cloud Advisor",
      description: "Discover the right cloud service model for your requirements."
    },
    {
      icon: Calculator,
      title: "Cost Calculator",
      description: "Estimate your monthly and yearly cloud infrastructure costs."
    },
    {
      icon: BarChart3,
      title: "Provider Comparison",
      description: "Compare AWS, Azure and Google Cloud in one place."
    }
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface">

      <nav className="flex items-center justify-between px-8 md:px-20 py-5 bg-white border-b border-slate-200">
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
          <Cloud size={32} />
          CloudWise
        </Link>

        <div className="hidden md:flex gap-8 text-sm font-medium">
          <a href="#features">Features</a>
          <Link to="/advisor">Cloud Advisor</Link>
          <Link to="/calculator">Pricing Calculator</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link to="/login" className="font-medium">
            Sign In
          </Link>

          <Link
            to="/signup"
            className="bg-primary text-white px-5 py-3 rounded-lg font-medium"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="max-w-7xl mx-auto px-8 py-24 grid md:grid-cols-2 gap-16 items-center">

        <div>
          <span className="bg-indigo-100 text-primary px-4 py-2 rounded-full text-sm font-semibold">
            SMART CLOUD DECISIONS
          </span>

          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mt-6">
            Find the Right Cloud.
            <span className="block text-primary">
              At the Right Cost.
            </span>
          </h1>

          <p className="text-lg text-slate-500 mt-6 leading-relaxed">
            Make smarter cloud decisions with intelligent service-model
            recommendations, transparent cost estimates and cloud provider
            comparisons.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              to="/signup"
              className="flex items-center gap-3 bg-primary text-white px-6 py-4 rounded-xl font-semibold"
            >
              Get Started <ArrowRight size={20} />
            </Link>

            <Link
              to="/login"
              className="border border-slate-300 bg-white px-6 py-4 rounded-xl font-semibold"
            >
              Explore Platform
            </Link>
          </div>
        </div>

        <div>
          <img
            src={heroImage}
            alt="Cloud infrastructure illustration"
            className="w-full rounded-2xl"
          />
        </div>

      </section>

      <section id="features" className="bg-white py-24 px-8">

        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold">
              Everything you need to choose your cloud
            </h2>

            <p className="text-slate-500 mt-4">
              Simplify your cloud journey with powerful decision-making tools.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="border border-slate-200 rounded-2xl p-8 hover:shadow-xl transition-shadow"
              >
                <div className="bg-indigo-100 text-primary w-14 h-14 rounded-xl flex items-center justify-center">
                  <Icon size={28} />
                </div>

                <h3 className="text-xl font-bold mt-6">{title}</h3>

                <p className="text-slate-500 mt-3">
                  {description}
                </p>
              </div>
            ))}
          </div>

        </div>

      </section>

      <footer className="border-t border-slate-200 px-8 py-8 text-center text-slate-500">
        © 2026 CloudWise. Smarter Cloud. Better Decisions.
      </footer>

    </div>
  );
}