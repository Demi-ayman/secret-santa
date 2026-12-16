import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const { code, giver } = await request.json();
    const { data, error } = await supabaseAdmin().rpc("draw_team_secret_santa", { team_code: String(code).trim().toUpperCase(), giver_name: String(giver).trim() });
    if (error) throw error;
    return NextResponse.json({ receiver: data as string });
  } catch (error) {
    console.error("Team draw failed", error);
    return NextResponse.json({ error: "Could not complete the draw. Please try again." }, { status: 500 });
  }
}
