"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { FiPlus, FiTrash } from "react-icons/fi";

export default function CreateEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/admin/login");
    }
  }, [router]);

  const [form, setForm] = useState({
    title: "",
    city: "",
    country: "",
    venue: "", 
    date: "",
    description: "",
    image_url: "", 
    status: "Available",
    tiers: [] as any[],
  });

  const [tier, setTier] = useState({
    name: "",
    price: "",
    quantity: "",
  });

  const addTier = () => {
    if (!tier.name || !tier.price || !tier.quantity) return;

    const formattedTier = {
      name: tier.name,
      price: parseFloat(tier.price),
      total_quantity: parseInt(tier.quantity, 10), 
    };

    if (isNaN(formattedTier.price) || isNaN(formattedTier.total_quantity)) {
      alert("Please enter valid numbers for tier price and quantity.");
      return;
    }

    setForm({
      ...form,
      tiers: [...form.tiers, formattedTier],
    });

    setTier({ name: "", price: "", quantity: "" });
  };

  const removeTier = (index: number) => {
    const updated = [...form.tiers];
    updated.splice(index, 1);
    setForm({ ...form, tiers: updated });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.tiers.length === 0) {
      alert("Please click the '+ Add Tier' button to attach at least one ticket tier before submitting.");
      return;
    }

    try {
      setLoading(true);

      // Sending full payload to your admin post endpoint
      await api.post("/admin/events", form);

      alert("Event created successfully!");

      //  FIXED: Redirect back to admin list page instead of public list
      router.push("/admin/events");
      router.refresh(); 

    } catch (error: any) {
      console.error("Create event error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      const serverMessage = error.response?.data?.detail || "Please check your server schema settings.";
      alert(`Failed to save event: ${JSON.stringify(serverMessage)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-bold text-white">Create Admin Event</h1>

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-4 shadow-2xl">
        {/* Title */}
        <div>
          <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Event Title</label>
          <input
            className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="e.g. Symphony Concert"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        {/* Location & Venue Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">City</label>
            <input
              className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Country</label>
            <input
              className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="Country"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Venue</label>
            <input
              className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
              placeholder="e.g. Madison Square Garden"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Event Date</label>
          <input
            type="date"
            className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Description</label>
          <textarea
            className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="Event descriptions, rules, etc."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
          />
        </div>

        {/* Image URL */}
        <div>
          <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Image URL</label>
          <input
            className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
            placeholder="https://example.com/banner.jpg"
            value={form.image_url} 
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-gray-400 mb-1 text-xs font-bold uppercase tracking-wider">Status</label>
          <select
            className="w-full p-3 bg-slate-950 text-white rounded border border-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Available">Available</option>
            <option value="Selling Fast">Selling Fast</option>
            <option value="Sold Out">Sold Out</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Ticket Tiers Block */}
        <div className="border border-slate-850 p-4 rounded-lg space-y-3 bg-slate-950/40">
          <h2 className="text-white font-semibold text-sm">Ticket Tiers</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded focus:outline-none"
              placeholder="Tier Name (VIP, General...)"
              value={tier.name}
              onChange={(e) => setTier({ ...tier, name: e.target.value })}
            />
            <input
              type="number"
              step="0.01"
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded focus:outline-none"
              placeholder="Price ($)"
              value={tier.price}
              onChange={(e) => setTier({ ...tier, price: e.target.value })}
            />
            <input
              type="number"
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded focus:outline-none"
              placeholder="Total Tickets Quantity"
              value={tier.quantity}
              onChange={(e) => setTier({ ...tier, quantity: e.target.value })}
            />
          </div>

          <button
            type="button"
            onClick={addTier}
            className="flex items-center gap-2 text-purple-400 hover:text-purple-300 text-xs font-bold uppercase tracking-wider pt-1 transition-colors"
          >
            <FiPlus /> Add Tier
          </button>

          {/* Added Tiers Visual List */}
          <div className="space-y-2 mt-3">
            {form.tiers.map((t, index) => (
              <div key={index} className="flex justify-between bg-slate-950 border border-slate-850 p-2.5 rounded items-center text-sm">
                <span className="text-gray-300">
                  {t.name} — ${t.price.toFixed(2)} ({t.total_quantity} available)
                </span>
                <button
                  type="button"
                  onClick={() => removeTier(index)}
                  className="text-red-400 hover:text-red-500 p-1 transition-colors"
                >
                  <FiTrash />
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 hover:bg-purple-700 p-3.5 rounded text-white font-semibold text-sm uppercase tracking-wider transition-colors disabled:bg-purple-900 mt-4 shadow-lg"
        >
          {loading ? "Creating Event..." : "Create Event"}
        </button>
      </form>
    </div>
  );
}