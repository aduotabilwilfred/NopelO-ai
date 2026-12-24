import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { loadCatalog } from "@/lib/content";
import { loadProblems } from "@/lib/problems";

/** "Pick one for me": a problem the learner has not solved (any problem for a visitor), chosen at random. */
export async function GET(request: Request) {
  const session = await auth();
  // Capstone steps only make sense in order, so they are never picked.
  const capstones = new Set((await loadCatalog()).filter((t) => t.kind === "capstone").map((t) => t.id));
  const all = (await loadProblems(session?.user.id ?? null)).filter((p) => !capstones.has(p.track));
  const open = all.filter((p) => p.status !== "solved");
  const pool = open.length > 0 ? open : all;
  const url = new URL("/problems", request.url);
  if (pool.length > 0) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return NextResponse.redirect(new URL(`/learn/${pick.track}/${pick.concept}`, request.url));
  }
  return NextResponse.redirect(url);
}
