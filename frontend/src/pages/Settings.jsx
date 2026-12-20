import { useState, useEffect } from "react";

import {
  User,
  Settings as SettingsIcon,
  Bell,
  Shield,
  Save,
  CheckCircle,
  Cloud,
  Lock,
  Eye,
  EyeOff,
  RefreshCw
} from "lucide-react";

import { supabase } from "../services/supabase";

export default function Settings() {

  const [settings, setSettings] = useState({
    name: "",
    email: "",
    organization: "",
    provider: "AWS",
    region: "India",
    notifications: true,
    recommendations: true
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Load account information and preferences.

  async function loadSettings() {

    setLoading(true);
    setLoadError("");
    setError("");
    setSaved(false);

    try {

      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const [profileResponse, settingsResponse] =
        await Promise.all([

          supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle(),

          supabase
            .from("user_settings")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle()

        ]);

      if (profileResponse.error) {
        throw profileResponse.error;
      }

      if (settingsResponse.error) {
        throw settingsResponse.error;
      }

      const profile = profileResponse.data;
      const preferences = settingsResponse.data;

      setSettings({
        name:
          profile?.full_name ||
          user.user_metadata?.full_name ||
          "",

        email: user.email || "",

        organization: profile?.organization || "",

        provider: preferences?.provider || "AWS",

        region: preferences?.region || "India",

        notifications: preferences?.notifications ?? true,

        recommendations: preferences?.recommendations ?? true
      });

    } catch (err) {

      setLoadError(
        err.message || "Unable to load your settings."
      );

      console.error(err);

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function updateSetting(key, value) {

    setSettings((previous) => ({
      ...previous,
      [key]: value
    }));

    setSaved(false);
    setError("");
  }

  // Save profile and preferences permanently.

  async function saveSettings(e) {

    e.preventDefault();

    setSaving(true);
    setSaved(false);
    setError("");

    try {

      if (!settings.name.trim()) {
        throw new Error("Full name cannot be empty.");
      }

      const {
        data: { user },
        error: authError
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please sign in again.");
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          full_name: settings.name.trim(),
          organization: settings.organization.trim()
        });

      if (profileError) throw profileError;

      const { error: preferencesError } = await supabase
        .from("user_settings")
        .upsert({
          user_id: user.id,
          provider: settings.provider,
          region: settings.region,
          notifications: settings.notifications,
          recommendations: settings.recommendations,
          updated_at: new Date().toISOString()
        });

      if (preferencesError) throw preferencesError;

      const { error: metadataError } =
        await supabase.auth.updateUser({
          data: {
            full_name: settings.name.trim()
          }
        });

      if (metadataError) throw metadataError;

      setSaved(true);

    } catch (err) {

      setError(
        `${err.message || "Unable to save settings."} Some changes may already have been saved.`
      );

      console.error(err);

    } finally {

      setSaving(false);

    }
  }

  // Update account password.

  async function changePassword(e) {

    e.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    if (password.length < 8) {

      setPasswordError(
        "Password must contain at least 8 characters."
      );

      return;
    }

    if (password !== confirmPassword) {

      setPasswordError("Passwords do not match.");

      return;
    }

    setPasswordLoading(true);

    try {

      const { error } = await supabase.auth.updateUser({
        password: password
      });

      if (error) throw error;

      setPassword("");
      setConfirmPassword("");

      setPasswordSuccess(
        "Your password has been updated successfully."
      );

    } catch (err) {

      setPasswordError(
        err.message || "Unable to update your password."
      );

    } finally {

      setPasswordLoading(false);

    }
  }

  const inputStyle =
    "w-full border border-slate-300 rounded-lg px-4 py-3 mt-2 outline-none focus:border-indigo-500 bg-white";

  const initials = settings.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .substring(0, 2)
    .toUpperCase() || "CW";

  // Loading screen.

  if (loading) {

    return (

      <div className="min-h-[70vh] flex flex-col items-center justify-center">

        <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />

        <h2 className="text-xl font-bold mt-6">
          Loading your settings
        </h2>

        <p className="text-slate-500 mt-2">
          Fetching your account preferences...
        </p>

      </div>

    );
  }

  // Loading error.

  if (loadError) {

    return (

      <div className="bg-white border border-red-200 rounded-xl p-10 text-center">

        <Shield size={55} className="text-red-300 mx-auto" />

        <h2 className="text-xl font-bold mt-5">
          Unable to load settings
        </h2>

        <p className="text-red-600 mt-3">
          {loadError}
        </p>

        <button
          onClick={loadSettings}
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

      <div>

        <h1 className="text-3xl font-bold">
          Settings
        </h1>

        <p className="text-slate-500 mt-2">
          Manage your profile and CloudWise preferences.
        </p>

      </div>

      {/* Profile and Preferences Form */}

      <form onSubmit={saveSettings} className="space-y-8">

        <fieldset disabled={saving} className="space-y-8">

          {/* Profile Information */}

          <div className="bg-white border border-slate-200 rounded-xl p-8">

            <div className="flex items-center gap-3 mb-6">

              <User className="text-primary" size={25} />

              <h2 className="text-xl font-bold">
                Profile Information
              </h2>

            </div>

            <div className="flex items-center gap-5 mb-8">

              <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-primary text-3xl font-bold">

                {initials}

              </div>

              <div>

                <h3 className="font-bold text-lg">
                  {settings.name || "CloudWise User"}
                </h3>

                <p className="text-slate-500 text-sm">
                  Free Plan
                </p>

                <span className="inline-flex items-center gap-1 text-green-600 text-xs mt-2">

                  <CheckCircle size={14} />
                  Signed-in Account

                </span>

              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <label className="font-semibold text-sm">
                  Full Name
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Enter your name"
                  value={settings.name}
                  onChange={(e) =>
                    updateSetting("name", e.target.value)
                  }
                  className={inputStyle}
                />

              </div>

              <div>

                <label className="font-semibold text-sm">
                  Email Address
                </label>

                <input
                  type="email"
                  value={settings.email}
                  readOnly
                  className={`${inputStyle} bg-slate-50 text-slate-500 cursor-not-allowed`}
                />

                <p className="text-xs text-slate-400 mt-2">
                  Your registered account email.
                </p>

              </div>

              <div>

                <label className="font-semibold text-sm">
                  Organization
                </label>

                <input
                  type="text"
                  maxLength={150}
                  placeholder="College or company name"
                  value={settings.organization}
                  onChange={(e) =>
                    updateSetting("organization", e.target.value)
                  }
                  className={inputStyle}
                />

              </div>

            </div>

          </div>

          {/* Cloud Preferences */}

          <div className="bg-white border border-slate-200 rounded-xl p-8">

            <div className="flex items-center gap-3 mb-6">

              <Cloud className="text-primary" size={25} />

              <h2 className="text-xl font-bold">
                Cloud Preferences
              </h2>

            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <label className="font-semibold text-sm">
                  Preferred Cloud Provider
                </label>

                <select
                  value={settings.provider}
                  onChange={(e) =>
                    updateSetting("provider", e.target.value)
                  }
                  className={inputStyle}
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

              <div>

                <label className="font-semibold text-sm">
                  Preferred Region
                </label>

                <select
                  value={settings.region}
                  onChange={(e) =>
                    updateSetting("region", e.target.value)
                  }
                  className={inputStyle}
                >

                  <option>India</option>
                  <option>US East</option>
                  <option>Europe</option>
                  <option>Asia Pacific</option>

                </select>

              </div>

            </div>

            <div className="bg-indigo-50 text-indigo-700 rounded-lg p-4 text-sm mt-6">

              Your cloud preferences are stored securely
              in your CloudWise account.

            </div>

          </div>

          {/* Notification Preferences */}

          <div className="bg-white border border-slate-200 rounded-xl p-8">

            <div className="flex items-center gap-3 mb-6">

              <Bell className="text-primary" size={25} />

              <h2 className="text-xl font-bold">
                Notification Preferences
              </h2>

            </div>

            {[

              {
                key: "notifications",
                title: "Email Notifications",
                description:
                  "Preference for receiving account updates."
              },

              {
                key: "recommendations",
                title: "Cloud Recommendations",
                description:
                  "Preference for cloud optimization suggestions."
              }

            ].map((item) => (

              <div
                key={item.key}
                className="flex justify-between items-center gap-4 py-5 border-b border-slate-100"
              >

                <div>

                  <h3 className="font-semibold">
                    {item.title}
                  </h3>

                  <p className="text-slate-500 text-sm mt-1">
                    {item.description}
                  </p>

                </div>

                <button
                  type="button"
                  role="switch"
                  aria-label={item.title}
                  aria-checked={settings[item.key]}
                  onClick={() =>
                    updateSetting(
                      item.key,
                      !settings[item.key]
                    )
                  }
                  className={`relative w-12 h-6 shrink-0 rounded-full transition-colors ${
                    settings[item.key]
                      ? "bg-indigo-600"
                      : "bg-slate-300"
                  }`}
                >

                  <span
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      settings[item.key]
                        ? "translate-x-6"
                        : ""
                    }`}
                  />

                </button>

              </div>

            ))}

            <p className="text-xs text-slate-500 mt-4">

              Preferences are saved to your account.
              Automated notification delivery is not currently enabled.

            </p>

          </div>

        </fieldset>

        {/* Save Error */}

        {error && (

          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm"
          >

            {error}

          </div>

        )}

        {/* Save Confirmation */}

        {saved && (

          <div
            role="status"
            className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 flex items-center gap-3"
          >

            <CheckCircle size={20} />

            Your profile and preferences have been saved successfully.

          </div>

        )}

        <div className="flex justify-end">

          <button
            type="submit"
            disabled={saving}
            className="bg-primary text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50"
          >

            <Save size={20} />

            {saving ? "Saving Changes..." : "Save Changes"}

          </button>

        </div>

      </form>

      {/* Account Security */}

      <div className="bg-white border border-slate-200 rounded-xl p-8">

        <div className="flex items-center gap-3 mb-6">

          <Shield className="text-primary" size={25} />

          <h2 className="text-xl font-bold">
            Account & Security
          </h2>

        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-700 flex items-center gap-3 mb-6">

          <Shield size={20} />

          Your account is protected by Supabase Authentication.

        </div>

        <h3 className="font-bold mb-2">
          Change Password
        </h3>

        <p className="text-sm text-slate-500 mb-5">
          Update your account password to keep your account secure.
        </p>

        <form onSubmit={changePassword}>

          <div className="grid md:grid-cols-2 gap-6">

            <div>

              <label className="font-semibold text-sm">
                New Password
              </label>

              <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 mt-2">

                <Lock size={18} className="text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  className="w-full py-3 outline-none"
                />

                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >

                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}

                </button>

              </div>

            </div>

            <div>

              <label className="font-semibold text-sm">
                Confirm New Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Confirm new password"
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                className={inputStyle}
              />

            </div>

          </div>

          <p className="text-xs text-slate-400 mt-3">
            Password must contain at least 8 characters.
          </p>

          {passwordError && (

            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm mt-5"
            >

              {passwordError}

            </div>

          )}

          {passwordSuccess && (

            <div
              role="status"
              className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 text-sm mt-5"
            >

              {passwordSuccess}

            </div>

          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="bg-primary text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 mt-6 hover:bg-indigo-700 disabled:opacity-50"
          >

            <Lock size={18} />

            {passwordLoading
              ? "Updating Password..."
              : "Update Password"}

          </button>

        </form>

      </div>

      {/* Application Information */}

      <div className="bg-white border border-slate-200 rounded-xl p-8">

        <div className="flex items-center gap-3 mb-6">

          <SettingsIcon className="text-primary" />

          <h2 className="text-xl font-bold">
            Application Information
          </h2>

        </div>

        {[

          ["Application", "CloudWise"],
          ["Version", "1.0.0"],
          ["Plan", "Free"],
          ["Frontend", "React + Tailwind CSS"],
          ["Backend", "Python FastAPI"],
          ["Database", "Supabase PostgreSQL"],
          ["Authentication", "Supabase Auth"],
          ["Data Security", "Row Level Security"],
          ["Pricing Model", "Illustrative Estimates"],
          ["Recommendation Engine", "Weighted Rule-Based"]

        ].map(([label, value]) => (

          <div
            key={label}
            className="flex justify-between gap-4 py-4 border-b border-slate-100 text-sm"
          >

            <span className="text-slate-500">
              {label}
            </span>

            <span className="font-semibold text-right">
              {value}
            </span>

          </div>

        ))}

      </div>

      <p className="text-center text-xs text-slate-400 pb-4">

        CloudWise v1.0.0 • Cloud Service Model and Cost Advisor

      </p>

    </div>

  );
}