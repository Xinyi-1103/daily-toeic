# Daily TOEIC — 每日多益英文練習網站

專為每天備考多益設計的 **深色護眼練習網站**，整合單字記憶、高頻片語、四選一刷題測驗與 Part 5 閱讀單句填空，支援電腦與手機瀏覽器使用及 GitHub 雲端自動同步進度。

> **線上練習網址**：https://xinyi-1103.github.io/daily-toeic/

---

## 主要功能

- **1,405 個不重複多益單字＋156 組片語**：
  - 核心 1000 單字（依衝 400 / 600 / 800 / 990 分區間）
  - 補充單字 405 字（BSL 1.20 × TSL 1.2，CC BY-SA 4.0）
  - 必考片語 73 組 ＋ 補充片語 83 組
- **四種練習模式**：單字/片語卡（發音、例句朗讀、快捷鍵與位置記憶）、四選一測驗（連擊、`Enter` 下一題、答對可手動加入待複習）、單字/片語表（即時搜尋與待複習單字／片語雙分類）、Part 5 閱讀單句填空（10 回共 300 題、10 分鐘計時、自動記憶進度、單字／片語手動收進待複習）。
- **三軌每日目標與 GitHub 雲端自動同步**：獨立設定每日單字、片語與 Part 5 目標，搭配近七日打卡印章；於電腦與手機輸入同一組具 `gist` 權限的 GitHub Token 即可透過私人 Gist 自動雙向同步學習進度。

---

## 本機開發

```bash
npm install
npm run dev
```

## 開源字表授權標示

補充商務單字資料引用自 [New General Service List Project](https://www.newgeneralservicelist.com/business-service-list)（BSL 1.20 & TSL 1.2，Browne & Culligan，CC BY-SA 4.0）。
