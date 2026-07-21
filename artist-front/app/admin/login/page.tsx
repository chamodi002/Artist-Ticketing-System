"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api"; 
import { FiUser, FiLock } from "react-icons/fi"; 

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {

      const res = await api.post("/admin/login", {
        username,
        password,
      });

      // Save JWT token to localStorage
      localStorage.setItem("adminToken", res.data.access_token);

      // Redirect to admin dashboard
      router.push("/admin");
    } catch (err: any) {
      setError(
        err?.response?.data?.detail ||
          "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-zinc-950 px-6 antialiased select-none">
      
      {/* Centered, balanced, borderless content wrapper */}
      <div className="w-full max-w-sm flex flex-col justify-center">
        
        {/* Editorial Minimalist Header */}
        <header className="text-center mb-10">
          <h1 className="text-2xl font-light tracking-widest text-zinc-100 font-sans uppercase">
            Admin Login
          </h1>
          <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500 mt-2 font-mono">
            Artist Website Dashboard
          </p>
        </header>

        <form
          onSubmit={handleLogin}
          className="space-y-6"
        >
          {/* Username Element (Changed from Email) */}
          <div className="space-y-1.5 group">
            <label className="text-[11px] uppercase tracking-widest text-zinc-500 font-medium transition-colors duration-300 group-focus-within:text-zinc-300">
              Username
            </label>

            <div className="flex items-center bg-zinc-900/40 border border-zinc-800/80 rounded-lg px-3.5 transition-all duration-300 focus-within:border-zinc-500 focus-within:bg-zinc-900/80">
              <FiUser className="text-zinc-600 text-sm transition-colors duration-300 group-focus-within:text-zinc-400" />
              <input
                type="text"
                placeholder="admin"
                className="w-full bg-transparent outline-none text-zinc-200 placeholder-zinc-700 p-3 text-sm font-light tracking-wide"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Element */}
          <div className="space-y-1.5 group">
            <label className="text-[11px] uppercase tracking-widest text-zinc-500 font-medium transition-colors duration-300 group-focus-within:text-zinc-300">
              Password
            </label>

            <div className="flex items-center bg-zinc-900/40 border border-zinc-800/80 rounded-lg px-3.5 transition-all duration-300 focus-within:border-zinc-500 focus-within:bg-zinc-900/80">
              <FiLock className="text-zinc-600 text-sm transition-colors duration-300 group-focus-within:text-zinc-400" />
              <input
                type="password"
                placeholder="********"
                className="w-full bg-transparent outline-none text-zinc-200 placeholder-zinc-700 p-3 text-sm font-light tracking-wide"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Error Message Layout */}
          {error && (
            <div className="bg-red-950/10 border border-red-900/30 rounded-lg p-3.5 text-xs tracking-wide text-red-400 font-light flex items-center gap-2.5">
              <span className="w-1 h-1 rounded-full bg-red-500 shrink-0" />
              <p className="flex-1">{error}</p>
            </div>
          )}

          {/* Clean, Decisive Flat Action Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-zinc-100 hover:bg-white disabled:bg-zinc-800 disabled:text-zinc-600 transition-all duration-300 rounded-lg py-3.5 font-medium text-xs uppercase tracking-[0.2em] text-zinc-950 active:scale-[0.99]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-3 w-3 text-zinc-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Verifying Credentials</span>
                </span>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </form>

      </div>
    </main>
  );
}