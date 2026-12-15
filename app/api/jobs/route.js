// app/api/jobs/route.js
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { location, keyword } = await request.json();
    const apiKey = process.env.JOOBLE_API_KEY;
    const url = `https://jooble.org/api/${apiKey}`;

    let searchLoc = location || "Sapporo";
    if (searchLoc.includes("札幌")) searchLoc = "Sapporo, Japan";
    else if (searchLoc.includes("東京")) searchLoc = "Tokyo, Japan";
    else if (searchLoc.includes("大阪")) searchLoc = "Osaka, Japan";
    else if (searchLoc === "日本") searchLoc = "Japan";

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keywords: keyword === "アルバイト" ? "" : keyword,
        location: searchLoc,
      }),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Server API Error:", error);
    return NextResponse.json({ jobs: [] }, { status: 500 });
  }
}