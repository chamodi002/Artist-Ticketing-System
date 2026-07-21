"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { FiEdit, FiTrash, FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get("/events");
      setEvents(res.data || []);
    } catch (error) {
      console.error("Error loading events:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (id: string | number) => {
    if (!id) return;
    if (!confirm("Are you sure you want to cancel this event?")) return;

    try {
      await api.patch(`/admin/events/${id}`, {
        status: "Cancelled",
      });
      fetchEvents();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Could not update status to cancelled.");
    }
  };

  if (loading) {
    return <div className="text-white text-xl p-6">Loading events...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Events</h1>
          <p className="text-gray-400">Manage all artist events</p>
        </div>

        <button
          onClick={() => router.push("/admin/events/create")}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-white transition-colors"
        >
          <FiPlus /> Create Event
        </button>
      </div>

      <div className="bg-slate-800 rounded-xl p-6 overflow-x-auto">
        <table className="w-full text-white">
          <thead>
            <tr className="text-gray-400 border-b border-slate-700 text-sm">
              <th className="text-left py-3">Title</th>
              <th className="py-3">City</th>
              <th className="py-3">Country</th>
              <th className="py-3">Date</th>
              <th className="py-3">Status</th>
              <th className="py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length > 0 ? (
              events.map((event, index) => {
                const eventId = event.id || event._id;
                return (
                  <tr key={eventId || `evt-${index}`} className="border-b border-slate-700 hover:bg-slate-750">
                    <td className="py-4 font-medium">{event.title}</td>
                    <td className="text-center py-4">{event.city}</td>
                    <td className="text-center py-4">{event.country}</td>
                    <td className="text-center py-4">{event.date}</td>
                    <td className="text-center py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          event.status === "Available"
                            ? "bg-green-600/80 text-white"
                            : event.status === "Selling Fast"
                            ? "bg-yellow-500/80 text-black"
                            : "bg-red-600/80 text-white"
                        }`}
                      >
                        {event.status}
                      </span>
                    </td>
                    <td className="text-center py-4">
                      <div className="flex justify-center gap-3 text-lg">
                        <button
                          onClick={() => router.push(`/admin/events/edit/${eventId}`)}
                          className="text-blue-400 hover:text-blue-500"
                          title="Edit Event"
                          disabled={!eventId}
                        >
                          <FiEdit />
                        </button>
                        <button
                          onClick={() => deleteEvent(eventId)}
                          className="text-red-400 hover:text-red-500"
                          title="Cancel Event"
                          disabled={!eventId}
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
                <td colSpan={6} className="text-center py-8 text-gray-400">
                  No events found. Click Create Event to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}