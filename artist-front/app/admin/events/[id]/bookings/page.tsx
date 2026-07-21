"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { FiArrowLeft } from "react-icons/fi";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EventBookingsPage({ params }: PageProps) {
  const router = useRouter();
  
  // Safely unwrap the async routing parameters from Next.js 15 context
  const resolvedParams = use(params);
  const id = resolvedParams?.id;

  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    // Prevent calling API with placeholder route strings
    if (!id || id === "id") return;
    fetchBookings();
  }, [id]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/admin/events/${id}/bookings`);
      
      // Normalize array structure if backend wraps it inside an object
      if (Array.isArray(res.data)) {
        setBookings(res.data);
      } else if (res.data && Array.isArray(res.data.bookings)) {
        setBookings(res.data.bookings);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error("Bookings error fetching pipeline records:", error);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter bookings mapping to back-end property layout (e.g., 'Paid', 'Pending', 'Failed')
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === "ALL") return true;
    const currentStatus = (b.payment_status || "").toUpperCase();
    return currentStatus === statusFilter;
  });

  // Safety check for empty or unparsed parameter values
  if (!id || id === "id") {
    return (
      <div className="text-white text-xl p-6 font-medium">
        Resolving Event Parameter Location Routing...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-white text-xl p-6 font-mono tracking-wider animate-pulse">
        Loading associated show ticket registrations...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-6xl mx-auto">
      
      {/* Header Panel Layout */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Event Bookings</h1>
          <p className="text-gray-400 mt-1">
            Manage transactions for Event: <span className="font-mono text-purple-400 text-xs font-semibold">{id}</span>
          </p>
        </div>
        
        <button
          onClick={() => router.push("/admin/events")}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-lg text-gray-200 text-sm transition-colors font-medium"
        >
          <FiArrowLeft /> Back to Events
        </button>
      </div>

      {/* Filter Category Switches */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "PAID", "PENDING", "FAILED"] as const).map((filter) => (
          <button
            key={filter}
            onClick={() => setStatusFilter(filter)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-wider ${
              statusFilter === filter
                ? filter === "PAID" ? "bg-emerald-600 text-white" :
                  filter === "FAILED" ? "bg-rose-600 text-white" :
                  filter === "PENDING" ? "bg-amber-600 text-white" : "bg-purple-600 text-white"
                : "bg-slate-800 text-gray-400 hover:bg-slate-750"
            }`}
          >
            {filter} Logs
          </button>
        ))}
      </div>

      {/* Main Database Data Table Row Grid */}
      <div className="bg-slate-800 rounded-xl p-6 overflow-x-auto shadow-xl border border-slate-700/50">
        <table className="w-full text-white table-auto border-collapse min-w-[700px]">
          <thead>
            <tr className="text-gray-400 border-b border-slate-700 text-sm font-semibold">
              <th className="text-left py-3">Booking Ref</th>
              <th className="text-left py-3">Customer Name</th>
              <th className="text-left py-3">Email Address</th>
              <th className="text-left py-3">Tier Option</th>
              <th className="text-center py-3">Qty</th>
              <th className="text-right py-3 pr-4">Total Paid</th>
              <th className="text-center py-3">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-700/40">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-gray-500 font-medium">
                  No tracking records found matching the active status filter constraints.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => (
                <tr key={b.id || b._id || Math.random().toString()} className="hover:bg-slate-750/30 transition-colors">
                  
                  {/* Reference Key ID Mapping */}
                  <td className="py-4 font-mono text-purple-400 font-semibold">
                    {b.booking_reference || (b.id || b._id)?.slice(-8).toUpperCase() || "N/A"}
                  </td>

                  {/* Customer Complex Objects Data Mapping */}
                  <td className="font-medium text-slate-200">
                    {b.contact?.name || "Guest Check-out"}
                  </td>

                  <td className="text-slate-400 font-mono text-xs">
                    {b.contact?.email || "—"}
                  </td>

                  {/* Ticket Items Layer Array Fallbacks */}
                  <td className="text-slate-300">
                    {b.items?.[0]?.tier_name || "General Admission"}
                  </td>

                  <td className="text-center font-mono text-slate-300">
                    {b.items?.[0]?.quantity || 1}
                  </td>

                  <td className="text-right font-mono font-bold text-white pr-4">
                    ${(b.total_amount || 0).toFixed(2)}
                  </td>

                  {/* Colored Badges Matrix Matching backend values */}
                  <td className="text-center">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        (b.payment_status || "").toLowerCase() === "paid"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : (b.payment_status || "").toLowerCase() === "pending"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      }`}
                    >
                      {b.payment_status || "Pending"}
                    </span>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}