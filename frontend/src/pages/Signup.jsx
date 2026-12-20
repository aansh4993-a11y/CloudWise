import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cloud, Eye, EyeOff, User, Mail, Lock } from "lucide-react";
import { supabase } from "../services/supabase";

export default function Signup() {

  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim()
          },
          emailRedirectTo: `${window.location.origin}/login`
        }
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        navigate("/dashboard");
      } else {
        setSuccess(
          "Registration submitted! Check your email for a verification link, then sign in."
        );
      }

    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-10">

      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-10">

        <Link
          to="/"
          className="flex justify-center items-center gap-2 text-primary text-3xl font-bold"
        >
          <Cloud size={36} />
          CloudWise
        </Link>

        <h1 className="text-3xl font-bold text-center mt-8">
          Create your account
        </h1>

        <p className="text-slate-500 text-center mt-2 mb-8">
          Start making smarter cloud decisions
        </p>

        <form onSubmit={handleSubmit}>

          <label className="block text-sm font-semibold mb-2">
            Full Name
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-5">
            <User size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Enter your full name"
              className="w-full py-3 outline-none"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <label className="block text-sm font-semibold mb-2">
            Email Address
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-5">
            <Mail size={18} className="text-slate-400" />

            <input
              type="email"
              placeholder="Enter your email"
              className="w-full py-3 outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label className="block text-sm font-semibold mb-2">
            Password
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-5">

            <Lock size={18} className="text-slate-400" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              className="w-full py-3 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <label className="block text-sm font-semibold mb-2">
            Confirm Password
          </label>

          <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mb-5">

            <Lock size={18} className="text-slate-400" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm your password"
              className="w-full py-3 outline-none"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

          </div>

          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-4">
              {error}
            </div>
          )}

          {success && (
            <div role="status" className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg p-3 mb-4">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white rounded-lg py-3 font-semibold hover:bg-indigo-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-semibold">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
}