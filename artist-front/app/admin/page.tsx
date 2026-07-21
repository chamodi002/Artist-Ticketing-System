"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; 
import Link from "next/link";
import api from "@/lib/api";
import {
  FiCalendar,
  FiCheckCircle,
  FiUsers,
  FiXCircle,
  FiArrowRight,
  FiTrendingUp
} from "react-icons/fi";

export default function AdminDashboard() {
  const router = useRouter(); 

  const [events, setEvents] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorContext, setErrorContext] = useState("");

  // Route Guard Check & Initial Fetch Logic
  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorContext("");

      const [eventRes, bookingRes] = await Promise.all([
        api.get("/events"),
        api.get("/admin/bookings").catch((err) => {
          if (err.response?.status === 401) throw err;
          return { data: [] };
        })
      ]);

      setEvents(eventRes.data || []);
      setBookings(bookingRes.data || []);
      console.log("Your Booking Data Sample:", bookingRes.data?.[0]);

    } catch (error: any) {
      console.error("Dashboard metric resolution failure:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      setErrorContext("Failed to establish real-time dashboard connection parameters.");
    } finally {
      setLoading(false);
    }
  };

  // 1. Metric Calculations
  const totalEvents = events.length;

  const upcomingEvents = events.filter((e) => {
    if (!e.date) return false;
    const eventDate = new Date(e.date);
    const today = new Date();
    eventDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return eventDate >= today && e.status !== "Cancelled";
  }).length;

  const cancelledEvents = events.filter((e) => e.status === "Cancelled").length;
  const totalBookings = bookings.length;

  const structuralRevenue = bookings.reduce((acc, current) => {
    const rawPrice = 
      current.total_price ?? 
      current.totalPrice ?? 
      current.price ?? 
      current.amount ?? 
      current.event?.price ?? 
      current.event?.total_price ?? 
      current.ticket?.price ?? 
      0;

    const quantity = 
      current.quantity ?? 
      current.ticketsCount ?? 
      current.tickets_count ?? 
      current.seats ?? 
      1;

    const parsedPrice = Number(rawPrice);
    const parsedQuantity = Number(quantity);

    if (!isNaN(parsedPrice)) {
      if (current.price || current.event?.price || current.ticket?.price) {
        return acc + (parsedPrice * parsedQuantity);
      }
      return acc + parsedPrice;
    }
    
    return acc;
  }, 0);

  const formatTableDate = (rawDate: string) => {
    if (!rawDate) return "N/A";
    try {
      const parsed = new Date(rawDate);
      if (isNaN(parsed.getTime())) return rawDate.split("T")[0];
      return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return rawDate;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-purple-400 text-xl font-medium tracking-wide animate-pulse">
        Assembling system analytic components...
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 max-w-7xl mx-auto">
      {/* Header Banner Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-2 border-b border-slate-700/60">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            System Analytics Hub
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Real-time operations management monitoring stream.
          </p>
        </div>
        <button 
          onClick={fetchData}
          className="text-xs bg-slate-800 border border-slate-700 hover:border-purple-500 text-gray-300 px-4 py-2 rounded-lg transition-colors font-medium self-start sm:self-center"
        >
          Refresh Live Stream Data
        </button>
      </div>

      {errorContext && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-xl text-sm">
          {errorContext}
        </div>
      )}

      {/* Analytical Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
        <Card title="Total Events Registered" value={totalEvents} icon={<FiCalendar />} color="text-purple-400" />
        <Card title="Upcoming Active Schedules" value={upcomingEvents} icon={<FiCheckCircle />} color="text-emerald-400" />
        <Card title="Completed Ticket Orders" value={totalBookings} icon={<FiUsers />} color="text-blue-400" />
        <Card title="Estimated Gross Income" value={`$${structuralRevenue.toFixed(2)}`} icon={<FiTrendingUp />} color="text-amber-400" />
        <Card title="Cancelled Events" value={cancelledEvents} icon={<FiXCircle />} color="text-rose-400" />
      </div>

      {/* Main Structural Visual Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">
              Recent Event Track Records
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Displaying the latest added production items.</p>
          </div>
          <Link 
            href="/admin/events" 
            className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-bold uppercase tracking-wider transition-colors"
          >
            Manage All <FiArrowRight />
          </Link>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800/80">
          <table className="w-full text-sm text-left text-gray-300">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-gray-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Event Performance Context</th>
                <th className="py-3.5 px-4">City</th>
                <th className="py-3.5 px-4">Country</th>
                <th className="py-3.5 px-4">Scheduled Execution</th>
                <th className="py-3.5 px-4 text-right">Visibility State</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60">
              {events.length > 0 ? (
                events.slice(0, 5).map((event, index) => (
                  <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4 font-semibold text-white max-w-xs truncate">
                      {event.title}
                    </td>
                    <td className="py-4 px-4 text-gray-400">{event.city}</td>
                    <td className="py-4 px-4 text-gray-400">{event.country}</td>
                    <td className="py-4 px-4 font-mono text-xs text-purple-300/90">
                      {formatTableDate(event.date)}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-xs font-bold tracking-wide uppercase ${
                          event.status === "Available"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : event.status === "Selling Fast"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : event.status === "Sold Out"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {event.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500 italic text-xs bg-slate-900/40">
                    No records found inside your database layer.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Card({ title, value, icon, color }: any) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl hover:border-slate-700/60 transition-all group">
      <div className="flex items-start justify-between">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</h3>
        <div className={`text-2xl ${color} bg-slate-950 p-2 rounded-lg border border-slate-800 group-hover:scale-105 transition-transform shrink-0`}>
          {icon}
        </div>
      </div>
      <h2 className="text-2xl lg:text-3xl font-black mt-2 text-white tracking-tight truncate">
        {value}
      </h2>
    </div>
  );
}