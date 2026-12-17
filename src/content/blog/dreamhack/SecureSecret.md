---
title: "Secure Secret"
pubDate: 2025-02-20T08:00:00+08:00
description: "Dreamhack"
parentPost: "dreamhack"
isDraft: false
tags: ["Dreamhack", "Web"]
category: "Practice"
---

題目

> The flag file is placed hidden in a random directory, and concealed its directory inside the session.  
> Find the vulnerability and get the flag!  
> The flag format for this challenge is DH{...}.

![home](../../../assets/images/blog/dreamhack/SecureSecret/image.png)

根據提示把 cookie 裡面的 session 拿出來，去 cyberchef 試試看

![cyberchef](../../../assets/images/blog/dreamhack/SecureSecret/image-1.png)

![cyberchef2](../../../assets/images/blog/dreamhack/SecureSecret/image-2.png)

找到 path 是 `secrets/4ec803845852e5f3a2ef6ed969e67d7c7bf733e5f4499d2b025ef243bc306e76/flag`  
輸入 `4ec803845852e5f3a2ef6ed969e67d7c7bf733e5f4499d2b025ef243bc306e76/flag`

![flag](../../../assets/images/blog/dreamhack/SecureSecret/image-3.png)
