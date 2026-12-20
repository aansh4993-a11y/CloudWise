import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Layout from "./components/Layout";
import AuthGuard from "./components/AuthGuard";

import Dashboard from "./pages/Dashboard";
import CloudAdvisor from "./pages/CloudAdvisor";
import CostCalculator from "./pages/CostCalculator";
import ProviderComparison from "./pages/ProviderComparison";
import History from "./pages/History";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}

        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected Routes */}

        <Route element={<AuthGuard />}>

          <Route element={<Layout />}>

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/advisor" element={<CloudAdvisor />} />

            <Route path="/calculator" element={<CostCalculator />} />

            <Route path="/comparison" element={<ProviderComparison />} />

            <Route path="/history" element={<History />} />

            <Route path="/settings" element={<Settings />} />

          </Route>

        </Route>

      </Routes>
    </BrowserRouter>
  );
}