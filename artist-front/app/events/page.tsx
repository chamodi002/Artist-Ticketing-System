"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import api from "@/lib/api";

export default function EventsPage() {
  const [searchCity, setSearchCity] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch events from backend
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const res = await api.get("/events");
      setEvents(res.data || []);

    } catch (error) {
      console.log("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  };

  // Filter events
  const filteredEvents = events.filter((event) => {
    const cityMatch = event.city
      ?.toLowerCase()
      .includes(searchCity.toLowerCase());

    const dateMatch =
      selectedDate === "" || event.date === selectedDate;

    return cityMatch && dateMatch;
  });

  if (loading) {
    return (
      <div className="text-white text-center py-24">
        Loading events...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white px-6 md:px-12 py-24">

      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black uppercase">
            Showcase Schedule
          </h1>
        </header>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16 p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800">

          <input
            type="text"
            placeholder="Search by city..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800"
          />

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800"
          />

          <button
            onClick={() => {
              setSearchCity("");
              setSelectedDate("");
            }}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700"
          >
            Clear
          </button>

        </div>

        {/* Events Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {filteredEvents.length > 0 ? (
            filteredEvents.map((event, i) => (
              <motion.div
                key={`${event._id || event.id || i}`}   
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -6 }}
                className="relative overflow-hidden rounded-2xl border border-zinc-800 aspect-[3/4]"
              >

              

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />

                {/* Content */}
                <div className="absolute bottom-0 p-6">

                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      event.status === "Selling Fast"
                        ? "bg-yellow-500 text-black"
                        : event.status === "Available"
                        ? "bg-green-500 text-black"
                        : "bg-red-500 text-black"
                    }`}
                  >
                    {event.status}
                  </span>

                  <h2 className="mt-4 text-2xl font-bold">
                    {event.title}
                  </h2>
                  
                  {event.image_url && (
               <img
                 src={event.image_url}
                 className="w-full h-64 object-cover rounded-lg mt-4"
                 />
                 )}

                  <p className="text-zinc-400 mt-2">
                    {event.city} • {event.date}
                  </p>

                  <Link
                    href={`/events/${event._id || event.id}`}
                    className="inline-block mt-5 text-purple-400 hover:text-purple-300"
                  >
                    View Details →
                  </Link>

                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-24">
              <h2 className="text-2xl font-bold text-zinc-400">
                No events found
              </h2>
              <p className="mt-2 text-zinc-500">
                Try another city or date.
              </p>
            </div>
          )}

        </div>

      </div>
    </main>
  );
}