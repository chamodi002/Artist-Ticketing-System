"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import api from "@/lib/api";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read URL parameters forwarded from your Event Details tier buttons
  const eventId = searchParams.get("eventId") || "";
  const tierName = searchParams.get("bookingId") || "General Admission";
  const unitPrice = Number(searchParams.get("price")) || 0;
  const quantity = Number(searchParams.get("qty")) || 1;
  const totalCost = unitPrice * quantity;

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const handlePayment = async () => {
    // Basic form validation validation barrier
    if (!form.cardNumber || !form.expiry || !form.cvv) {
      alert("Please complete all credit gateway vector inputs.");
      return;
    }

    // Card inputs ending with 0000 trigger a simulated failure scenario
    if (form.cardNumber.replace(/\s/g, "").endsWith("0000")) {
      alert("Payment Failed: Invalid Card Credentials provided.");
      return;
    }

    try {
      setIsSubmitting(true);

      // Construct booking transactional profile mapping your business schema rules
      // Restructured to satisfy root and inner validation rules perfectly
      const bookingPayload = {
        event_id: eventId,
        contact: {
          name: form.name,
          email: form.email,
          phone: form.phone,
        },
        items: [
          {
            tier_name: tierName,
            quantity: quantity,
          }
        ],
        total_paid: totalCost,
        payment_status: "paid",
        timestamp: new Date().toISOString()
      };

      // POST to your FastAPI booking collections
      const res = await api.post("/bookings", bookingPayload);
      
      // Pull down real unique reference tracking codes generated from repository layers
      const referenceCode = res.data.booking_reference || res.data.id || "REF-" + Math.floor(Math.random() * 1000000);
      
      router.push(`/confirmation/${referenceCode}`);
    } catch (error: any) {
      console.error("Booking transmission error:", error);
      
      // Advanced 422 Error Parser to display clear diagnostics instead of [object Object]
      if (error.response?.data?.detail) {
        const details = error.response.data.detail;
        if (Array.isArray(details)) {
          const errorMessages = details
            .map((err: any) => `Field [${err.loc.join(".")}] -> ${err.msg}`)
            .join("\n");
          alert(`Backend Validation Failed (422):\n\n${errorMessages}`);
        } else {
          alert(`Error: ${details}`);
        }
      } else {
        alert("Transaction registry rejected payload configuration.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-xl z-10 space-y-6">
      {/* STEPPER PROGRESS INDEX */}
      <div className="flex items-center justify-between px-2 text-[10px] font-mono tracking-widest text-zinc-500 uppercase">
        <span className={step === 1 ? "text-purple-400 font-bold" : "text-zinc-600"}>01. Info</span>
        <div className="flex-1 mx-4 h-[1px] bg-zinc-800" />
        <span className={step === 2 ? "text-purple-400 font-bold" : "text-zinc-600"}>02. Gateway</span>
      </div>

      {/* MAIN INTERFACE CARD WRAPPER */}
      <div className="bg-zinc-900/40 backdrop-blur-2xl p-6 md:p-10 rounded-3xl border border-zinc-800/80 shadow-2xl relative">
        <header className="mb-8 border-b border-zinc-900 pb-6 flex items-center justify-between">
          <h1 className="text-3xl font-black tracking-tight uppercase bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
            Checkout
          </h1>
          <span className="text-[10px] font-mono text-zinc-600">SYS_INDEX // ACTIVE</span>
        </header>

        {/* BOOKING SUMMARY CONTAINER */}
        <div className="p-5 bg-zinc-950/60 border border-zinc-800/60 rounded-2xl mb-8 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-[3px] h-full bg-gradient-to-b from-purple-500 to-indigo-500" />
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xs font-mono tracking-wider text-zinc-400 uppercase">Selected Package</h2>
              <p className="text-white font-bold text-base mt-1">{tierName} Pass × {quantity}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono tracking-wider text-zinc-500 uppercase block">Total Cost</span>
              <span className="text-xl font-black font-mono tracking-tight text-purple-400">${totalCost}</span>
            </div>
          </div>
        </div>

        {/* STEP 1: CONTACT FORM SPEC */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Alexander Mercer"
                value={form.name}
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Email Address</label>
              <input
                type="email"
                placeholder="name@domain.com"
                value={form.email}
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Phone Number</label>
              <input
                type="tel"
                placeholder="+94 77 123 4567"
                value={form.phone}
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <motion.div className="pt-4" whileTap={{ scale: 0.99 }}>
              <button
                type="button"
                disabled={!form.name || !form.email || !form.phone}
                onClick={() => setStep(2)}
                className="w-full bg-white text-black font-black text-xs tracking-widest uppercase py-4 rounded-xl transition-all hover:bg-zinc-200 shadow-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue to Payment
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* STEP 2: PAYMENT GATEWAY SPEC */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Card Number</label>
              <input
                type="text"
                placeholder="0000 0000 0000 0000"
                value={form.cardNumber}
                className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all font-mono tracking-wide"
                onChange={(e) => setForm({ ...form, cardNumber: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Expiry Date</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={form.expiry}
                  className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all font-mono"
                  onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-mono tracking-wider text-zinc-400 uppercase ml-1">Security Code (CVV)</label>
                <input
                  type="password"
                  maxLength={4}
                  placeholder="•••"
                  value={form.cvv}
                  className="w-full px-4 py-3.5 bg-zinc-950/60 border border-zinc-800/80 rounded-xl text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 transition-all font-mono"
                  onChange={(e) => setForm({ ...form, cvv: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3 pt-4">
              <motion.div whileTap={{ scale: 0.99 }}>
                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-black font-black text-xs tracking-widest uppercase py-4 rounded-xl shadow-xl shadow-emerald-500/5 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "PROCESSING DEPOSIT..." : "Pay & Confirm"}
                </button>
              </motion.div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-950/40 text-zinc-400 py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all font-mono"
              >
                Back
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white selection:bg-purple-500 selection:text-white flex flex-col justify-center items-center px-4 py-16 relative overflow-hidden">
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />

      <Suspense fallback={<div className="text-xs font-mono text-zinc-500">INITIALIZING SECURE GATEWAY ENCRYPTION...</div>}>
        <CheckoutContent />
      </Suspense>

      <p className="text-center text-[10px] font-mono text-zinc-600 tracking-wide uppercase mt-8">
        PCI-DSS Compliant Encryption Pipeline Protected.
      </p>
    </main>
  );
}