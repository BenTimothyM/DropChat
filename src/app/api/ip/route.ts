/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Returns the caller's public IP, used as the LAN room identifier.
 * Devices behind the same router share the same public IP, so they
 * land in the same room. Falls back to 127.0.0.1 in local development.
 */
export async function GET(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");

  let ip = "127.0.0.1";
  if (forwarded) {
    ip = forwarded.split(",")[0].trim();
  } else if (realIp) {
    ip = realIp.trim();
  }

  return NextResponse.json(
    { ip },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
