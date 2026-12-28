import { relayDonation } from "@/lib/api/donations";

export const maxDuration = 60;

export async function POST(req: Request) {
  return relayDonation("/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: await req.text() });
}
