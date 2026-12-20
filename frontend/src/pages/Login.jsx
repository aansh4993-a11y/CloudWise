import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cloud, Eye, EyeOff, Mail, Lock } from "lucide-react";
import { supabase } from "../services/supabase";

export default function Login() {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (error) {
        throw error;
      }

      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-10">

        <Link
          to="/"
          className="flex justify-center items-center gap-2 text-primary text-3xl font-bold"
        >
          <Cloud size={36} />
          CloudWise
        </Link>

        <h1 className="text-3xl font-bold text-center mt-8">
          Welcome back
        </h1>

        <p className="text-slate-500 text-center mt-2 mb-8">
          Sign in to your CloudWise account
        </p>

        <form onSubmit={handleLogin}>

          <label className="block text-sm font-semibold mb-2">
            Email address
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-5">

            <Mail size={18} className="text-slate-400" />

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full py-3 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

          </div>

          <label className="block text-sm font-semibold mb-2">
            Password
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-6">

            <Lock size={18} className="text-slate-400" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="w-full py-3 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>

          </div>

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-4"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-lg py-3 font-semibold hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <div className="flex items-center gap-4 my-6">
          <hr className="flex-1 border-slate-200" />
          <span className="text-slate-400 text-sm">OR</span>
          <hr className="flex-1 border-slate-200" />
        </div>

        <button
          onClick={() => alert("Evaluator account will be configured later.")}
          className="w-full border border-primary text-primary rounded-lg py-3 font-semibold hover:bg-indigo-50"
        >
          Evaluator Demo Login
        </button>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-primary font-semibold">
            Sign up
          </Link>
        </p>

      </div>

    </div>
  );
}