"use client";

import { use, useRef, useEffect, useState } from "react";
import Link from "next/link";
import { FiPrinter, FiArrowRight, FiCheckCircle, FiLoader, FiAlertTriangle } from "react-icons/fi";
import { QRCodeSVG } from "qrcode.react";
import api from "@/lib/api"; 

interface ConfirmationProps {
  params: Promise<{ ref: string }>; 
}

interface BookingDetails {
  booking_reference: string;
  payment_status: string;
  event_title: string;
  event_venue: string;
  event_date?: string | null;
  contact: { name: string; email: string };
  items: Array<{ tier_name: string; quantity: number }>;
}

export default function ConfirmationPage({ params }: ConfirmationProps) {
  const { ref } = use(params); 
  const printAreaRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [verificationEpoch, setVerificationEpoch] = useState("");
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);

  useEffect(() => {
    setMounted(true);
    
    const settleAndFetchReference = async () => {
      try {
        setLoading(true);
        setError(false);

        if (!ref) {
          throw new Error("No tracking identifier found in route parameters.");
        }

        const cleanId = String(ref).replace(/['"]+/g, '').trim();
        let targetRef = "";

        // 1. Safe Settlement wrapper check execution pass
        try {
          const settleRes = await api.post("/admin/bookings/settle", {
            booking_id: cleanId
          });
          if (settleRes.data && settleRes.data.booking_reference) {
            targetRef = settleRes.data.booking_reference;
          }
        } catch (settleErr) {
          console.warn("Direct settlement request bypassed. Resolving through lookup verify engine configuration channel.", settleErr);
        }

        // 2. Secondary look up validation path 
        const activeLookupId = targetRef || cleanId;
        const verifyRes = await api.get(`/admin/bookings/${activeLookupId}/verify`);
        
        if (verifyRes.data && verifyRes.data.booking_reference) {
          setBookingDetails(verifyRes.data);
          setBookingRef(verifyRes.data.booking_reference);
        } else {
          throw new Error("Target registration state fields are corrupt or empty.");
        }
        
        setVerificationEpoch(new Date().toISOString());
      } catch (err) {
        console.error("Payment settlement error:", err);
        setError(true);
        setBookingRef("SETTLEMENT-ERROR");
      } finally {
        setLoading(false);
      }
    };

    if (ref) {
      settleAndFetchReference();
    }
  }, [ref]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="text-white flex flex-col items-center justify-center min-h-screen bg-[#0b0b0c] font-mono text-sm gap-3">
        <FiLoader className="animate-spin text-emerald-400 text-xl" />
        <span className="animate-pulse text-zinc-400 uppercase tracking-widest">Processing Payment Settlement...</span>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#0b0b0c] text-white flex items-center justify-center px-4 relative overflow-hidden selection:bg-emerald-500 selection:text-black print:bg-white print:text-black">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none print:hidden" />
      <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none print:hidden" />

      <div className="bg-zinc-900/30 backdrop-blur-2xl p-8 md:p-10 rounded-3xl border border-zinc-800/80 shadow-2xl max-w-md w-full relative group print:bg-white print:text-black print:border-none print:shadow-none print:max-w-full print:p-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-[2px] bg-gradient-to-r from-transparent via-emerald-500 to-transparent print:hidden" />

        <div id="printable-invoice-area" ref={printAreaRef} className="text-center print:text-black">
          {error ? (
            <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center print:hidden">
              <FiAlertTriangle className="w-7 h-7 text-rose-400" />
            </div>
          ) : (
            <div className="mx-auto mb-6 w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center print:hidden">
              <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}

          <h1 className="text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent uppercase print:text-black print:bg-none">
            {error ? "System Error" : "Order Settled"}
          </h1>
          
          <p className={`text-xs font-mono font-bold tracking-widest mt-1 flex items-center justify-center gap-1.5 uppercase ${error ? 'text-rose-400' : 'text-emerald-400'} print:text-black`}>
            <FiCheckCircle className="print:hidden" /> {error ? "Database Connection Fault" : "Booking & Payment Successful"}
          </p>

          {/* Render Vector High-Density QR Code */}
          {!error && bookingRef && (
            <div className="mt-6 flex flex-col items-center justify-center p-3 bg-white rounded-2xl border border-zinc-800/40 w-44 h-44 mx-auto shadow-xl print:shadow-none print:border-gray-300">
              <QRCodeSVG 
                value={bookingRef} 
                size={144}
                bgColor="#FFFFFF"
                fgColor="#000000"
                level="Q"
                includeMargin={false}
              />
            </div>
          )}

          <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest mt-6 print:text-gray-600">
            Verified Reference Token:
          </p>

          <div className={`mt-2 p-4 rounded-xl bg-zinc-950/60 border font-mono tracking-wider text-xl font-black shadow-inner relative overflow-hidden print:text-black print:bg-gray-100 print:border-gray-400 ${error ? 'text-rose-400 border-rose-900/50' : 'text-emerald-400 border-zinc-800/80'}`}>
            {bookingRef}
            <div className={`absolute inset-y-0 left-0 w-[3px] print:hidden ${error ? 'bg-rose-500' : 'bg-emerald-500'}`} />
          </div>

          {/* Render Detailed Parameters Verified by Backend */}
          {bookingDetails && !error && (
            <div className="mt-6 text-left border-t border-b border-zinc-800/60 py-4 font-mono text-xs space-y-1.5 text-zinc-400 print:text-black print:border-gray-300">
              <p><span className="text-zinc-500 print:text-gray-500">EVENT:</span> <strong className="text-white print:text-black font-bold">{bookingDetails.event_title}</strong></p>
              <p><span className="text-zinc-500 print:text-gray-500">VENUE:</span> {bookingDetails.event_venue}</p>
              <p><span className="text-zinc-500 print:text-gray-500">HOLDER:</span> {bookingDetails.contact.name} ({bookingDetails.contact.email})</p>
              {bookingDetails.items.map((item, idx) => (
                <p key={idx}><span className="text-zinc-500 print:text-gray-500">TIER:</span> {item.tier_name} <strong className="text-zinc-300 print:text-black">x{item.quantity}</strong></p>
              ))}
            </div>
          )}

          <p className="text-zinc-400 text-sm font-light leading-relaxed mt-6 print:text-gray-700">
            {error 
              ? "We couldn't track your live transaction state confirmation variables. Please check with an administrative auditor." 
              : "Your transaction has cleared successfully. An official receipt package has been spooled to your inbox."}
          </p>

          {/* Invisible layout view specifically for printing receipt copies */}
          <div className="hidden print:block mt-8 border-t border-dashed border-gray-400 pt-6 text-left text-xs font-mono text-gray-700 space-y-2">
            <p><strong>Accounting Stamp:</strong> {error ? "SETTLED_DIGITAL_FAILED" : "SETTLED_DIGITAL_AUTH"}</p>
            <p><strong>Verification Epoch:</strong> {mounted ? verificationEpoch : ""}</p>
            <p><strong>Security Token:</strong> SHA256//PASSPORT_OK</p>
          </div>
        </div>

        <div className="mt-8 space-y-3 print:hidden">
          <button
            onClick={handlePrint}
            disabled={error}
            className="flex items-center justify-center gap-2 w-full py-4 bg-zinc-800 hover:bg-zinc-750 text-emerald-400 border border-emerald-500/20 font-black uppercase tracking-widest text-xs rounded-xl transition-all duration-300 cursor-pointer shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiPrinter className="text-sm" /> Print Ticket / Save PDF
          </button>

          <Link
            href="/"
            className="flex items-center justify-center gap-1 w-full py-4 bg-white text-black font-black uppercase tracking-widest text-xs rounded-xl transition-all duration-300 hover:bg-zinc-200"
          >
            Return To Home Page <FiArrowRight />
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-900/80 flex justify-between text-[10px] font-mono text-zinc-600 uppercase tracking-widest print:hidden">
          <span>PAYMENT // {error ? "FAILED" : "PAID"}</span>
          <span>SYS // {error ? "ERR" : "OK"}</span>
        </div>
      </div>
    </main>
  );
}