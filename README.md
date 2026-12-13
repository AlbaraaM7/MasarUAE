# Masar UAE (مسار)

> **The All-in-One UAE Student Academic, Curriculum Equivalency & Admissions Platform**

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-black.svg?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.0.0-blue.svg?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38bdf8.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-black.svg?style=flat&logo=vercel)](https://vercel.com/)

---

## Product Overview

**Masar UAE (مسار)** is an educational technology SaaS co-pilot purpose-built for secondary school and undergraduate students across the United Arab Emirates. It synthesizes past paper exam revision, UAE Ministry of Education (MOE) equivalency (*Mu'adala*), admissions CV generation, and an interactive database of 79 UAE universities and branch campuses into a unified, high-performance web platform.

---

## Problem

The UAE has one of the world's most diverse private education landscapes, with over 17 distinct international curricula (British IGCSE/A-Levels, International Baccalaureate, Indian CBSE/ICSE, American AP/High School Diploma, and Ministry of Education national curriculum). 

Students and parents in the UAE face three critical bottlenecks:
1. **Curriculum Disconnect & MOE Equivalency (Mu'adala)**: Converting international secondary school credentials into an official UAE Ministry of Education high school equivalency certificate involves complex, changing multi-step bureaucratic procedures with high rejection rates.
2. **Scattered University Information**: Over 79 universities operate across the 7 Emirates (Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah, Umm Al Quwain), but admissions criteria, tuition ranges, and curriculum entrance requirements are fragmented across disconnected PDF prospectuses.
3. **Admissions & Extracurricular Presentation**: UAE university admissions and scholarship committees place heavy emphasis on local community engagement (e.g. Red Crescent, Dubai Cares, Model UN, volunteer hours), yet students lack resume tools formatted to UAE institutional standards.

Masar resolves all three bottlenecks in a single, cohesive application.

---

## Core Features

- 🏛️ **UAE Universities Directory (79 Institutions)**: Complete catalog of accredited universities across all 7 Emirates, filterable by location, curriculum prerequisites, tuition tiers, and degree fields.
- 🤖 **AI Past Paper Coach**: Interactive exam simulator offering automated evaluation, mark scheme criteria verification, and constructive feedback for Cambridge CIE, Pearson Edexcel, IB DP, and CBSE exam questions.
- 📄 **UAE Admissions CV Builder**: 1-click student resume creator optimized for UAE admissions committees, highlighting verified volunteer hours, extracurricular leadership, and academic honors, with PDF export.
- 📋 **Mu'adala (Equivalency) Roadmap**: Interactive step-by-step guidance navigating MOE document attestation, minimum subject requirements, and embassy verification protocols.
- 📊 **Student Central Dashboard**: Personal academic hub tracking volunteer hours, daily study streaks, past exam results, and saved university applications.
- 🔐 **Secure Authentication**: Email/password sign-up and login with server-managed sessions.
- 🌓 **Dynamic Theming**: Fluid dark and light modes with hardware-accelerated micro-interactions.

---

## Stack and setup

The app uses Next.js, React, TypeScript, Tailwind CSS and PostgreSQL.
Email/password authentication and student data are handled by the Next.js
server. See [deployment](docs/DEPLOYMENT.md) and [database setup](docs/DATABASE.md).

1. Apply `db/schema.sql` to a new PostgreSQL database.
2. Copy `.env.example` to `.env.local` and set the server-only `DATABASE_URL`.
3. Run `npm ci` and `npm run dev`.

## Known Limitations

- **Annual University Updates**: UAE university admission criteria and tuition fees are updated annually; institutions should be reviewed prior to each academic cycle.
- **Payment Sandbox**: Stripe is currently configured in sandbox simulation mode. Live payment processing requires attaching merchant credentials.

---

## Future Roadmap

- [ ] **Direct University Application API**: Direct lead integration with university admissions CRM platforms.
- [ ] **WhatsApp Student Revision Bot**: Daily past paper challenge delivered via WhatsApp.
- [ ] **Arabic Localization**: Native bilingual interface (English/Arabic).
- [ ] **EmSAT Replacement Test Drills**: Standardized diagnostic practice modules for UAE national college readiness benchmarks.

---

## Acquisition / Transfer Notes

In the event of a future technical acquisition or handover:
- **Zero Account Dependency**: No personal passwords or private accounts need to be exchanged.
- **Asset Transfer**: Transfer GitHub repository ownership, attach the Vercel project and arrange the PostgreSQL data handover as outlined in [`docs/BUYER_HANDOVER.md`](docs/BUYER_HANDOVER.md).
- **Turnkey Setup**: The schema and deployment instructions are included in the repository.

---

## License

Proprietary © Masar UAE. All rights reserved.
