"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function Home() {
  const upcomingEvents = [
    {
      title: "Summer Live Concert",
      city: "Colombo",
      date: "2026-08-12",
      status: "Selling Fast",
    },
    {
      title: "Night Acoustic Tour",
      city: "Kandy",
      date: "2026-09-05",
      status: "Available",
    },
    {
      title: "Global Stage Experience",
      city: "Dubai",
      date: "2026-10-20",
      status: "Available",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white selection:bg-purple-500 selection:text-white overflow-x-hidden">
      
      {/* NAVBAR */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-12 py-5 bg-[#0b0b0c]/70 backdrop-blur-xl border-b border-zinc-900">
        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="text-lg font-black tracking-widest uppercase bg-gradient-to-r from-white via-zinc-300 to-zinc-500 bg-clip-text text-transparent"
        >
          ARTHUR <span className="text-purple-400 font-light">CHEN</span>
        </motion.h1>

        <nav className="flex items-center space-x-6 text-xs font-semibold tracking-wider uppercase">
          <Link href="/events" className="text-zinc-400 hover:text-white transition-colors">Events</Link>
          <Link href="/find-booking" className="text-zinc-400 hover:text-white transition-colors">Find Booking</Link>
          <Link href="/admin/login" className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all">Admin</Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative flex flex-col md:flex-row items-center justify-between min-h-screen pt-24 px-6 md:px-12 bg-radial from-zinc-900 via-black to-black overflow-hidden">
        {/* Background Visual Particles */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />
        
        <div className="w-full md:w-1/2 z-10 flex flex-col justify-center space-y-6 py-12">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1]"
          >
            “Experience the <br />
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-white bg-clip-text text-transparent">
              Sound of Emotion
            </span>.”
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-zinc-400 text-base md:text-lg max-w-lg leading-relaxed font-light"
          >
            Welcome to the official-style artist platform. Explore upcoming tours,
            music, and book your tickets for live experiences.
          </motion.p>

          <motion.div
            className="pt-4 flex flex-wrap gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Link
              href="/events"
              className="px-8 py-3.5 bg-white text-black font-bold text-sm tracking-wide rounded-xl shadow-xl shadow-white/5 hover:bg-zinc-200 transition-all active:scale-95"
            >
              Explore Events
            </Link>

            <Link
              href="/find-booking"
              className="px-8 py-3.5 border border-zinc-800 hover:border-zinc-500 bg-zinc-950/40 backdrop-blur text-sm font-medium tracking-wide rounded-xl transition-all"
            >
              Find My Booking
            </Link>
          </motion.div>
        </div>

        {/* Hero Dramatic Portrait Frame */}
        <div className="w-full md:w-1/2 h-[50vh] md:h-[85vh] relative flex items-end justify-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 bg-cover bg-center"
            style={{ 
              backgroundImage: `url('https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1200&auto=format&fit=crop')`,
              maskImage: 'linear-gradient(to top, transparent 5%, black 40%, black 90%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to top, transparent 5%, black 40%, black 90%, transparent 100%)'
            }}
          />
          {/* Subtle colored glow ring matching live stage vibe */}
          <div className="absolute bottom-1/4 w-72 h-72 bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />
        </div>
      </section>

      {/* ABOUT */}
      <section className="px-6 md:px-12 py-24 bg-gradient-to-b from-black to-[#0e0e10] relative">
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-zinc-800 shadow-2xl"
          >
            <img 
              src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=1000&auto=format&fit=crop" 
              alt="Mixing Console Studio" 
              className="w-full h-full object-cover brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-8 md:p-12 rounded-3xl bg-zinc-900/30 backdrop-blur-xl border border-zinc-800/80 relative"
          >
            <div className="absolute -top-3 left-8 px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded-md text-[10px] uppercase font-mono tracking-widest text-purple-400">
              Studio Specs
            </div>
            <h3 className="text-3xl font-black tracking-tight mb-4 text-white">About The Artist</h3>
            <p className="text-zinc-400 text-base md:text-lg leading-relaxed font-light">
              This is a performance artist platform. It simulates a real-world event ticketing system featuring booking, payment, and administrative management capabilities.

            </p>
          </motion.div>
        </div>
      </section>

      {/* UPCOMING EVENTS (IMPORTANT FR-01) */}
      <section className="px-6 md:px-12 py-24 max-w-7xl mx-auto">
        <div className="mb-12">
          <h3 className="text-3xl md:text-4xl font-black tracking-tight text-left">
            Upcoming Events
          </h3>
          <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest mt-2">// Live Showcase Series</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {upcomingEvents.map((event, i) => {
            const images = [
              "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
              "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop"
            ];
            
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                whileHover={{ y: -6 }}
                className="group flex flex-col justify-end aspect-[3/4] p-6 rounded-2xl relative overflow-hidden border border-zinc-900 bg-zinc-950"
              >
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 brightness-[0.4] group-hover:brightness-[0.5]"
                  style={{ backgroundImage: `url('${images[i]}')` }}
                />
                
                {/* Glassmorphic card content anchor */}
                <div className="relative z-10 space-y-3">
                  <span
                    className={`inline-block text-[10px] font-mono tracking-wider font-bold uppercase px-2.5 py-1 rounded-md ${
                      event.status === "Selling Fast"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    }`}
                  >
                    ● {event.status}
                  </span>

                  <h4 className="font-bold text-xl md:text-2xl tracking-tight text-white group-hover:text-purple-300 transition-colors">
                    {event.title}
                  </h4>
                  
                  <p className="text-zinc-400 text-xs font-mono flex items-center gap-2">
                    <span>{event.city}</span>
                    <span className="text-zinc-700">•</span>
                    <span>{event.date}</span>
                  </p>
                </div>
                
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 md:px-12 py-32 text-center bg-black relative overflow-hidden">
        {/* Decorative Ambient Background Star Asset */}
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center pointer-events-none opacity-10">
          <svg className="w-96 h-96 text-purple-500 fill-current animate-pulse" viewBox="0 0 24 24">
            <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
          </svg>
        </div>

        <div className="max-w-xl mx-auto relative z-10 space-y-6">
          <h3 className="text-3xl md:text-5xl font-black tracking-tight leading-none">
            Ready for Live Experience?
          </h3>
          <p className="text-zinc-400 text-sm max-w-sm mx-auto font-light leading-relaxed">
            Book your tickets for upcoming events now and secure premium access packages.
          </p>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/events"
              className="inline-block mt-4 px-10 py-4 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white text-xs font-bold tracking-widest uppercase rounded-xl shadow-xl shadow-purple-500/20 transition-all"
            >
              Book Tickets
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="text-center py-8 text-zinc-600 font-mono text-xs border-t border-zinc-900 bg-[#070708]">
        © 2026 Artist Platform (Demo Project) — Built with Next.js + FastAPI
      </footer>
    </main>
  );
}