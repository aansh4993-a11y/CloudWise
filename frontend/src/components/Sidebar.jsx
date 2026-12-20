import { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabase";

import {
  Cloud,
  LayoutDashboard,
  Layers,
  Calculator,
  BarChart3,
  History,
  Settings,
  LogOut
} from "lucide-react";

export default function Sidebar() {

  const navigate = useNavigate();

  const [userName, setUserName] = useState("CloudWise User");
  const [initials, setInitials] = useState("CW");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    async function loadUser() {

      const { data: { user } } = await supabase.auth.getUser();

      if (user) {

        const name =
          user.user_metadata?.full_name ||
          user.email ||
          "CloudWise User";

        setUserName(name);

        setInitials(
          name
            .split(" ")
            .filter(Boolean)
            .map((word) => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase()
        );
      }
    }

    loadUser();

  }, []);

  async function handleLogout() {

    setLoading(true);
    setError("");

    try {

      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      navigate("/login", { replace: true });

    } catch (err) {

      setError(err.message || "Unable to log out.");

    } finally {

      setLoading(false);

    }
  }

  const menu = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Cloud Advisor", path: "/advisor", icon: Layers },
    { name: "Cost Calculator", path: "/calculator", icon: Calculator },
    { name: "Provider Comparison", path: "/comparison", icon: BarChart3 },
    { name: "History", path: "/history", icon: History },
    { name: "Settings", path: "/settings", icon: Settings }
  ];

  return (
    <aside className="w-64 h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col shrink-0">

      <Link
        to="/"
        className="flex items-center gap-3 px-6 py-7 text-primary text-2xl font-bold"
      >
        <Cloud size={32} />
        CloudWise
      </Link>

      <div className="px-6 mt-5 mb-4 text-xs font-semibold text-slate-400 tracking-widest">
        WORKSPACE
      </div>

      <nav className="flex-1 px-3 space-y-2">

        {menu.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-primary"
                  : "text-slate-600 hover:bg-slate-100"
              }`
            }
          >
            <Icon size={20} />
            {name}
          </NavLink>
        ))}

      </nav>

      <div className="p-4 border-t border-slate-200">

        <div className="flex items-center gap-3 mb-5">

          <div className="w-10 h-10 shrink-0 rounded-full bg-indigo-100 text-primary flex items-center justify-center font-bold">
            {initials}
          </div>

          <div className="min-w-0">

            <p className="text-sm font-semibold truncate">
              {userName}
            </p>

            <p className="text-xs text-slate-400">
              Free Plan
            </p>

          </div>

        </div>

        {error && (
          <p role="alert" className="text-xs text-red-600 mb-3">
            {error}
          </p>
        )}

        <button
          onClick={handleLogout}
          disabled={loading}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-red-500 hover:bg-red-50 disabled:opacity-50"
        >
          <LogOut size={19} />

          {loading ? "Logging out..." : "Logout"}

        </button>

      </div>

    </aside>
  );
}