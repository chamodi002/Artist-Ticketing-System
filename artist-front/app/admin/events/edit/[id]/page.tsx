"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { FiPlus, FiTrash, FiArrowLeft, FiSave, FiAlertCircle, FiImage } from "react-icons/fi";

export default function EditEventPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [imgValid, setImgValid] = useState(true); 

  const [form, setForm] = useState<any>({
    title: "",
    venue: "",
    city: "",
    country: "",
    date: "",
    description: "",
    image_url: "",
    status: "Available",
    tiers: [],
  });

  const [tier, setTier] = useState({
    name: "",
    price: "",
    total_quantity: "",
  });

  // Fetch initial event parameters on mount
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setFetching(true);
        setErrorMessage("");
        const res = await api.get(`/events/${id}`);
        
        if (res.data) {
          let safeDate = res.data.date || "";
          if (safeDate.includes("T")) {
            safeDate = safeDate.split("T")[0];
          } else if (safeDate.includes(" ")) {
            safeDate = safeDate.split(" ")[0];
          }

          const rawImageUrl = res.data.image_url || res.data.imageUrl || "";
          const sanitizedImageUrl = typeof rawImageUrl === "string" 
            ? rawImageUrl.replace(/^"|"$/g, "").trim() 
            : "";

          setForm({
            title: res.data.title || "",
            venue: res.data.venue || "",
            city: res.data.city || "",
            country: res.data.country || "",
            date: safeDate,
            description: res.data.description || "",
            image_url: sanitizedImageUrl,
            status: res.data.status || "Available",
            tiers: res.data.tiers || [],
          });
          
          setImgValid(true);
        }
      } catch (error: any) {
        console.error("Fetch event error context:", error);

        if (error.response?.status === 401) {
          localStorage.removeItem("adminToken");
          router.push("/admin/login");
          return;
        }

        setErrorMessage("Failed to load event structural properties from database repository.");
      } finally {
        setFetching(false);
      }
    };

    const token = localStorage.getItem("adminToken");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    if (id) {
      fetchEvent();
    }
  }, [id, router]);

  const addTier = () => {
    if (!tier.name || !tier.price || !tier.total_quantity) return;

    const refinedTier = {
      name: tier.name,
      price: Number(tier.price) || 0,
      total_quantity: Number(tier.total_quantity) || 0,
      remaining_seats: Number(tier.total_quantity) || 0
    };

    setForm({
      ...form,
      tiers: [...form.tiers, refinedTier],
    });

    setTier({ name: "", price: "", total_quantity: "" });
  };

  const removeTier = (index: number) => {
    const updated = [...form.tiers];
    updated.splice(index, 1);
    setForm({ ...form, tiers: updated });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.title || !form.venue || !form.city || !form.country || !form.date) {
      setErrorMessage("Please fill out all mandatory metadata parameters.");
      return;
    }

    try {
      setLoading(true);

      const finalizedImageUrl = typeof form.image_url === "string"
        ? form.image_url.replace(/^"|"$/g, "").trim()
        : "";

      const payload = {
        title: form.title,
        venue: form.venue,
        city: form.city,
        country: form.country,
        date: form.date.includes("T") ? form.date : `${form.date}T00:00:00Z`, 
        description: form.description || "",
        image_url: finalizedImageUrl, 
        status: form.status,
        tiers: form.tiers.map((t: any) => ({
          name: t.name,
          price: Number(t.price) || 0,
          total_quantity: Number(t.total_quantity ?? t.quantity) || 0,
        })),
      };

      await api.patch(`/admin/events/${id}`, payload);
      
      alert("Event parameters updated successfully!");
      
      router.refresh(); 
      router.push("/admin/events");
      
    } catch (error: any) {
      console.error("Update payload operational failure exception:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return;
      }

      const serverErr = error.response?.data?.detail;
      setErrorMessage(
        typeof serverErr === "string" 
          ? serverErr 
          : "Validation error: Ensure data types and field parameters match backend model constraints perfectly."
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px] text-purple-400 text-xl font-medium tracking-wide animate-pulse">
        Fetching secure event properties...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-4xl mx-auto">
      {/* Header Banner Section */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              router.refresh();
              router.push("/admin/events");
            }}
            className="flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 transition-colors font-medium mb-1"
          >
            <FiArrowLeft /> Return to Listings
          </button>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Modify Event Parameters</h1>
          <p className="text-gray-400 text-xs sm:text-sm">Alter configuration limits, update seating splits, and adjust listing status.</p>
        </div>
      </div>

      {/* Error Output Feedback Box */}
      {errorMessage && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-start gap-3 text-sm">
          <FiAlertCircle className="mt-0.5 text-base flex-shrink-0" />
          <div>{errorMessage}</div>
        </div>
      )}

      {/* Main Form Body */}
      <form onSubmit={handleUpdate} className="bg-slate-900 border border-slate-800 p-6 rounded-xl space-y-5 shadow-2xl">
        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Event Performance Title</label>
          <input
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors"
            placeholder="e.g., Live Orchestral Symphony"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        {/* Venue Location Row */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Arena / Venue Hall Name</label>
          <input
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors"
            placeholder="e.g., The Grand Theater Stage"
            value={form.venue}
            onChange={(e) => setForm({ ...form, venue: e.target.value })}
            required
          />
        </div>

        {/* City / Country Geographic Coordinates split */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">City</label>
            <input
              className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors"
              placeholder="e.g., Los Angeles"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Country</label>
            <input
              className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors"
              placeholder="e.g., USA"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Timing Window Properties Mapping */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Scheduled Performance Date</label>
          <input
            type="date"
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors color-scheme-dark"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
        </div>

        {/* Detailed Marketing Description Block */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Event Liner Notes & Description</label>
          <textarea
            rows={4}
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors resize-none"
            placeholder="Provide context regarding performance acts or seat allocation requirements..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Cover Art Assets Configuration Mapping */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Cover Graphic Image Asset URL</label>
          <input
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors font-mono text-xs"
            placeholder="/images/banner.png"
            value={form.image_url}
            onChange={(e) => {
              setImgValid(true); 
              setForm({ ...form, image_url: e.target.value });
            }}
          />
          {form.image_url && (
            <div className="mt-2 text-xs text-gray-400 flex items-center gap-3 bg-slate-950/40 p-2 rounded border border-slate-800 w-fit max-w-full">
              <span className="font-medium shrink-0">Live Preview:</span>
              {imgValid ? (
                <img 
                  src={form.image_url} 
                  alt="Event Banner Preview" 
                  className="h-12 w-20 object-cover rounded border border-slate-800 shadow" 
                  onError={() => setImgValid(false)} 
                />
              ) : (
                <span className="text-amber-400 flex items-center gap-1.5 text-xs italic">
                  <FiImage /> Image path typing or resource currently unreachable...
                </span>
              )}
            </div>
          )}
        </div>

        {/* Listing Status Flag Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Public Availability Status Flag</label>
          <select
            className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-purple-500 rounded text-white text-sm outline-none transition-colors"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Available">Available</option>
            <option value="Selling Fast">Selling Fast</option>
            <option value="Sold Out">Sold Out</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Ticket Tier Matrices Context Fields */}
        <div className="border border-slate-800 p-4 rounded-xl space-y-4 bg-slate-950/40">
          <div>
            <h2 className="text-white font-bold text-sm tracking-wide">Ticket Seating Tiers & Pricing Models</h2>
            <p className="text-xs text-gray-400">Append multiple custom tiers or clear existing allocations below.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded outline-none"
              placeholder="Tier Name (e.g., VIP Front)"
              value={tier.name}
              onChange={(e) => setTier({ ...tier, name: e.target.value })}
            />

            <input
              type="number"
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded outline-none"
              placeholder="Ticket Price ($)"
              value={tier.price}
              onChange={(e) => setTier({ ...tier, price: e.target.value })}
            />

            <input
              type="number"
              className="p-2.5 bg-slate-950 border border-slate-800 text-white text-sm rounded outline-none"
              placeholder="Total Seats Capacity"
              value={tier.total_quantity}
              onChange={(e) => setTier({ ...tier, total_quantity: e.target.value })}
            />
          </div>

          <button
            type="button"
            onClick={addTier}
            className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-bold transition-colors uppercase tracking-wider"
          >
            <FiPlus className="text-sm" /> Add Tier Definition
          </button>

          {/* Active Tiers Render Table */}
          <div className="space-y-2 mt-2">
            {form.tiers && form.tiers.length > 0 ? (
              form.tiers.map((t: any, index: number) => (
                <div
                  key={index}
                  className="flex justify-between items-center bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-gray-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <span className="font-bold text-purple-300">{t.name}</span>
                    <span className="text-gray-400 text-xs">
                      Price: <strong className="text-gray-200">${Number(t.price).toFixed(2)}</strong>
                    </span>
                    <span className="text-gray-400 text-xs">
                      Capacity: <strong className="text-gray-200">{t.total_quantity ?? t.quantity} seats</strong>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeTier(index)}
                    className="text-red-400 hover:text-red-500 p-1 transition-colors"
                    title="Remove Tier"
                  >
                    <FiTrash />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-xs text-center text-gray-500 py-3 italic bg-slate-950/10 border border-dashed border-slate-800 rounded-lg">
                No custom ticket structures configured yet. Fill input parameters above to commit.
              </div>
            )}
          </div>
        </div>

        {/* Submit Execution Button Container */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white p-3.5 rounded-lg text-sm font-bold tracking-wide transition-colors shadow-lg uppercase"
        >
          <FiSave className="text-base" />
          {loading ? "Committing Updates..." : "Save Configuration & Update Event"}
        </button>
      </form>
    </div>
  );
}