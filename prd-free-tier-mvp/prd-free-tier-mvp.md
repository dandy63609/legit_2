---
title: "Legit - Free Tier MVP PRD"
template: prd
version: 1.2.0
status: final
created: "2026-11-26"
updated: "2026-12-03"
---

# Legit - Free Tier MVP PRD

## Table of Contents

- [Document purpose](#document-purpose) - Audience, scope, and source inputs
- [Vision](#vision) - Narrative legal career discovery through Pohon Karier Hukum + curated opportunities
- [Users and journeys](#users-and-journeys) - Indonesian law students and curators (`UJ-1` to `UJ-3`)
- [Glossary](#glossary) - 12 Interest Dimensions, 16 Pohon Karier Professions, 5 Parent Legal Clusters, Opportunities, and Scoring terms
- [Features and requirements](#features-and-requirements) - Accounts & Dual Persistence, 45-Event Narrative + Scoring Engine, Rich Results, Curated Opportunities, and Role-Gated Admin (`FR-1` to `FR-11`)
- [Rules](#rules) - Product-wide constraints (`RULE-1` to `RULE-6`)
- [Non-goals](#non-goals) - Explicitly excluded v1 scope
- [Module alignment](#module-alignment) - Current `legit-web` project modules and functional boundaries
- [MVP scope](#mvp-scope) - Free-tier v1 boundaries and deferred v1.1 calibration / v2 releases
- [Success metrics](#success-metrics) - Launch targets and counter-metrics (`SM-1` to `SM-2`)
- [Platform and delivery](#platform-and-delivery) - Responsive bilingual web delivery, static-first architecture, zero paywalls
- [Decisions](#decisions) - Logged v1.0, v1.1, and v1.2 product, scoring, and backend choices
- [Open questions](#open-questions) - Remaining non-blocking questions (`OQ-1`)

> **Planned change (2026-12-30, waiting for founder check):** [Premium and Diamond PRD](../prd-paid-tiers/prd-paid-tiers.md) replaces Pohon Pro and changes the free result to three equal professions. Once approved, it overrides `FR-7`, `FR-8`, `FR-12` to `FR-14`, `RULE-3` and the related non-goals below, including manual-only curation.

## Document purpose

This PRD defines the **Free-tier MVP (`v1.2.0`)** project plan for **Legit**, a legal career guidance platform for Indonesian law students (*mahasiswa hukum*, especially semesters 1-5). It captures the product scope, user journeys, functional requirements, psychometric scoring specification, data/security architecture, and success metrics aligned with the implemented `legit-web` repository, deliberately separating product planning from UI/visual design plans (maintained separately in design documentation).

Inputs distilled into this version:
- Prior `v1.0.0` and `v1.1.0` PRD drafts and decision log ([.memlog.md](file:///D:/dandy_personal/Dandy_College/Lomba/P2MW-LAW/prd-free-tier-mvp/.memlog.md)).
- `Acuan` assessment specification: [Bank Soal dan Skoring Pohon Karier Hukum.pdf](file:///D:/dandy_personal/Dandy_College/Lomba/P2MW-LAW/legit-web/Acuan/Bank%20Soal%20dan%20Skoring%20Pohon%20Karier%20Hukum.pdf) (45 events, 12 dimensions, 16 professions, z-score + Pearson scoring formula, simulation benchmarks, and validation checklist).
- `Acuan` interactive prototype: [Pohon Karier Hukum (1).html](file:///D:/dandy_personal/Dandy_College/Lomba/P2MW-LAW/legit-web/Acuan/Pohon%20Karier%20Hukum%20(1).html) (3-season narrative flow, progressive tree states, and result outputs).
- Shipped repository architecture and role-security updates (`2026-12-02` to `2026-12-03`): static-first Next.js export with Supabase Postgres/RLS + local fallback (`src/lib/repo.ts`, `supabase/migrations/001_init_schema_rls.sql`), 16-profession landing overview + 5-cluster filtering, and role-based curator access (`/admin`).

## Vision

Many Indonesian law students go through *Fakultas Hukum* unsure which legal profession fits their temperament, work style, and values, or doubting whether a track they heard about from seniors truly suits them. Existing career advice is scattered across informal chats and disappearing Instagram posts, leaving students without a structured way to reflect on their direction or act on concrete campus opportunities.

**Legit** gives Indonesian law students a memorable, accessible starting point: **Pohon Karier Hukum**, a 45-event campus narrative assessment where a student receives a seed on day one, navigates three seasons of law-school choices, and watches their **Career Tree** progress through growth stages into one of **16 Indonesian legal professions**. Because Legit does not yet hold live practitioner survey data in v1, the 16 ideal profession dimension profiles are seeded from **journal and legal-career literature representing practitioner characteristics across 12 interest dimensions**, paired with a transparent reflection-tool disclaimer and a **curated opportunities feed** (competitions, certifications, and events) so career clarity turns directly into real portfolio actions.

## Users and journeys

**Primary users:** Indonesian law students (*mahasiswa hukum*, particularly semesters 1-5) exploring legal careers in Bahasa Indonesia (ID) or English (EN), plus internal **Admin / Curators** maintaining opportunity listings.

- **UJ-1. Dina grows her Career Tree and turns it into next steps.** Dina, a 5th-semester *Fakultas Hukum* student in Jakarta, opens **Legit**, picks her language (ID or EN), and creates her account. On the **Pohon Karier Hukum** intro screen, she reads the ~12-minute reflection-tool notice and starts to receive her seed. Across three narrative seasons (*Akar* 1-15, *Batang* 16-30, *Daun* 31-45), she picks one of four blind actions per event, advancing automatically while her tree state progresses from seed to full canopy (resuming cleanly if she leaves mid-quiz). After season breaks at events 15 and 30 and finishing event 45, Legit computes her 12-dimension z-score and Pearson correlation match, persists her raw 45-letter answers and scores, and reveals her matched native profession tree (for example, *Pohon Kenari* - Akademisi / peneliti hukum) with rationale, strengths, watch-outs, Top 3 and all-16 ranking, 12-dimension scores, campus care tips, formal Indonesian career/licensing roadmap, 2 neighboring professions, 16-tree forest explorer, shareable summary, and matched **Recommended Activities** from her tree's **Parent Legal Cluster**. Later, she can revisit her saved result or retake the assessment (overwriting her latest result). Realizes `FR-1` to `FR-7`.
- **UJ-2. Raka browses law competitions and certifications.** Raka, a 3rd-semester *Fakultas Hukum* student building his CV, opens the standalone **Opportunities** directory, filters by category (*Event*, *Certification*, *Competition*) and **Parent Legal Cluster**, checks upcoming deadlines, and follows the official registration or Instagram source link. Realizes `FR-8`, `FR-9`.
- **UJ-3. Admin curates a new Instagram opportunity.** A team curator signs into `/admin` with an authorized curator account (`role = "admin"`), publishes a new moot court competition found on Instagram (bilingual ID/EN title and summary, category, tagged **Parent Legal Cluster**(s), deadline, and official registration URL), and immediately makes it live in both the Opportunities feed and matched result screens. Realizes `FR-10`, `FR-11`.

## Glossary

- **Pohon Karier Hukum (Career Tree Assessment):** Legit's 45-event, 3-season narrative career-discovery assessment (`Musim 1: Akar` events 1-15, `Musim 2: Batang` 16-30, `Musim 3: Daun` 31-45) featuring recurring campus characters (*Pak Darmo*, *Kak Raka*, *Bu Laras*, *Ibu Sum*, *Nadia*), 2 season break checkpoints, and a progressive growth indicator (`seed` -> `sprout` -> `trunk` -> `canopy`).
- **Interest Dimension (12 Dimensions):** The 12 hidden work-interest traits measured silently by student choices, ordered canonically for all vectors: `ADV` (Advokasi & persuasi), `ANL` (Analisis & riset), `DOK` (Ketelitian dokumen), `KON` (Ketahanan konflik), `SOS` (Keadilan sosial), `BIS` (Bisnis & negosiasi), `STR` (Struktur institusi), `IMP` (Penilaian imparsial), `INV` (Investigasi fakta), `GLO` (Wawasan global), `TEK` (Teknologi & inovasi), and `ANG` (Angka & keuangan).
- **Journal-Based Synthetic Practitioner Profile:** A 12-number ideal dimension vector (`1-5` scale) representing a legal profession's work temperament, constructed from legal-career literature and journal research rather than live practitioner surveys in v1.
- **Career Tree (16 Indonesian Legal Professions):** One of 16 native Indonesian tree species mapped 1-to-1 to a specific legal profession, each with a profession summary, meaning, strengths, watch-outs, campus care steps, formal Indonesian career/licensing path, and 2 neighboring trees: `Jati` (Advokat litigasi), `Ulin` (Jaksa), `Trembesi` (Hakim), `Bakau` (Pegiat LBH / NGO), `Mahoni` (Konsultan hukum korporat), `Mangga` (In-house counsel), `Cemara` (Notaris / PPAT), `Pinus` (Perancang peraturan / legal drafter), `Kenari` (Akademisi / peneliti hukum), `Kayu Manis` (Penyidik: Polri, PPNS, KPK), `Kelapa` (Diplomat / hukum internasional), `Ketapang` (Mediator / arbiter), `Gaharu` (Kurator & pengurus kepailitan), `Flamboyan` (Konsultan HKI & hukum teknologi), `Karet` (Konsultan & kuasa hukum pajak), and `Cendana` (Compliance & legal perbankan).
- **Parent Legal Cluster (5 Macro Clusters):** The 5 high-level legal career families used to organize `/opportunities` filtering, `/admin` tagging, footer navigation, and matched **Recommended Activities** on `/result`, grouping the 16 Career Trees as follows:
  1. `advokat` (**Litigasi & Advokasi**): `Jati`, `Bakau`, `Ketapang`
  2. `corporate` (**Korporasi, Bisnis & Keuangan**): `Mahoni`, `Mangga`, `Gaharu`, `Flamboyan`, `Karet`
  3. `notaris` (**Kenotariatan, Regulasi & Kepatuhan**): `Cemara`, `Pinus`, `Cendana`
  4. `jaksa_hakim` (**Peradilan & Penegakan Hukum**): `Ulin`, `Trembesi`, `Kayu Manis`
  5. `akademisi` (**Akademik, Riset & Global**): `Kenari`, `Kelapa`
- **Opportunity Listing:** A curated entry representing a law-related **Event**, **Certification**, or **Competition** relevant to Indonesian law students (often sourced from Instagram), tagged to one or more **Parent Legal Clusters**.
- **Recommended Activity:** Concrete next steps shown on the student's result page, combining tree-specific campus care tips (`cara merawat`) and formal Indonesian licensing milestones (`jalur karier`) with active **Opportunity Listings** matched to the student's **Parent Legal Cluster**.
- **Admin / Curator:** An authorized team account (`role = "admin"`) that publishes, updates, and archives bilingual **Opportunity Listings** through `/admin`.
- **Free Tier:** Full access to **Pohon Karier Hukum**, its complete result, and **Opportunity Listings** with no payment.
- **Pohon Pro:** The optional paid pass that adds a personal curriculum and the Tunas chatbot.

## Features and requirements

### Feature 1: Student Authentication, Progress Resume & Dual Persistence
Realizes `UJ-1`.

- **FR-1:** A law student can sign up and log in with a personal account (name, email, password, plus study background/institution metadata) before starting **Pohon Karier Hukum**.
- **FR-2:** Legit persists in-progress quiz drafts (answered events and current index, resilient to restricted browser storage via in-memory fallback), and upon completion persists the student's **raw 45-letter answer string (`A`-`D`)**, scoring version (`v1.1-journal`), computed 12-dimension vector, primary **Career Tree**, full 16-tree ranking, and mapped **Parent Legal Cluster** through a dual-adapter repository (`Supabase Postgres + RLS` when configured, with `localStorage` fallback for local dev and retry support if cloud sync fails). Stored raw answers enable future re-scoring when live practitioner baselines replace journal profiles.
- **FR-3:** An authenticated student can retake **Pohon Karier Hukum** at any time; completing event 45 overwrites their latest stored result (retaining one latest result per account via `quiz_results` primary key `user_id` in v1).

### Feature 2: 45-Event Narrative Assessment & Progressive Growth Flow
Realizes `UJ-1`.

- **FR-4:** An authenticated student can progress through all **45 narrative campus events** across 3 seasons (*Akar* 1-15, *Batang* 16-30, *Daun* 31-45) in Bahasa Indonesia or English, with 4 action options (`A`-`D`) per event, 1-tap auto-advance, back navigation, segmented 3-season progress tracking, and dedicated season break checkpoints after events 15 and 30.
- **FR-5:** Throughout the assessment, Legit renders a progressive growth indicator (`seed` -> `sprout` -> `trunk` -> `canopy`) tied to completion progress.

### Feature 3: Psychometric Scoring Engine (12 Dimensions -> Z-Score -> Pearson `r`)
Realizes `UJ-1`.

- **FR-6:** Upon completion (or proportional progress `done = answered / 45`), Legit calculates the student's Career Tree match using the deterministic 5-step scoring process from `Acuan`:
  1. Accumulate `pick(d)` (+1 to each of the 2 hidden dimensions tagged on each selected option).
  2. Compute random-choice baseline `E(d) = sum(q)` and variance `V(d) = sum(q * (1 - q))` from the active question bank (`q = optionsWith(d) / 4`), correcting for unequal dimension frequency.
  3. Compute standardized z-score `z(d) = (pick(d) - E(d) * done) / sqrt(V(d) * done)`.
  4. Map to the `1-5` scale via `clamp(1, 5, 3 + 0.8 * z(d))`.
  5. Compute Pearson correlation `r` between the student's 12-dimension vector and each of the **16 Journal-Based Synthetic Practitioner Profiles**, converting to `match% = Math.round(50 + 50 * r)` and sorting descending.
  - **Verification bar:** The engine MUST pass the deterministic golden vector `BADBBDCADDBABCBDABDCBACBBCDCCBBDDBCDADACDCCAC` producing `Kenari 79%`, `Trembesi 74%`, `Bakau 73%`, and `Ketapang 70%` (top dimensions: `IMP`, `SOS`, `INV`).

### Feature 4: Career Tree Result Experience, Forest Explorer & Action Bridge
Realizes `UJ-1`.

- **FR-7:** On `/result` (and when revisiting saved results), the student can view:
  - Their Rank #1 **Career Tree** species & profession title, tree meaning, and a personalized `"why"` sentence naming their top 3 scoring **Interest Dimensions** and match percentage.
  - Strengths (`kekuatan`), watch-outs (`perlu dirawat`), Top 3 matches + expandable full 16-profession ranking, 12-dimension score breakdown (highlighting top 3), campus care tips (`cara merawat`), formal Indonesian career/licensing roadmap (`jalur karier`), 2 neighboring professions (`pohon tetangga`), and the full **16-Tree Forest Explorer** grouped by **Parent Legal Cluster** (with full specimen sheet details per profession).
  - Concrete **Recommended Activities** pulling active **Opportunity Listings** matched to the student's **Parent Legal Cluster**, plus a 1-tap shareable summary copy action (with manual copy fallback).

### Feature 5: Curated Law Opportunities Feed
Realizes `UJ-2`.

- **FR-8:** Any visitor or student can browse the standalone `/opportunities` directory listing law-related **Events**, **Certifications**, and **Competitions** in Bahasa Indonesia or English, with live previews surfaced on `/`.
- **FR-9:** Visitors can filter **Opportunity Listings** by search query, category (*Event*, *Certification*, *Competition*), **Parent Legal Cluster** (5 macro clusters), and closed-deadline visibility, and open the external official registration or source URL.

### Feature 6: Role-Gated Curator Panel
Realizes `UJ-3`.

- **FR-10:** An authenticated **Admin / Curator** account (`profiles.role = "admin"`, enforced by database RLS and client role checks, with no shared static passkey and no prominent entry in public student navigation) can create, edit, and archive/restore **Opportunity Listings** with bilingual (ID/EN) fields, category, **Parent Legal Cluster** tag(s), deadline, valid `http(s)://` URL, and source handle. Non-admin student accounts visiting `/admin` receive an access-denied notice.
- **FR-11:** Newly published **Opportunity Listings** immediately appear in both the standalone Opportunities directory (`FR-8`), landing preview, and matched Career Tree result screens (`FR-7`).

### Feature: Pohon Pro (added 2026-12-24)

- **FR-12 (Payment):** A signed-in student who has a result can buy a one-time pass through Midtrans: 1 month (Rp 49.000) or 12 months (Rp 468.000). No automatic renewal; buying while active extends the end date. Prices are set on the server, and access starts only after a signature-verified Midtrans notification.
- **FR-13 (Curriculum):** With active Pro, a student gets an AI-written, bilingual 4-phase curriculum for their matched profession and can tick off steps. A changed result allows a new curriculum, at most once a day. It stays readable after Pro ends.
- **FR-14 (Tunas chatbot):** With active Pro, a student can ask an AI chatbot about their legal career path, up to 30 questions a day. It is labelled as AI, gives no legal advice on real cases, and follows `RULE-5`.

## Rules

- **RULE-1:** The web app MUST work smoothly across mobile and desktop browsers.
- **RULE-2:** All user-facing UI copy and platform content MUST support both Bahasa Indonesia (ID) and English (EN), including localized English versions of all 45 narrative events, season breaks, 12 dimension labels, and 16 Career Tree profiles.
- **RULE-3 (changed 2026-12-24):** The full assessment, result (including 12-dimension analysis), and Opportunities directory MUST stay free. Only **Pohon Pro** (`FR-12` to `FR-14`) is paid. No mentor booking.
- **RULE-4:** Every published **Opportunity Listing** MUST include a real deadline, valid registration URL, and active/archived status so expired listings are hidden by default or clearly marked as closed (no dummy placeholder URLs in production/public seed data).
- **RULE-5 (Transparency Disclaimer):** Both the **Pohon Karier Hukum** intro screen and result screen MUST display a clear notice stating that the 16 profession profiles are preliminary literature/journal-based baselines intended for career-interest reflection, not a clinical psychological diagnosis or official practitioner certification.
- **RULE-6 (Blind Psychometric Options):** During the 45-event assessment, choice options MUST NOT display dimension codes (`ADV`..`ANG`) or scoring hints so students answer naturally without gaming outcomes.

## Non-goals

- **No live practitioner survey data collection in v1:** v1 launches with journal/literature-derived synthetic practitioner profiles; formal practitioner panel validation and 150-200 student empirical calibration belong to v1.1 validation.
- **No paid assessment reports:** The detailed result stays free; **Pohon Pro** covers only the curriculum and chatbot.
- **No Diamond tier / mentor marketplace in v1:** Paid 1-on-1 mentorship, scheduling, and payouts remain excluded.
- **No specific-career aptitude testing in v1:** Testing fit against one pre-chosen profession ("am I good enough for career X?") remains deferred.
- **No automated Instagram scraping:** Opportunity listings remain manually curated via `/admin`.
- **No multi-attempt history comparison in v1:** Retakes overwrite the latest saved result (`quiz_results` holds 1 row per user).

## Module alignment

Project modules inside `legit-web` realizing this PRD (visual styling and landing composition specs belong to separate UX/design documents):

- **Static-First App Configuration:** `next.config.ts` (`output: "export"` static site generation for zero-cost static hosting compatibility).
- **Domain Types & Canonical Content (`src/types/legit.ts`, `src/data/`):**
  - `src/data/trees.ts`: 12 canonical dimensions, 5 **Parent Legal Clusters**, and 16 bilingual **Career Tree** profiles with journal-based synthetic vectors.
  - `src/data/questions.ts`: 45 bilingual narrative campus events + 2 season break scripts.
  - `src/data/opportunities.ts`: Active curated bilingual opportunity listings (clean seed without dummy sample links).
  - `src/data/i18n.ts`: Complete ID/EN copy dictionary across all routes.
- **Psychometric Engine & Test (`src/lib/scoring.ts`, `src/lib/scoring.test.ts`):** Pure TypeScript z-score + Pearson `r` scoring engine + automated golden-vector verification (`npm run test:scoring`).
- **Dual-Adapter Repository & Schema (`src/lib/repo.ts`, `src/lib/adapters/`, `src/lib/draftStorage.ts`, `supabase/migrations/001_init_schema_rls.sql`, `src/context/AppContext.tsx`):**
  - Cloud adapter: Supabase Auth + Postgres (`profiles`, `quiz_results`, `opportunities`) with `is_legit_admin()` RLS and role-escalation protection trigger.
  - Local fallback adapter: `localStorage` + resilient draft storage (`try/catch` + in-memory fallback) when cloud environment variables are absent.
- **Application Routes (`src/app/`):** `/` (overview showcasing all 16 Indonesian legal professions + active opportunities CTA), `/auth` (account signup/login), `/quiz` (45-event 3-season narrative + growth stages), `/result` (matched species + 12 dimensions + 16-tree explorer + cluster opportunities + `RULE-5` notice + retake), `/opportunities` (filterable directory), and `/admin` (role-gated curator publisher).

## MVP scope

### In scope (v1.2 - Free Tier with Pohon Karier Hukum)
- Bilingual (ID + EN), responsive static-first web app (`RULE-1`, `RULE-2`, `RULE-3`).
- Student auth, resilient mid-quiz save/resume, retakes overwriting latest result, and raw 45-letter answer + score persistence via Supabase RLS or local fallback (`FR-1` to `FR-3`).
- 45-event, 3-season narrative with blind options (`RULE-6`), season breaks, progressive growth state, and 12-dimension z-score + Pearson `r` scoring across 16 journal-seeded Career Trees (`FR-4` to `FR-6`).
- Full Career Tree result page, 12-dimension profile, 16-tree forest explorer, reflection disclaimer (`RULE-5`), shareable summary, and cluster-matched opportunities (`FR-7`).
- Landing 16-profession overview, standalone Opportunities directory (category + 5 Parent Legal Cluster filters, `RULE-4`), and role-gated Curator Panel (`FR-8` to `FR-11`).

### Out of scope (deferred)
- **v1.1 Empirical Calibration Gate (`Acuan` checklist):** 3-5 practitioners/lecturers validating the 16 profiles and option mappings; 5-10 student readability/neutrality test; 150-200 student pilot checking spread (`2%`-`15%` per tree) and reliability.
- **Specific-career aptitude testing** ("am I fit for career X?") - deferred to a later release.
- **Diamond tier** (1-on-1 mentors) and **multi-attempt history** - deferred to later releases.

## Success metrics

- **SM-1 (Primary validation metric):** **20** Indonesian law students complete all 45 events of **Pohon Karier Hukum** (`FR-1`, `FR-4`, `FR-6`) during the initial MVP launch window.
- **SM-2 (Engagement):** **>= 30%** of students who view their Career Tree result click at least one **Recommended Activity**, **Opportunity Listing**, or the share action (`FR-7`, `FR-8`, `FR-9`) `[ASSUMPTION: target threshold to be confirmed by founder]`.
- **Counter-metric (`[ASSUMPTION: balances SM-1 for the longer 45-event format]`):** Mid-assessment abandonment rate stays **< 35%** (tracked across season breaks at events 15 and 30 to confirm narrative pacing and save/resume prevent drop-off).

## Platform and delivery

- **Form factor:** Responsive web application built with `Next.js` static export (`output: "export"`), deployable on zero-cost static hosting (`Cloudflare Pages` / `Vercel`) backed by `Supabase` free tier.
- **Languages:** Full bilingual parity - Bahasa Indonesia (ID) and English (EN) across UI, 45 narrative events, 12 dimensions, 16 Career Trees, and Opportunity Listings.
- **Monetization:** Pohon Pro one-time passes through Midtrans (`FR-12`). Everything else is free.

## Decisions

- **PRD scope boundary (`v1.2.0`):** Keep the PRD strictly focused on project plan, user journeys, functional requirements, scoring math, data model, and launch metrics; UI/visual design tokens, art direction, and layout specs live in dedicated UX/design artifacts.
- **Indonesian law student primary focus retained (`v1.2.0`):** Primary target audience and product journeys remain centered on Indonesian law students (*mahasiswa hukum*, semesters 1-5), while keeping `/auth` background metadata flexible in implementation without shifting core PRD positioning.
- **16 professions showcased + 5 Parent Legal Clusters (`v1.2.0`):** Surface all 16 Indonesian legal professions directly on the public landing overview so prospective students see the breadth of legal paths immediately, while preserving the 5 macro **Parent Legal Clusters** for `/opportunities` filtering, `/admin` tagging, footer index, and `/result` cluster exploration.
- **Dual-adapter persistence & static export (resolves prior `OQ-2`):** Shipped static-first (`output: "export"`) with a hexagonal repository supporting `Supabase` Auth + Postgres RLS (`001_init_schema_rls.sql`) for live pilot deployment and automatic `localStorage` + in-memory fallback for local development.
- **Role-based curator access (`v1.2.0`):** Replaced any shared passkey mechanism with authenticated `profiles.role = "admin"` curator access enforced via database RLS (`is_legit_admin()`) and removed the admin link from public student header navigation.
- **Clean curated seed (`v1.2.0`):** Excluded placeholder/dummy sample listings (`RULE-4`) so every visible listing represents a valid actionable deadline model.
- **Retained v1.0 & v1.1 core decisions:** Named **Legit**; Free tier plus optional Pohon Pro since 2026-12-24 (Diamond later); auth required before quiz; 45-event 3-season narrative with blind options (`RULE-6`) and progressive tree states; 12-dimension z-score + Pearson `r` scoring against journal-based synthetic practitioner profiles + `RULE-5` reflection disclaimer; unlimited retakes overwriting latest result; manual Instagram curation; `SM-1` target of 20 completed assessments.

## Open questions

- **OQ-1 (Journal Citation Bibliography for Synthetic Profiles):** Which specific legal-career journals, competency frameworks, or Indonesian bar/judicial job references back the 12-dimension values (`1-5`) for each of the 16 professions (useful for P2MW pitch defense and v1.1 practitioner review)? *(Owner: Founder / research lead; needed before P2MW judging and v1.1 practitioner review; does not block v1 launch since `Acuan`'s 16 baseline vectors are already simulation-balanced and golden-vector tested.)*
