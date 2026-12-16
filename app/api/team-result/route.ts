import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  const giver = request.nextUrl.searchParams.get("giver")?.trim();
  if (!code || !giver) return NextResponse.json({ error: "Missing team or name." }, { status: 400 });
  const { data, error } = await supabaseAdmin().rpc("get_team_draw_result", { team_code: code, giver_name: giver });
  if (error) return NextResponse.json({ error: "Could not check the draw." }, { status: 500 });
  return NextResponse.json({ receiver: data as string | null });
}
