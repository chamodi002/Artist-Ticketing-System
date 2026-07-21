"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { FiEdit, FiTrash, FiPlus, FiClipboard } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    fetchEvents();
  }, [router]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      setEvents(res.data || []);
    } catch (error: any) {
      console.error("Error loading events:", error);
      
      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (id: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to change this event status to Cancelled?")) return;

    try {
      const targetEvent = events.find((e) => (e.id || e._id) === id);
      if (!targetEvent) return alert("Target event data could not be located.");

      const payload = {
        title: targetEvent.title,
        venue: targetEvent.venue,
        city: targetEvent.city,
        country: targetEvent.country,
        date: targetEvent.date && !targetEvent.date.includes("T") ? `${targetEvent.date.split(" ")[0]}T00:00:00Z` : targetEvent.date,
        description: targetEvent.description || "No description provided.",
        image_url: targetEvent.image_url || "",
        status: "Cancelled", 
        tiers: (targetEvent.tiers || []).map((t: any) => ({
          name: t.name,
          price: Number(t.price) || 0,
          total_quantity: Number(t.total_quantity ?? t.quantity) || 0,
        })),
      };

      await api.patch(`/admin/events/${id}`, payload);
      alert("Event status successfully changed to Cancelled!");
      
      fetchEvents();
    } catch (error: any) {
      console.error("Cancellation transmission structural error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      alert("Failed to cancel the selected event due to validation mismatches.");
    }
  };

  const formatDateString = (rawDate: string) => {
    if (!rawDate) return "N/A";
    try {
      const dateObj = new Date(rawDate);
      if (isNaN(dateObj.getTime())) return rawDate.split("T")[0]; 
      return dateObj.toLocaleDateString("en-US", {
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
        Loading all events...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Events Display</h1>
          <p className="text-gray-400">View and manage all active artistic listings</p>
        </div>

        <button
          onClick={() => router.push("/admin/events/create")}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-white transition-colors text-sm font-medium"
        >
          <FiPlus /> Create Event
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-x-auto shadow-2xl">
        <table className="w-full text-white min-w-[600px]">
          <thead>
            <tr className="text-gray-400 border-b border-slate-800 text-xs font-bold uppercase tracking-wider">
              <th className="text-left py-3.5 px-4">Title</th>
              <th className="text-left py-3.5 px-4">Venue & Location</th>
              <th className="py-3.5 px-4 text-center">Date</th>
              <th className="py-3.5 px-4 text-center">Status</th>
              <th className="py-3.5 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {events.length > 0 ? (
              events.map((event, index) => {
                const eventId = event.id || event._id;
                return (
                  <tr key={eventId || `evt-${index}`} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4 font-semibold text-purple-300">{event.title}</td>
                    
                    <td className="py-4 px-4 text-sm text-gray-200">
                      <div className="font-medium">{event.venue || "Unspecified Venue"}</div>
                      <div className="text-xs text-gray-400">{event.city}, {event.country}</div>
                    </td>

                    <td className="text-center py-4 px-4 text-xs font-mono text-purple-300/90">
                      {formatDateString(event.date)}
                    </td>
                    <td className="text-center py-4 px-4">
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
                    <td className="text-center py-4 px-4">
                      <div className="flex justify-center gap-4 text-lg">
                        <button
                          onClick={() => router.push(`/admin/events/${eventId}/bookings`)}
                          className="text-purple-400 hover:text-purple-300 transition-colors"
                          title="View Event Bookings"
                          disabled={!eventId}
                        >
                          <FiClipboard />
                        </button>

                        <button
                          onClick={() => router.push(`/admin/events/edit/${eventId}`)}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                          title="Edit Event"
                          disabled={!eventId}
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => deleteEvent(eventId)}
                          className={`transition-colors ${
                            event.status === "Cancelled"
                              ? "text-gray-600 cursor-not-allowed"
                              : "text-red-400 hover:text-red-300"
                          }`}
                          title={event.status === "Cancelled" ? "Already Cancelled" : "Cancel Event"}
                          disabled={!eventId || event.status === "Cancelled"}
                        >
                          <FiTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="text-center py-12 text-gray-500 italic text-xs bg-slate-900/40">
                  No events found. Click "Create Event" to populate the list.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}