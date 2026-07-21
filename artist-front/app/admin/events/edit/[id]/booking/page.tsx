"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface BookingItem {
  tier_name: string;
  quantity: number;
}

interface ContactDetails {
  name: string;
  email: string;
  phone: string;
}

interface Booking {
  id: string; 
  event_id: string;
  booking_reference?: string | null;
  total_amount: number;
  payment_status: string;
  contact: ContactDetails;
  items: BookingItem[];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EventBookingsPage({ params }: PageProps) {
  const router = useRouter();
  
  // Safely unwrap parameters asynchronously from the path context
  const resolvedParams = use(params);
  const eventId = resolvedParams?.id;

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"All" | "Paid" | "Pending" | "Failed">("All");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    // Stop requests if Next.js hasn't resolved the path variable yet
    if (!eventId || eventId === "id") return;

    const fetchBookings = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/admin/events/${eventId}/bookings`);
        
        if (Array.isArray(res.data)) {
          setBookings(res.data);
        } else if (res.data && Array.isArray(res.data.bookings)) {
          setBookings(res.data.bookings);
        } else {
          setBookings([]);
        }
      } catch (error: any) {
        console.error("Error loading event bookings data:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          router.push("/admin/login");
          return;
        }

        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [eventId, router]);

  const filteredBookings = bookings.filter((booking) => {
    if (filterStatus === "All") return true;
    return (booking.payment_status || "").toLowerCase() === filterStatus.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header Panel */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-5 gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Event Bookings Ledger</h1>
            <p className="text-sm text-slate-400 mt-1">
              Event Reference Code: <span className="font-mono text-purple-400 font-bold">{eventId === "id" ? "Resolving Route..." : eventId}</span>
            </p>
          </div>
          
          <button 
            onClick={() => router.push('/admin/events')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium rounded-lg border border-slate-700 transition-colors"
          >
            ← Back to Events
          </button>
        </div>

        {/* Status Filtering Tabs */}
        <div className="flex items-center gap-2 pt-2">
          {(["All", "Paid", "Pending", "Failed"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                filterStatus === status
                  ? "bg-purple-600 text-white shadow-lg"
                  : "bg-slate-800 text-slate-400 hover:bg-slate-700"
              }`}
            >
              {status} Bookings
            </button>
          ))}
        </div>

        {/* Data Grid Table Output */}
        <div className="bg-[#1e293b]/40 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase bg-slate-900/40">
                  <th className="p-4">Reference ID</th>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Tier Name</th>
                  <th className="p-4 text-center">Qty</th>
                  <th className="p-4 text-right">Total Price</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-500 font-mono text-xs animate-pulse">
                      LOADING TRANSMISSION FILES...
                    </td>
                  </tr>
                ) : filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id || Math.random().toString()} className="hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono text-purple-400 font-medium">
                        {booking.booking_reference || booking.id?.slice(-8).toUpperCase() || "UNASSIGNED"}
                      </td>
                      <td className="p-4 font-medium text-slate-200">
                        {booking.contact?.name || "Guest Checkout"}
                      </td>
                      <td className="p-4 text-slate-400 font-mono text-xs">
                        {booking.contact?.email || "—"}
                      </td>
                      <td className="p-4 text-slate-300 font-medium">
                        {booking.items?.[0]?.tier_name || "General Admission"}
                      </td>
                      <td className="p-4 text-center font-mono font-semibold text-slate-300">
                        {booking.items?.[0]?.quantity || 1}
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-white">
                        ${(booking.total_amount || 0).toFixed(2)}
                      </td>
                      <td className="p-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                            (booking.payment_status || "").toLowerCase() === "paid"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : (booking.payment_status || "").toLowerCase() === "pending"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          }`}
                        >
                          {booking.payment_status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-slate-500 text-sm font-medium">
                      No matching records found in database collection for this event view.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}