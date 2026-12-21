# NCLEX-RN NEXUS — 2026 NGN Practice Platform

A futuristic, clinical-grade Next Generation NCLEX-RN (NGN) practice web application built with **React**, **Vite**, and **Tailwind CSS**, ready for one-click deployment on **Vercel**.

## Features

- **32 High-Yield NGN Practice Questions** (4 per each of the 8 official NCLEX-RN Client Needs categories), including Single-Choice Priority and Select All That Apply (SATA) items with detailed clinical rationales and test-taking strategies.
- **Tutor & Timed Exam Modes** with instant feedback, option strikethrough elimination, question flagging, and persistent local progress saving.
- **Labs & Calc Drawer** featuring searchable normal adult reference lab ranges (BMP, CBC, Coags, ABGs, Cardiac, Therapeutic Drug Levels) plus an interactive Dosage & IV Drip Rate calculator.
- **Readiness Analytics** breaking down accuracy across all 8 Client Needs domains with targeted weak-area study filters.
- **Custom Question Builder** to add your own class notes and NCLEX-style questions directly into the practice bank.

## Local Development

```bash
git clone https://github.com/mediniroza-cmd/NclexRN.git
cd NclexRN
npm install
npm run dev
```

## Deploy to Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Import the `mediniroza-cmd/NclexRN` GitHub repository.
3. Keep the default **Vite** framework preset (`npm run build` / output directory `dist`) and click **Deploy**.
