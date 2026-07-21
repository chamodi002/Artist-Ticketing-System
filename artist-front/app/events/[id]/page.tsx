"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import api from "@/lib/api";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Defined interface for clean loop parameter binding
interface TicketTier {
  name: string;
  price: number;
  seats: number;
  maxSeats: number;
}

export default function EventDetail({ params }: PageProps) {
  const router = useRouter();
  
  // Safely unwrap the params promise using React's native 'use' hook
  const unwrappedParams = use(params);
  const eventId = unwrappedParams.id;

  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 1. Fetch single event details from backend
  useEffect(() => {
    if (!eventId) return;

    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/events/${eventId}`);
        setEvent(res.data);
      } catch (error) {
        console.error("Error loading event details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [eventId]);

  // 2. Map safely over the tiers from your FastAPI Admin controller
  const tiers: TicketTier[] = event?.tiers && Array.isArray(event.tiers)
    ? event.tiers.map((tier: any) => ({
        name: tier.name || "Admission Pass",
        price: Number(tier.price) || 0,
        seats: tier.remaining_seats !== undefined ? Number(tier.remaining_seats) : Number(tier.total_quantity || 0),
        maxSeats: Number(tier.total_quantity) || 100
      }))
    : [];

  // 3. Navigation handler passing query parameters safely
  const handleBooking = (tierName: string, price: number) => {
    router.push(`/checkout?bookingId=${encodeURIComponent(tierName)}&price=${price}&qty=1&eventId=${eventId}`);
  };

  if (loading) {
    return (
      <div className="text-white flex items-center justify-center min-h-screen bg-[#0b0b0c] font-mono text-sm tracking-widest uppercase">
        <div className="animate-pulse">Loading event dynamic profiles...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-white flex flex-col items-center justify-center min-h-screen bg-[#0b0b0c] font-mono text-sm space-y-4">
        <p className="tracking-widest text-red-500 uppercase font-bold">ERROR // EVENT NOT FOUND</p>
        <p className="text-zinc-500">The requested index does not exist in backend registries.</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white selection:bg-purple-500 selection:text-white px-6 md:px-12 py-24 relative overflow-x-hidden">
      
      {/* BACKGROUND EFFECTS */}
      <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-10%] w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto z-10 relative">
        
        {/* HEADER SECTION */}
        <header className="border-b border-zinc-900 pb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-3 text-[10px] font-mono tracking-widest uppercase text-purple-400 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-md inline-block"
            >
              Live Experience Access // {event.status || "Active"}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className="text-4xl md:text-6xl font-black tracking-tight uppercase"
            >
              {event.title}
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-zinc-400 mt-4 text-sm md:text-base font-light tracking-wide flex flex-wrap items-center gap-3 font-mono"
            >
              <span className="text-white font-semibold uppercase">{event.city}</span> 
              <span className="text-zinc-800">•</span> 
              <span>{event.date?.split("T")[0] || event.date}</span> 
              {event.venue && (
                <>
                  <span className="text-zinc-800">•</span> 
                  <span className="text-zinc-500 uppercase">{event.venue}</span>
                </>
              )}
            </motion.p>
          </div>

          <div className="text-xs font-mono text-zinc-500 text-left md:text-right">
            SECURE CHECKOUT PASSPORT LAYER <br />
            <span className="text-zinc-700">VERSION // 2.0.26</span>
          </div>
        </header>

        {/* ADMIN CONFIGURABLE TICKET TIERS */}
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {tiers.length > 0 ? (
            // FIXED: Added types explicitly to parameters to resolve ts(7006)
            tiers.map((tier: TicketTier, i: number) => {
              const isPremium = tier.name.toLowerCase().includes("front") || tier.name.toLowerCase().includes("vip");
              
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15, duration: 0.6, ease: "easeOut" }}
                  whileHover={{ y: -8 }}
                  className={`p-8 rounded-2xl border flex flex-col justify-between relative overflow-hidden transition-all duration-300 min-h-[380px] group ${
                    isPremium 
                      ? "bg-gradient-to-b from-zinc-900/90 to-zinc-950 border-purple-500/40 shadow-xl shadow-purple-500/5" 
                      : "bg-zinc-900/30 backdrop-blur-xl border-zinc-800/80 hover:border-zinc-700"
                  }`}
                >
                  <div className={`absolute top-0 inset-x-0 h-[2px] transition-transform duration-700 -translate-x-full group-hover:translate-x-0 bg-gradient-to-r ${
                    isPremium ? "from-purple-500 via-pink-400 to-indigo-500" : "from-transparent via-zinc-700 to-transparent"
                  }`} />

                  <div>
                    <div className="flex justify-between items-start">
                      <h2 className="font-black text-2xl tracking-tight uppercase group-hover:text-purple-300 transition-colors">
                        {tier.name}
                      </h2>
                      <span className="text-[10px] font-mono text-zinc-600 font-bold tracking-widest uppercase">
                        [ PASS.0{i + 1} ]
                      </span>
                    </div>

                    <div className="mt-8 space-y-1">
                      <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider block">Admission Cost</span>
                      <div className="text-4xl md:text-5xl font-black font-sans tracking-tight text-white flex items-baseline">
                        <span className="text-xl font-light text-zinc-400 mr-1">$</span>
                        {Math.round(tier.price)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="bg-zinc-950/60 border border-zinc-800/60 p-4 rounded-xl space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-mono">
                        <span className="text-zinc-500 uppercase">Available Allocation</span>
                        <span className={tier.seats <= 15 ? "text-amber-400 font-bold" : "text-zinc-300"}>
                          {tier.seats} Left
                        </span>
                      </div>
                      <div className="w-full h-[3px] bg-zinc-900 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${tier.seats <= 15 ? 'bg-amber-400' : 'bg-purple-500'}`} 
                          style={{ width: `${Math.min((tier.seats / (tier.maxSeats || 100)) * 100, 100)}%` }} 
                        />
                      </div>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleBooking(tier.name, tier.price)}
                      className={`w-full py-4 rounded-xl text-xs font-black tracking-widest uppercase transition-all shadow-md cursor-pointer ${
                        isPremium
                          ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700"
                          : "bg-white text-black hover:bg-zinc-200"
                      }`}
                    >
                      Book Now
                    </motion.button>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full text-center border border-zinc-900 bg-zinc-950/20 rounded-2xl text-zinc-500 py-16 font-mono text-xs tracking-wider uppercase">
               No custom ticket configurations found for this showcase.
            </div>
          )}
        </div>

        <footer className="mt-16 text-center">
          <p className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest">
            All transaction packages pass via cryptographically signable secure protocols.
          </p>
        </footer>
      </div>
    </main>
  );
}