import { NextRequest, NextResponse } from "next/server";
import { findParticipant } from "../../../lib/names";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function GET(request: NextRequest) {
  const giver = request.nextUrl.searchParams.get("giver")?.trim() ?? "";
  if (!findParticipant(giver)) return NextResponse.json({ error: "Unknown participant." }, { status: 400 });
  const { data, error } = await supabaseAdmin().from("draws").select("receiver").eq("giver", giver).maybeSingle();
  if (error) {
    // Kept in the server terminal only: helpful for setup, never exposed to guests.
    console.error("Supabase result lookup failed:", error.message, error.code, error.details);
    return NextResponse.json({ error: "Could not check the draw. Check the server terminal for the Supabase error." }, { status: 500 });
  }
  return NextResponse.json({ receiver: data?.receiver ?? null });
}
