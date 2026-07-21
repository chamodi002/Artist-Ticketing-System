"use client";

import { FiBell, FiUser, FiLogOut } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("adminToken"); 
    localStorage.removeItem("user");

    router.replace("/admin/login");
  };

  return (
    <div className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6">

      <h1 className="text-white font-bold text-xl">
        Admin Dashboard
      </h1>

      <div className="flex items-center gap-4">

        <FiBell className="text-gray-300" size={20} />

        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-lg">
          <FiUser className="text-purple-400" />
          <span className="text-white text-sm">Admin</span>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg transition"
        >
          <FiLogOut size={16} />
          Logout
        </button>

      </div>
    </div>
  );
}