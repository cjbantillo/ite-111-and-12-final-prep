import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/server";
import { STATE_LABEL, getResults } from "@/lib/results";

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  // Quote everything and neutralise spreadsheet formulas.
  const safe = /^[=+\-@]/.test(s) && !/^-?\d/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin" || session.mustChange) return new NextResponse("Forbidden", { status: 403 });

  const section = req.nextUrl.searchParams.get("section") || undefined;
  const { rows } = await getResults(section);
  const header = ["ID number", "Last name", "First name", "Middle name", "Section", "Course", "Status", "Written (100)", "Coding (200)", "Total (300)", "Percent", "Grade", "Attempts used", "Best attempt submitted at", "Times left exam page (all attempts)", "Auto-submitted reasons"];
  const lines = rows.map((r) =>
    [
      r.student.id_number,
      r.student.last_name,
      r.student.first_name,
      r.student.middle_name,
      r.student.section_code,
      r.section?.course,
      STATE_LABEL[r.state],
      r.written,
      r.coding,
      r.total,
      r.total === null ? null : ((r.total / 300) * 100).toFixed(1),
      r.grade,
      r.attempts.length,
      r.best?.submitted_at,
      r.attempts.length ? r.leaves : null,
      r.attempts.map((a) => a.auto_submit_reason).filter(Boolean).join("; "),
    ]
      .map(cell)
      .join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="mock-exam-results${section ? "-" + section : ""}.csv"`,
      "cache-control": "no-store",
    },
  });
}
