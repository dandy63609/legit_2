---
title: "Legit - Premium and Diamond PRD"
version: 2.1.0
status: draft, waiting for founder check
created: "2026-12-30"
sources:
  - "Bank Soal dan Skoring Tes Lanjutan Pohon Karier Hukum (naufal, 2026-12-01)"
  - "Usulan metode skoring Pohon Karier Hukum (Dandy, 2026-12-27)"
---

# Legit - Premium and Diamond PRD

The free test gives a student **three** professions that suit them. **Premium** narrows those to **one** and helps them act on it. **Diamond** lets them talk it through with someone who does the job.

Items marked **(proposed)** were filled in while writing this plan and were not decided in the interview. Please check those first.

## The three tiers

| | Free | Premium | Diamond |
|---|---|---|---|
| Question it answers | Which 3 professions suit me? | Which one, which specialization, and how ready am I? | What does a professional in that field advise me? |
| Test | 45 campus stories | About 57 direct questions about the work | Same as Premium |
| Result | Top 3 as equals, 12-dimension report, 16-profession map | 1 profession, specialization, work values, readiness | Same as Premium |
| Tools | Opportunity directory, goal list, Tunas help assistant | Career roadmap for that profession, CV builder | Everything in Premium, plus one 45-60 minute consultation |
| Price | Free | Rp 49.000 for 1 month, Rp 468.000 for 12 months | Not set yet |
| At launch | Live | Opens after the launch checks below | "Coming soon" with an interest list |

Premium replaces the unlaunched **Pohon Pro**. Its AI curriculum and AI career chatbot are dropped (founder, 2026-12-30): the curriculum becomes a career roadmap, and Tunas becomes a help assistant for using the site. All payments are one-time, with no automatic renewal.

## 1. Free result: three professions, no winner

Today `/result` crowns one profession with a match percentage. This changes:

- **F-1.** Show the top 3 as equals, in the fixed 1-16 tree order, so position does not hint at a winner **(proposed)**.
- **F-2.** Replace percentages with labels. Cut-offs **(proposed)**:

| Internal score | Label |
|---|---|
| 85 and above | Sangat dekat / Very close |
| 75-84 | Dekat / Close |
| Below 75 | Cukup dekat / Fairly close |

- **F-3.** The 12-dimension report, the map of all 16 professions and the opportunity directory stay free. The ranking of professions 4-16 is no longer shown as numbers.
- **F-4.** Recommended opportunities come from the clusters of all three professions, not only the first.
- **F-5.** The same change applies wherever a single match or percentage appears: dashboard banner, report cards, profile, share text, and the landing page's sample report and scoring explainer.
- **F-6.** The page ends with the Premium offer: "Tiga profesi ini sama-sama dekat denganmu. Mana yang paling pas?"

The 45 questions and the scoring formula do not change, so existing results still work.

**Why these cut-offs.** In a simulation with the live scoring code, someone answering at random typically gets 77% for their first profession. Only 9% of a random answerer's top-3 places reach 85. "Sangat dekat" therefore means something, although a random answerer can still occasionally get it.

## 2. Premium test: from three to one

### Part A - Choosing the one (43 questions)

| Step | Questions | Answer | Source |
|---|---|---|---|
| 1. Daily tasks | 8 per profession, 24 in total, mixed together with no profession named | 1-5, not at all to very much | **New, to be written** |
| 2. Work values | 10 pairs (pay, stability, social impact, balance, prestige) | Pick one of two | PDF, part "Tanah" |
| 3. Hard truths | 3 per profession, 9 in total, profession named | Still interested, unsure, can't do it | PDF, "Uji realita" |

Example task statements (drafts):

- *Advokat litigasi:* "Menyusun pertanyaan untuk saksi yang akan diperiksa di sidang besok."
- *In-house counsel:* "Menjelaskan ke tim penjualan kenapa satu pasal kontrak harus diubah."
- *Notaris / PPAT:* "Mencocokkan identitas dan sertifikat para pihak sebelum akta ditandatangani."

**Final score per profession** **(proposed)**

```
Tasks        = (average rating - 1) / 4 x 100
Values       = 50 + 50 x r            (formula from the PDF)
Hard truths  = points / 6 x 100       (formula from the PDF)

Final score  = 50% Tasks + 25% Values + 25% Hard truths
```

Tasks carry half because the test is meant to be about the work itself. The other half equals the PDF's "skor rawat". If two professions tie, the higher task score wins, then the free-test order.

Example, using Rani from the PDF with task averages added for illustration:

| | Tasks | Values | Hard truths | Final |
|---|---|---|---|---|
| Jati (advokat litigasi) | 4,0 -> 75 | 82 | 83 | **79** |
| Bakau (LBH / NGO) | 3,5 -> 62,5 | 86 | 50 | 65 |

**Why tasks are essential.** In the PDF, In-house counsel and Notaris have exactly the same value profile (4, 4, 2, 4, 3). Values alone can never separate them, so their task statements must be clearly different.

**Always one answer.** Premium always names the best of the three, even when all three score low. It shows all three scores and what made the student hesitate. It says "paling cocok di antara tiga pilihanmu", never "profesi yang tepat untukmu".

### Part B - Going deeper into the one (14 questions)

| Step | Questions | Source |
|---|---|---|
| 4. Specialization | 5 direct choices with 4 options each | PDF "Cabang", rewritten without the story |
| 5. Readiness | 9 statements, 1-5 | PDF "Cek kesiapan", unchanged |

Rewriting example for Jati:

- *PDF:* "Empat map di meja. Hari pertama magang. Partner senior menaruh empat berkas di mejamu..."
- *Premium:* "Berkas mana yang paling ingin kamu tangani?" with the same four options.

The PDF's 64 specializations, scoring, consistency check, readiness stages (Benih, Tunas, Pohon muda, Siap berbuah) and tie rules are used as written. Option order is shuffled the same way every time, so specialization 1 is not always first.

The full test is 57 questions. At the PDF's own pace (27 items in about 8 minutes) that is roughly 17 minutes. Progress is saved after every answer.

### Premium result page

1. The profession, its specialization and the readiness stage.
2. The three professions compared on tasks, values and hard truths.
3. All four specializations of the chosen profession, with the next step for the strongest.
4. Work values in order, and how consistent the choices were.
5. Hard truths that caused doubt.
6. The career roadmap (section 3), starting with this semester's 3-4 steps from the PDF's rules.
7. "How this was calculated", which can be opened and closed.

### Rules for the test

- **P-1.** Needs a free result and active Premium.
- **P-2.** Raw answers are stored, not only scores, so results can be recalculated after expert review.
- **P-3.** The server calculates and saves the result, and checks that Premium is active.
- **P-4.** If the student retakes the free test, the Premium result stays, with a note that it is based on the earlier top 3.
- **P-5.** The career roadmap opens after the Premium test, because it depends on the chosen profession and specialization.
- **P-6.** Everything is available in Indonesian and English, like the rest of the site.

## 3. Career roadmap

A step-by-step path from the student's current semester to working in the chosen profession. It is written by the team and checked by legal reviewers. AI does not write it.

| Stage | What it contains |
|---|---|
| This semester | 3-4 steps from the test: strongest specialization, weakest readiness area, and the first hard truth that caused doubt |
| Until graduation | Courses to choose, competitions, organizations, internships, and a thesis direction for the specialization |
| After graduation | Official route: further study, training, exams, selection and required work experience |
| First years of work | Typical entry roles, and what usually comes next |

- **M-1.** One roadmap for each of the 16 professions, with a section for each of its 4 specializations.
- **M-2.** It starts at the student's own semester. Earlier steps are shown as "catch up if you haven't yet".
- **M-3.** Every official requirement shows its source and the date it was last checked. Rules for advocates, prosecutors, judges and notaries can change.
- **M-4.** Students can tick off steps and add any step to their goal list.
- **M-5.** Steps link to matching items in the opportunity directory when there are any.
- **M-6.** The free result keeps its short 4-step career path. The Premium roadmap must clearly add more: timing, specialization, preparation and sources.

## 4. Tunas help assistant

Customer service for the site, not a career adviser.

- **T-1.** Answers questions about using Legit: finding a result, retaking a test, downloading a CV, payment status, and what each plan includes.
- **T-2.** Answers only from a help guide written by the team, and links to the right page.
- **T-3.** Career and legal questions are politely sent to the student's result, their roadmap or, later, Diamond.
- **T-4.** If it cannot help, it gives the team's contact.
- **T-5.** Available to every signed-in student, because people who have trouble paying also need help **(proposed)**. Limited to 10 questions a day **(proposed)**.

## 5. CV builder

A guided form that produces a one-column, ATS-readable CV made for law students.

**Sections:** contact details, short profile, education (concentration, GPA optional), thesis, internships, moot court and competitions, legal clinic and volunteering, organizations, publications, certifications and training, skills and languages. Empty sections are left out of the file.

- **C-1.** Download as Word (`.docx`) and PDF.
- **C-2.** One CV in Indonesian and one in English. The English one can start as a copy of the Indonesian one. The student translates their own text.
- **C-3.** ATS-safe layout: one column, standard headings, real text, no tables, icons, images or skill bars.
- **C-4.** Each section shows a law-specific example and a short writing tip.
- **C-5.** The form never asks for a photo, NIK, religion or marital status.
- **C-6.** Only the student can read their CV data. They can delete it at any time, and consent is asked before the first save.
- **C-7.** No AI rewriting, CV upload or ATS score. The site says "mudah dibaca ATS" and does not promise to pass any company's system.

**Done when** the text extracted from both files contains every filled section in the right order.

## 6. Diamond

### Now: interest list

No professionals are confirmed yet, so nothing is sold.

- **D-1.** Diamond appears on the pricing section as "Segera hadir", without a price.
- **D-2.** A signed-in student can join the interest list by choosing a profession and writing what they want to ask.
- **D-3.** Admin sees the number of interested students per profession, which shows who to recruit first.

### Later: consultation (not built in this round)

- One payment gives 1 month of Premium and one session. Extra sessions are sold separately.
- Admin enters each professional's profile, open times and meeting link.
- Students choose a professional and book an open time themselves. Two students can never get the same time.
- With the student's consent, the professional sees their Premium result before the session.
- Professionals are paid by bank transfer each month. Admin has a list of completed sessions to pay from.
- Sessions are about careers. They are not legal advice on real cases.

**Diamond opens when** at least 3 professionals are confirmed **(proposed)**, their fee is known, the price is set, and there are rules for cancelling, rescheduling and no-shows.

## 7. When Premium ends

| | After Premium ends |
|---|---|
| Premium result | Still readable |
| Career roadmap | Still readable, and steps can still be ticked |
| Saved CV | Can still be downloaded and deleted |
| Editing the CV | Locked |
| Retaking the Premium test | Locked |
| Tunas help assistant | Still available |

## 8. Launch checks for Premium

The purchase button stays "Segera hadir" until all of these are done:

- [ ] 3-5 law lecturers or practitioners have reviewed the 128 task statements, 48 hard truths, 80 specialization questions, 16 value profiles and 16 roadmaps.
- [ ] Statements that most reviewers reject have been rewritten. Value profiles use the reviewers' middle value.
- [ ] 5-10 students have done the test and reported confusing sentences and how long it took.
- [ ] A Midtrans payment works from checkout to active Premium, first in Sandbox and then in Production.
- [ ] The help assistant has been tested with real questions, and its monthly AI cost is known.
- [ ] CV files have been checked in Word and as extracted text.

**No accuracy claims.** Neither test has been tried on real students or practitioners yet. Until it has, Legit is described as a career exploration tool. The first real check is asking at least 5 practitioners per profession to take the tests, then counting how often their own profession comes out.

**Known limit.** Your scoring document's simulation puts the best profession in the free top 3 about 72-75% of the time. For the other quarter or so, Premium cannot reach it, because it only chooses among those three. Improving the free scoring would help Premium directly.

## 9. Build order

| Phase | What | Needs from the team |
|---|---|---|
| 1 | Free result with three equals | Nothing |
| 2 | Premium test and result, with draft questions | Nothing to build; reviewers before launch |
| 3 | Rename Pohon Pro to Premium, update pricing, remove the AI curriculum | Nothing |
| 4 | Career roadmaps | Reviewers before launch |
| 5 | CV builder | Nothing |
| 6 | Turn Tunas into the help assistant | Contact for unanswered questions |
| 7 | Diamond interest list | Nothing |
| 8 | Review sheet for the experts | Names of 3-5 reviewers |
| Later | Diamond booking | Professionals, price, cancellation rules |

Phase 1 must not go live before phase 3. Otherwise the free page would offer a Premium test that Pohon Pro does not contain.

## Not in this round

- The new 90/10, 70/30 and 50/50 answer weights from the scoring document, and the 24 + 12 + 12 version of the free test. The team has not ticked those decisions yet.
- Professional logins, automatic payouts and calendar syncing.
- AI rewriting of CV text, CV upload and ATS scoring.
- Comparing several attempts of the same test.

## Open questions

1. Who are the 3-5 reviewers, and when can they start? This decides Premium's launch date.
2. Can naufal share `bank-soal-tes-lanjutan.json` and `skoring-tes-lanjutan.js`, the two files the PDF mentions? Without them the question bank is copied from the PDF, which is slower and needs an extra check.
3. What does a professional charge per 45-60 minute session? Diamond's price depends on it.
