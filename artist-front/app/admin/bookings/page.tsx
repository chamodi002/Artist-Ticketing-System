"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { FiArrowLeft, FiSearch, FiRefreshCw, FiAlertCircle } from "react-icons/fi";

export default function ViewAllBookingsPage() {
  const router = useRouter();
  
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    fetchAllBookings();
  }, [router]);

  const fetchAllBookings = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const res = await api.get("/admin/bookings"); 
      
      if (Array.isArray(res.data)) {
        setBookings(res.data);
      } else if (res.data && Array.isArray(res.data.bookings)) {
        setBookings(res.data.bookings);
      } else {
        setBookings([]);
      }
    } catch (error: any) {
      console.error("Global booking query transmission failure:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      setErrorMessage("Failed to retrieve global bookings from production database storage.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter pipeline for search and payment status options
  const filteredBookings = bookings.filter((b) => {
    const currentStatus = (b.payment_status || "").toUpperCase();
    const matchesStatus = statusFilter === "ALL" || currentStatus === statusFilter;
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      (b.booking_reference || "").toLowerCase().includes(searchLower) ||
      (b.contact?.name || "").toLowerCase().includes(searchLower) ||
      (b.contact?.email || "").toLowerCase().includes(searchLower) ||
      (b.event_id || "").toLowerCase().includes(searchLower);

    return matchesStatus && matchesSearch;
  });

  // Calculate Metrics Panel Figures (Insensitive to backend string casing choices)
  const totalSales = bookings
    .filter(b => (b.payment_status || "").toUpperCase() === "PAID")
    .reduce((sum, b) => sum + (b.total_amount || 0), 0);

  // Accurately counts all tickets purchased across multi-item tier arrays
  const totalTicketsSold = bookings
    .filter(b => (b.payment_status || "").toUpperCase() === "PAID")
    .reduce((sum, b) => {
      const itemsQty = Array.isArray(b.items) 
        ? b.items.reduce((acc: number, item: any) => acc + (item.quantity || 0), 0)
        : (b.items?.[0]?.quantity || 1);
      return sum + itemsQty;
    }, 0);

  return (
    <div className="space-y-6 p-4 max-w-7xl mx-auto text-slate-100">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl font-bold text-white">Global Booking Registry</h1>
          <p className="text-gray-400 mt-1">Cross-event sales accounting ledger metrics</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAllBookings}
            disabled={loading}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh Ledger"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => router.push("/admin/events")}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-lg text-gray-200 text-sm transition-colors font-medium cursor-pointer"
          >
            <FiArrowLeft /> Back to Events
          </button>
        </div>
      </div>

      {/* Error Feedback */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3 text-sm">
          <FiAlertCircle className="text-lg shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* KPI Highlight Summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-800/60 border border-slate-700/50 p-5 rounded-xl">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gross Income Receipts</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">${totalSales.toFixed(2)}</div>
        </div>
        <div className="bg-slate-800/60 border border-slate-700/50 p-5 rounded-xl">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Confirmed Passes</div>
          <div className="text-2xl font-black text-purple-400 mt-1">{totalTicketsSold} Tickets</div>
        </div>
        <div className="bg-slate-800/60 border border-slate-700/50 p-5 rounded-xl">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total System Orders</div>
          <div className="text-2xl font-black text-blue-400 mt-1">{bookings.length} Orders</div>
        </div>
      </div>

      {/* Control Filters and Search Input Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-900/50 p-4 rounded-xl border border-slate-800">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-500">
            <FiSearch />
          </span>
          <input
            type="text"
            placeholder="Search by Ref, Name, Email or Event ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto justify-end">
          {(["ALL", "PAID", "PENDING", "FAILED"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider cursor-pointer ${
                statusFilter === filter
                  ? "bg-purple-600 text-white shadow-md shadow-purple-900/20"
                  : "bg-slate-800 text-gray-400 hover:bg-slate-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Consolidated Master Database Output Table */}
      <div className="bg-slate-800 rounded-xl p-6 overflow-x-auto shadow-2xl border border-slate-700/60">
        <table className="w-full text-white table-auto border-collapse min-w-[850px]">
          <thead>
            <tr className="text-gray-400 border-b border-slate-700 text-sm font-semibold">
              <th className="text-left py-3">Booking Ref</th>
              <th className="text-left py-3">Associated Event Hash</th>
              <th className="text-left py-3">Client Name</th>
              <th className="text-left py-3">Email Address</th>
              <th className="text-left py-3">Tier Option</th>
              <th className="text-center py-3">Qty</th>
              <th className="text-right py-3 pr-4">Total Paid</th>
              <th className="text-center py-3">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-700/40">
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-16 font-mono text-xs text-slate-500 tracking-widest animate-pulse">
                  DOWNLOADING REGISTRY METRICS FROM PRODUCTION STORAGE ENGINE...
                </td>
              </tr>
            ) : filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-16 text-gray-500 font-medium">
                  No tracking database documents correspond to your search criteria.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => {
                const rowKey = b.id || b._id || Math.random().toString();
                const stringId = b._id ? String(b._id) : b.id ? String(b.id) : "";
                
                return (
                  <tr key={rowKey} className="hover:bg-slate-750/30 transition-colors">
                    
                    {/* Reference Key fallback */}
                    <td className="py-4 font-mono text-purple-400 font-semibold">
                      {b.booking_reference || (stringId ? stringId.slice(-8).toUpperCase() : "UNASSIGNED")}
                    </td>

                    {/* Route back link */}
                    <td className="font-mono text-xs text-slate-400">
                      <button
                        onClick={() => router.push(`/admin/events/${b.event_id}/bookings`)}
                        className="hover:text-purple-400 transition-colors underline decoration-slate-700 cursor-pointer text-left"
                        title="Jump to this specific event's dashboard view"
                      >
                        {b.event_id || "Unknown Event"}
                      </button>
                    </td>

                    {/* Contact Info Mapping */}
                    <td className="font-medium text-slate-200">
                      {b.contact?.name || "Guest Checkout"}
                    </td>

                    <td className="text-slate-400 font-mono text-xs">
                      {b.contact?.email || "—"}
                    </td>

                    {/* Nested Cart Arrays Layer Processing */}
                    <td className="text-slate-300">
                      {b.items?.[0]?.tier_name || "General Admission"}
                    </td>

                    <td className="text-center font-mono text-slate-300">
                      {b.items?.[0]?.quantity || 1}
                    </td>

                    <td className="text-right font-mono font-bold text-white pr-4">
                      ${(b.total_amount || 0).toFixed(2)}
                    </td>

                    {/* Colored Status Badges */}
                    <td className="text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          (b.payment_status || "").toUpperCase() === "PAID"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : (b.payment_status || "").toUpperCase() === "PENDING"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                        }`}
                      >
                        {b.payment_status || "Pending"}
                      </span>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}