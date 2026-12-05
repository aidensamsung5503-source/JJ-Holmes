"use client";

import { MessageCircle, Phone } from "lucide-react";

export function FloatingWhatsApp() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5 print:hidden">
      <a
        href="https://wa.me/27697823969"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with JJ Holmes on WhatsApp"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_24px_-10px_rgba(0,0,0,0.45)] transition-transform hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background opacity-0 transition-opacity group-hover:opacity-100 sm:block">
          WhatsApp us
        </span>
      </a>
      <a
        href="tel:+27697823969"
        aria-label="Call JJ Holmes on 069 782 3969"
        className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_12px_24px_-10px_rgba(0,0,0,0.45)] transition-transform hover:scale-105"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
        <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 text-xs font-medium text-background opacity-0 transition-opacity group-hover:opacity-100 sm:block">
          Call 069 782 3969
        </span>
      </a>
    </div>
  );
}
