"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Link2,
  Clock3,
  Copy,
  Check,
  ArrowUpRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";

export default function Home() {
  const [url, setURL] = useState("");
  const [ttl, setTTL] = useState("");
  const [shortenedURL, setShortenedURL] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleFetchShortendURL = async () => {
    if (!url || loading) return;

    setLoading(true);
    setError("");
    setShortenedURL("");

    try {
      const res = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          longURL: url,
          ttl: ttl ? parseInt(ttl) : 3600,
        }),
      });

      const raw = await res.text();

      if (!res.ok) {
        throw new Error(
          raw || `Request failed with status ${res.status}`
        );
      }
      if (!raw) {
        throw new Error("Server returned an empty response.");
      }

      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!data?.shortened) {
        throw new Error("Response did not include a shortened URL.");
      }

      setShortenedURL(data.shortened);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong while shortening the URL.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shortenedURL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleFetchShortendURL();
  };

  return (
    <main className="relative min-h-screen bg-[#050a0c] flex items-center justify-center px-5 py-12 font-mono">
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, #2dd4ea 0px, #2dd4ea 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 35%, rgba(45,212,234,0.08), transparent 60%)",
        }}
      />

      {/* Card */}
      <div className="relative z-10 w-full max-w-xl border border-[#1c5b6b] bg-[#070f12] shadow-[0_0_60px_-15px_rgba(45,212,234,0.2)]">
        <div className="p-8 sm:p-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#2dd4ea]">
            URL Shortener
          </h1>
          <p className="mt-2 text-sm text-[#7fc4d4]">
            compress long links into short, trackable ones
          </p>

          <div className="mt-9 space-y-5">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#7fc4d4]">
                <Link2 className="h-3.5 w-3.5" />
                --url
              </label>
              <div className="flex items-center border border-[#1c5b6b] bg-[#050a0c] px-3.5 py-3 transition focus-within:border-[#2dd4ea] focus-within:shadow-[0_0_0_1px_#2dd4ea,0_0_20px_-4px_rgba(45,212,234,0.6)]">
                <span className="mr-2 text-[#3a7c8c]">&gt;</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setURL(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="https://example.com/very/long/url"
                  className="w-full bg-transparent text-[#eafbff] placeholder:text-[#2f5e6b] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#7fc4d4]">
                <Clock3 className="h-3.5 w-3.5" />
                --ttl (seconds)
              </label>
              <div className="flex items-center border border-[#1c5b6b] bg-[#050a0c] px-3.5 py-3 transition focus-within:border-[#2dd4ea] focus-within:shadow-[0_0_0_1px_#2dd4ea,0_0_20px_-4px_rgba(45,212,234,0.6)]">
                <span className="mr-2 text-[#3a7c8c]">&gt;</span>
                <input
                  type="number"
                  value={ttl}
                  onChange={(e) => setTTL(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="3600"
                  className="w-full bg-transparent text-[#eafbff] placeholder:text-[#2f5e6b] outline-none"
                />
              </div>
              <p className="mt-1.5 text-xs text-[#3a7c8c]">
                default: <span className="text-[#7fc4d4]">3600s (1 hour)</span>
              </p>
            </div>

            <button
              disabled={!url || loading}
              onClick={handleFetchShortendURL}
              className="group flex w-full items-center justify-center gap-2 border border-[#2dd4ea] bg-[#2dd4ea] py-3.5 font-semibold tracking-wide text-[#050a0c] transition-colors hover:bg-transparent hover:text-[#2dd4ea] disabled:cursor-not-allowed disabled:border-[#1c5b6b] disabled:bg-transparent disabled:text-[#3a7c8c]"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  running...
                </>
              ) : (
                <>[ ENTER ] shorten url</>
              )}
            </button>
          </div>

          {error ? (
            <div className="mt-6 flex items-start gap-2.5 border border-[#7a2c2c] bg-[#1a0a0a] px-4 py-3 text-sm text-[#ff9d9d]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          {shortenedURL ? (
            <div className="mt-8 border border-[#2dd4ea] bg-[#0a1a1e] p-5 shadow-[0_0_40px_-12px_rgba(45,212,234,0.6)]">
              <div className="flex items-center gap-2 text-[#2dd4ea]">
                <Check className="h-4 w-4" />
                <span className="text-xs uppercase tracking-wider">
                  link created — exit code 0
                </span>
              </div>

              <div className="mt-4 border border-[#1c5b6b] bg-[#050a0c] p-4">
                <Link
                  href={shortenedURL}
                  target="_blank"
                  className="block break-all text-xl sm:text-2xl font-bold text-[#2dd4ea] underline decoration-[#1c5b6b] underline-offset-4 hover:decoration-[#2dd4ea]"
                >
                  {shortenedURL}
                </Link>

                <div className="mt-4 flex gap-2 text-xs">
                  <button
                    onClick={handleCopy}
                    className="flex flex-1 items-center justify-center gap-1.5 border border-[#1c5b6b] py-2.5 text-[#eafbff] transition hover:border-[#2dd4ea] hover:text-[#2dd4ea]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> [c] copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> [c] copy
                      </>
                    )}
                  </button>

                  <Link
                    href={shortenedURL}
                    target="_blank"
                    className="flex flex-1 items-center justify-center gap-1.5 border border-[#1c5b6b] py-2.5 text-[#eafbff] transition hover:border-[#2dd4ea] hover:text-[#2dd4ea]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" /> [o] open
                  </Link>
                </div>
              </div>
            </div>
          ) : !error ? (
            <div className="mt-8 border border-dashed border-[#1c5b6b] p-6 text-center text-[#3a7c8c]">
              <span className="text-xs">
                your shortened link will appear here
              </span>
            </div>
          ) : null}

          <div className="mt-9 border-t border-[#123540] pt-5 text-center text-[10px] uppercase tracking-[0.2em] text-[#3a7c8c]">
            next.js &middot; redis
          </div>
        </div>
      </div>
    </main>
  );
}