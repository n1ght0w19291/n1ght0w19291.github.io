export type Certification = {
  category: string;
  name: string;
  abbr?: string;
  result:
    | { kind: "pass"; label: string }
    | { kind: "score"; value: string; max?: string; unit?: string };
  date?: { iso: string; label: string; prefix: string };
  detail?: string;
};

export const certifications: Certification[] = [
  {
    category: "資訊安全",
    abbr: "iPAS",
    name: "資訊安全工程師能力鑑定（初級）",
    result: { kind: "pass", label: "通過" },
    date: { iso: "2026-10-31", label: "2026.10.31", prefix: "測驗日期" },
  },
  {
    category: "程式設計",
    abbr: "CPE",
    name: "大學程式能力檢定",
    result: { kind: "score", value: "4", max: "7", unit: "題" },
    date: { iso: "2025-05-20", label: "2025.05.20", prefix: "測驗日期" },
    detail: "專業級・C/C++・排名 101 / 2515（前 4%）",
  },
  {
    category: "語言能力",
    abbr: "TOEIC",
    name: "多益",
    result: { kind: "score", value: "855", max: "990", unit: "分" },
    date: { iso: "2026-08-30", label: "2026.08.30", prefix: "測驗日期" },
    detail: "聽力 450・閱讀 405",
  },
];
