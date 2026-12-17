export type Item = {
  text: string;
  href?: string;
  date?: string;
  children?: string[];
};

export const groups: { label: string; items: Item[] }[] = [
  {
    "label": "實習",
    "items": [
      {
        "text": "QNAP 儲存產品研發中心 軟體安全架構部 實習生",
        "date": "2026.03.04 ~ 2026.09.30"
      }
    ]
  },
  {
    "label": "專案開發",
    "items": [
      {
        "text": "請假系統維護",
        "href": "/projects/portal",
        "date": "2024.07 ~ 2025.09"
      },
      {
        "text": "減碳系統開發",
        "href": "/projects/carbon-diary",
        "date": "2024.08 ~ 2025.07"
      },
      {
        "text": "系學會網站開發",
        "href": "/projects/utcssa-official-website",
        "date": "2025.07 ~ 2026.05"
      }
    ]
  },
  {
    "label": "其他",
    "items": [
      {
        "text": "參加 AIS3 2025 軟體、網頁及 IoT 安全組 結業"
      },
      {
        "text": "第十屆 AIS3 好厲駭 高階培訓模式學員"
      },
      {
        "text": "第十一屆 AIS3 好厲駭 高階培訓模式學員"
      },
      {
        "text": "115 年度教育體系資安攻防演練 檢測員"
      },
      {
        "text": "參加 AI CUP 2025 玉山人工智慧公開挑戰賽 初賽"
      },
      {
        "text": "參加 Taipei CodeFest 臺北程式設計節黑客松",
        "children": [
          "2024 臺北春季程式設計節 城市儀表板大黑客松（進入決選）",
          "2024 臺北秋季程式設計節 城市通微服務大黑客松（初賽）",
          "2025 臺北秋季程式設計節 城市通微服務大黑客松（初賽）"
        ]
      },
      {
        "text": "大二上擔任「Java 程式設計」課程助教"
      },
      {
        "text": "臺北市立大學資訊科學系系學會",
        "children": [
          "第 17 屆 技術組外聘人員、儲備幹部",
          "第 18 屆 技術股股長"
        ]
      },
      {
        "text": "臺北市立大學學生會",
        "children": [
          "第 11 屆 資訊部外聘人員",
          "第 12 屆 資訊部部員"
        ]
      }
    ]
  }
];
