import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/config";

/** Relais vers l'API : le telephone du donateur ne parle qu'a ce site, jamais directement a l'hebergeur de l'API. */
export async function relayDonation(path: string, init: RequestInit = {}): Promise<NextResponse> {
  if (!API_BASE_URL) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  try {
    // L'API gratuite peut mettre pres d'une minute a se reveiller.
    const res = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/api/v1/donations${path}`, { ...init, cache: "no-store", signal: AbortSignal.timeout(55_000) });
    return NextResponse.json(await res.json(), { status: res.status });
  } catch (e) {
    console.error("API de dons injoignable", e);
    return NextResponse.json({ error: "unavailable" }, { status: 502 });
  }
}
