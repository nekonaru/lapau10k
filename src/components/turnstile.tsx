"use client";

import Script from "next/script";
import { turnstileSiteKey } from "@/lib/env";

export function Turnstile() {
  if (!turnstileSiteKey) return null;
  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        async
        defer
      />
      <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="light" />
    </>
  );
}
