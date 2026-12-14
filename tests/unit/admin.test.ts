import { describe, it, expect } from "vitest";
import { buildCsv, escapeCsvCell } from "@/backend/admin/csv";
import { isLeadOverdue } from "@/backend/admin/labels";

describe("Admin dashboard helpers", () => {
  it("neutralizes spreadsheet formula injection in CSV export", () => {
    expect(escapeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(escapeCsvCell("+1234")).toBe(`"'+1234"`);
    expect(escapeCsvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(escapeCsvCell('Ramesh "Kumar"')).toBe(`"Ramesh ""Kumar"""`);

    const csv = buildCsv(["Name", "Note"], [["=1+1", "safe"]]);
    expect(csv).toBe(`"Name","Note"\r\n"'=1+1","safe"`);
  });

  it("flags leads as overdue only when status is new and older than 2 hours", () => {
    const now = new Date("2026-12-13T10:00:00.000Z").getTime();
    const threeHoursAgo = "2026-12-13T07:00:00.000Z";
    const oneHourAgo = "2026-12-13T09:00:00.000Z";

    expect(isLeadOverdue("new", threeHoursAgo, now)).toBe(true);
    expect(isLeadOverdue("new", oneHourAgo, now)).toBe(false);
    expect(isLeadOverdue("contacted", threeHoursAgo, now)).toBe(false);
  });
});
