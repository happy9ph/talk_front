import { NextResponse } from "next/server";
import { relayDonation } from "@/lib/api/donations";

export const maxDuration = 60;

export async function GET(_req: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  if (!/^[0-9a-f-]{36}$/.test(reference)) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return relayDonation(`/status/${reference}`);
}
