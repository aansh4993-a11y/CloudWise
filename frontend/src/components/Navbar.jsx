import { Cloud, UserCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">

      <div className="flex items-center gap-3 text-slate-500">
        <Cloud size={22} />
        <span className="text-sm font-medium">
          CloudWise Workspace
        </span>
      </div>

      <Link
        to="/settings"
        className="flex items-center gap-3 text-slate-600 hover:text-primary"
      >
        <UserCircle size={28} />
        <span className="text-sm font-semibold">
          My Account
        </span>
      </Link>

    </header>
  );
}
