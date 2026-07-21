"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiCalendar,
  FiPlus,
  FiUsers,
} from "react-icons/fi";

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <aside className="w-64 h-screen bg-slate-950 border-r border-slate-800 p-5 flex flex-col">
      {/* Title */}
      <h2 className="text-2xl font-bold text-purple-500 mb-8 px-2">
        Artist Admin
      </h2>

      {/* Navigation Links */}
      <nav className="space-y-6 flex-1">
        {/* Core Control */}
        <div className="space-y-1">
          <Link
            href="/admin"
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors text-sm font-medium ${
              isActive("/admin")
                ? "bg-purple-600 text-white"
                : "text-gray-300 hover:bg-slate-900"
            }`}
          >
            <FiHome className="text-lg" />
            Dashboard
          </Link>
        </div>

        {/* EVENTS SECTION */}
        <div>
          <p className="text-gray-500 text-xs font-bold px-3 mb-2 uppercase tracking-wider">
            Events
          </p>
          <div className="space-y-1">
            {/* All Events */}
            <Link
              href="/admin/events"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors text-sm font-medium ${
                isActive("/admin/events")
                  ? "bg-purple-600 text-white"
                  : "text-gray-300 hover:bg-slate-900"
              }`}
            >
              <FiCalendar className="text-lg" />
              All Events
            </Link>

            {/* Create Event */}
            <Link
              href="/admin/events/create"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors text-sm font-medium ${
                isActive("/admin/events/create")
                  ? "bg-purple-600 text-white"
                  : "text-gray-300 hover:bg-slate-900"
              }`}
            >
              <FiPlus className="text-lg" />
              Create Event
            </Link>
          </div>
        </div>

        {/* BOOKINGS SECTION */}
        <div>
          <p className="text-gray-500 text-xs font-bold px-3 mb-2 uppercase tracking-wider">
            Bookings
          </p>
          <div className="space-y-1">
            <Link
              href="/admin/bookings"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors text-sm font-medium ${
                isActive("/admin/bookings")
                  ? "bg-purple-600 text-white"
                  : "text-gray-300 hover:bg-slate-900"
              }`}
            >
              <FiUsers className="text-lg" />
              Bookings
            </Link>
          </div>
        </div>
      </nav>
    </aside>
  );
}