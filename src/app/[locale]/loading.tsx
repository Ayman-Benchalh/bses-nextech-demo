import React from "react";

export default function LoadingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-8 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-[#121826]" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-96 rounded-2xl border border-[#2A3447] bg-[#121826]"
          />
        ))}
      </div>
    </div>
  );
}
