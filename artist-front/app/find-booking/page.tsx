"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import api from "@/lib/api";

export default function FindBooking() {
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [bookingData, setBookingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref || !email) return;

    try {
      setLoading(true);
      setBookingData(null);
      
      const res = await api.get("/bookings/lookup", {
        params: {
          reference: ref,
          email: email,
        },
      });
      
      setBookingData(res.data);
    } catch (error: any) {
      console.error("Lookup resolution failed:", error);
      
      if (error.response?.status === 404) {
        alert("Booking not found.");
      } else {
        alert("Server error.");
      }
    } finally {
      setLoading(false);
    }
  };

  // 4. Replace your React helper with this
  const getSettlementTotal = (booking: any): number => {
    if (!booking) return 0;

    if (booking.total_paid != null)
      return Number(booking.total_paid);

    if (booking.total_amount != null)
      return Number(booking.total_amount);

    if (booking.total != null)
      return Number(booking.total);

    if (booking.amount != null)
      return Number(booking.amount);

    if (Array.isArray(booking.items)) {
      return booking.items.reduce((sum: number, item: any) => {
        const qty = Number(item.quantity ?? 1);
        const price = Number(item.price ?? 0);

        return sum + qty * price;
      }, 0);
    }

    return 0;
  };

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white selection:bg-purple-500 selection:text-white flex flex-col justify-center items-center px-4 py-16 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-xl z-10 space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <span className="text-[10px] font-mono tracking-widest uppercase text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-md">
            Secure Ticket Retrieval
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/40 backdrop-blur-2xl p-8 md:p-10 rounded-3xl border border-zinc-800/80 shadow-2xl relative"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

          <header className="mb-8 text-center">
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Find My Booking
            </h1>
            <p className="text-zinc-500 text-xs font-light mt-2">
              Enter your credential vectors below to manage your live access tickets.
            </p>
          </header>

          <form onSubmit={handleSearch} className="space-y-5">
            <div className="space-y-2">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Booking Reference</label>
              <input
                type="text"
                placeholder="e.g. TKT-84920-XL"
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 text-white font-mono tracking-wide"
                value={ref}
                onChange={(e) => setRef(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Email Address</label>
              <input
                type="email"
                placeholder="yourname@domain.com"
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 focus:outline-none focus:border-purple-500 text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <motion.div className="pt-4" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-500 via-indigo-500 to-indigo-600 text-white font-bold text-xs tracking-widest uppercase py-4 rounded-xl shadow-xl transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? "SEARCHING LEDGER..." : "Search Booking"}
              </button>
            </motion.div>
          </form>

          {bookingData && (
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mt-8 pt-6 border-t border-zinc-900 space-y-3 font-mono text-xs">
              <p className="text-zinc-400 uppercase tracking-wider">Record Located:</p>
              <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800/80 space-y-2">
                
                <div className="flex justify-between">
                  <span className="text-zinc-500">Attendee:</span> 
                  <span className="text-white font-bold uppercase">
                    {bookingData.customer_name || bookingData.contact?.name || "N/A"}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-500">Pass Allocation:</span> 
                  <span className="text-purple-400">
                    {bookingData.ticket_tier || bookingData.items?.[0]?.tier_name || "N/A"}
                  </span>
                </div>

                {/* 5. Display the total */}
                <div className="flex justify-between">
                  <span className="text-zinc-500">
                    Settlement Total:
                  </span>
                  <span className="text-emerald-400 font-bold">
                    ${getSettlementTotal(bookingData).toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-500">Status Verification:</span> 
                  <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 text-[10px] uppercase font-bold">
                    {bookingData.payment_status || "PENDING"}
                  </span>
                </div>

              </div>
            </motion.div>
          )}
        </motion.div>

        <p className="text-center text-[11px] font-mono text-zinc-600 mt-6 tracking-wide">
          Protected by end-to-end tokenized ledger validation cryptography.
        </p>
      </div>
    </main>
  );
}