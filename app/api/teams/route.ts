import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "../../../lib/supabase-admin";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Enter a team code." }, { status: 400 });
  const { data, error } = await supabaseAdmin().rpc("get_secret_santa_team", { team_code: code });
  if (error || !data?.[0]) return NextResponse.json({ error: "Team not found. Check the code and try again." }, { status: 404 });
  return NextResponse.json(data[0]);
}

export async function POST(request: NextRequest) {
  try {
    const { teamName, names } = await request.json();
    const cleanNames = Array.isArray(names) ? names.map((n) => String(n).trim()).filter(Boolean) : [];
    if (typeof teamName !== "string" || !teamName.trim() || cleanNames.length < 2) {
      return NextResponse.json({ error: "Add a team name and at least two friends." }, { status: 400 });
    }
    if (new Set(cleanNames.map((n) => n.toLowerCase())).size !== cleanNames.length) {
      return NextResponse.json({ error: "Each friend needs a different name." }, { status: 400 });
    }
    const { data, error } = await supabaseAdmin().rpc("create_secret_santa_team", { team_name: teamName.trim(), member_names: cleanNames });
    if (error) throw error;
    return NextResponse.json({ code: data as string });
  } catch (error) {
    console.error("Team creation failed", error);
    return NextResponse.json({ error: "Could not create the team. Please try again." }, { status: 500 });
  }
}
