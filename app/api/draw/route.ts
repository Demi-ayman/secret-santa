import { NextRequest, NextResponse } from "next/server";
import { findParticipant } from "../../../lib/names";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const { giver } = await request.json();
    if (typeof giver !== "string" || !findParticipant(giver.trim())) return NextResponse.json({ error: "Unknown participant." }, { status: 400 });
    const { data, error } = await supabaseAdmin().rpc("draw_secret_santa", { giver_name: giver.trim() });
    if (error) {
      console.error("Supabase draw failed:", error.message, error.code, error.details);
      return NextResponse.json({ error: "The draw could not be completed. Check the server terminal for the Supabase error." }, { status: 500 });
    }
    return NextResponse.json({ receiver: data as string });
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
}
