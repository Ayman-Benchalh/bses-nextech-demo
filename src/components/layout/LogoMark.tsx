import React from "react";

export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#121826" stroke="#2A3447" strokeWidth="1.5" />
      <path
        d="M8 22V10L16 18L24 10V22"
        stroke="url(#ntLogoGrad)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="10" r="2" fill="#65D9F5" />
      <defs>
        <linearGradient id="ntLogoGrad" x1="8" y1="10" x2="24" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#65D9F5" />
          <stop offset="0.5" stopColor="#397BFF" />
          <stop offset="1" stopColor="#9D87FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}
