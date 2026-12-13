# 🪐 Quiz Galaxy

*Explore. Learn. Conquer.*

A private, game-based learning platform for **two students and one teacher**.

- **Galaxy Explorer** (student area): Home, My Subjects, Practice, Game Zone (with Arena), AI Tutor, My Progress, Achievements, Profile
- **Mission Control** (teacher area): Dashboard, Manage Students, Manage Subjects, Manage Topics, Exercise Builder, Test Builder, AI Question Generator, Galaxy Game Lab, Game Library, Student Analytics, Settings

Built with React 18, TypeScript and Vite, with plain CSS for the design system. It uses Recharts for charts, lucide icons, Supabase for Postgres, Auth and an Edge Function, and IndexedDB for Demo Mode.

---

## 1. Quick start (Demo Mode, about 2 minutes)

```bash
npm install
npm run dev        # open http://localhost:5173
```

With no Supabase credentials the app runs in **Demo Mode**:

- Data is stored in **this browser only** (IndexedDB). It is clearly labelled in the UI.
- Sign in with passcodes: **Aya 1111 · Dareen 2222 · Teacher 0000**.
- **Change a passcode:** students go to *Profile → Change passcode*; the teacher goes to *Mission Control → Settings → Change passcode*. Both must type the current passcode first. If a student forgets theirs, the teacher sets a new one in *Manage Students → Edit profile*.
- AI features run as **rule-based demo logic over the teacher's own materials** and are labelled "Demo mode". Nothing pretends to be AI.
- Use *Settings → Download full backup* regularly.

Demo Mode is for trying the app. **For real use, connect Supabase** (below) so records are permanent, private and protected by real authentication.

**Shared server on Netlify (recommended):** `netlify.toml` sets `VITE_BACKEND=netlify`, so the Netlify build stores everything in **Netlify Database** through two functions:
- `netlify/functions/login.mts` checks passcodes on the server and is rate-limited.
- `netlify/functions/api.mts` reads and saves data.

Passcodes are stored only as salted hashes, and devices pick up each other's changes automatically. Set these site environment variables (Functions scope, marked secret):
- `SESSION_SECRET`: 32+ random characters.
- `INITIAL_PIN_ST_1`, `INITIAL_PIN_ST_2`, `INITIAL_PIN_TEACHER`: the starting 4-digit passcodes, used once when the database is first filled.

**Deploy to Netlify:** `netlify.toml` is included (build `npm run build`, publish `dist`). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in *Site configuration → Environment variables*, then redeploy. Without them the site runs in Demo Mode.

Other scripts:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and production build into `dist/` (deploy to Netlify, Vercel, Cloudflare Pages or any static host) |
| `npm run build:single` | One self-contained `dist-single/index.html` (useful for a quick hosted demo) |
| `npm run typecheck` | TypeScript only |

---

## 2. Database setup (Supabase)

1. Create a free project at https://supabase.com.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` and click **Run**. This creates:
   - `profiles` links each login to the teacher role or to a student (`st_1`, `st_2`)
   - `items` holds teacher content (subjects, topics, questions, sets, games, settings)
   - `students` holds the two student profiles (XP, badges, streak, avatar)
   - `activity` holds every exercise, test and game result
   - **Row-Level Security** on all tables: only these three accounts can read anything; only the teacher can change content; each student can update only their own profile.
3. **Authentication → Providers → Email**: keep Email enabled. Under **Authentication → Sign In / Up**, **turn OFF "Allow new users to sign up"**. This stops anyone from registering.
4. **Create the three accounts**: go to **Authentication → Users → Add user → Create new user**, tick "Auto confirm", and create:
   - `teacher@yourdomain` with a strong password
   - `aya@yourdomain`
   - `dareen@yourdomain`
5. **Link the accounts** by running this in the SQL Editor (use your emails):
   ```sql
   insert into public.profiles (user_id, role, student_id)
     select id, 'teacher', null   from auth.users where email = 'teacher@yourdomain'
     union all
     select id, 'student', 'st_1' from auth.users where email = 'aya@yourdomain'
     union all
     select id, 'student', 'st_2' from auth.users where email = 'dareen@yourdomain'
   on conflict (user_id) do update set role = excluded.role, student_id = excluded.student_id;
   ```
6. **Project Settings → API**: copy the *Project URL* and the *anon public* key into a file called `.env` (see `.env.example`):
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
   The anon key is designed to be public. Security comes from RLS and authentication.
7. `npm run dev`, then sign in as the teacher. The dashboard offers **Load starter content**, or you can start empty. The starter content has three subjects. English has 5 workbook topics (Present Simple, What's the time? & timetable, Word Practice 1, New Words 1, New Words 2), 127 questions, 15 exercise sets and a test. Mathematics and Science have sample topics, and 13 games are ready to play.
   If you loaded starter content before the workbook English was added, *Settings* shows **Update English content**. It replaces the old sample English exercises and keeps student history.

**Moving from Demo Mode to Supabase:** in Demo Mode, use *Settings → Download full backup*. After connecting Supabase, sign in as the teacher and use *Settings → Restore from backup*.

**Changing passwords (Supabase):** each person can change their own password in *Profile* (students) or *Settings* (teacher). If a student forgets it, reset it in Supabase → Authentication → Users.

**Renaming students:** edit names and avatars in *Manage Students*. The internal ids `st_1` and `st_2` stay the same.

---

## 3. AI integration

The browser never sees an API key. All AI calls go to the Supabase Edge Function `supabase/functions/ai`. The function checks that the caller is a signed-in member of the platform, then calls the model.

```bash
npm i -g supabase            # or: brew install supabase/tap/supabase
supabase login
supabase link --project-ref <your-project-ref>

# Anthropic (default)
supabase secrets set AI_PROVIDER=anthropic ANTHROPIC_API_KEY=sk-ant-...
# …or OpenAI
# supabase secrets set AI_PROVIDER=openai OPENAI_API_KEY=sk-...
# optional: supabase secrets set AI_MODEL=<model-name>

supabase functions deploy ai
```

Then open *Mission Control → Settings → AI integration → Re-check connection*. The chip turns green ("AI live").

How the AI behaves:

- **Grounded in your materials.** The tutor, question generator and "Why was I wrong?" receive the selected topic's explanation, notes, examples, vocabulary and uploaded materials. They are instructed to use **only** that content and to say so when the answer isn't there.
- With *Settings → "Only answer/generate when the topic has teacher materials"* on (the default), topics without material are refused instead of improvised.
- Generated questions are validated. Malformed ones are discarded, and the teacher **reviews and edits every question before saving**.
- If the function isn't deployed or has no key, the app falls back to clearly labelled **Demo mode**.

---

## 4. Implemented features

**Foundation.** Teacher and two student accounts with no public registration. Supabase Auth with RLS, or a PIN-protected local demo. Responsive layouts: desktop sidebar for the Studio, top nav plus mobile bottom nav for students. Animated particle background, glassmorphism, neon gradients, and an animated SVG alien mascot (Nova).

**Content.**
- Unlimited subjects: name, description, icon, cover image, colour. You can edit, duplicate (with topics and questions), archive, delete and reorder them.
- Unlimited topics: chapter, explanation, notes, examples, vocabulary, images, and uploaded or pasted materials. You can reorder, duplicate and delete them.

**Exercise engine.** One renderer for all 12 question types: multiple choice, true/false, fill in the blanks, matching pairs, drag & drop (mouse or tap-to-place on touch), sentence ordering, word ordering, short answer, image-based, reading comprehension, math (numeric, fractions accepted, tolerance) and open-ended (saved for teacher review). It provides:
- Immediate feedback, explanations and optional hints
- Difficulty levels, per-question and whole-test timers
- A progress bar, final score, answer review and XP

**Practice.** Teacher-assigned sets and tests, custom practice builder, "Weak spots" workout, "Fix my mistakes" and a lightning round.

**Test Builder.** Timed tests with a test date. Students see a countdown on their dashboard.

**Game Zone: 10 working templates on one shared engine.** Quiz Battle, Memory Match, Escape Room, Knowledge Race, Lucky Wheel, Brain Jeopardy, Word Master, Survival, Boss Battle and Mystery Challenge. All of them:
- Use the question bank or topic vocabulary
- Support configurable timers, scoring, speed bonus, themes and sound (synthesised, no assets)
- Offer solo or two-player hot-seat play where it makes sense

**Competition (Arena).**
- Student vs student on one device
- Weekly XP leaderboard and head-to-head wins
- Friendly challenges ("Dareen scored 450 — beat it!") and competition history
- The teacher chooses which game types allow competition

**Galaxy Game Lab.** A 7-step wizard: subject → topic(s) → template → questions → customize → preview → publish. Question options are all topic questions, picking existing ones, writing new ones, AI generation, or file import. You can also:
- Duplicate, edit, publish or unpublish games
- Reuse a game with another subject, or save it as a template
- Assign a game to one or both students
- See per-game results

**AI.** Tutor chat with quick actions (explain, simplify, example, hint, quiz me, what to revise). AI Question Generator with review. "Why was I wrong?" explanations. Personalised recommendations from performance data.

**Sound.** Every sound is synthesised in the browser, with no audio files:
- Taps, page changes and picking or dropping items
- Matching pairs, correct and wrong answers, and timer ticks in the last 5 seconds
- Unlocking doors, boss hits, wheel spins, streaks, missions, badges, level-ups and wins
- Tapping Nova the alien makes her say hello

A speaker button in the top bar mutes everything for that viewer, and each game also has its own sound setting.

**Live challenge.** In any two-player game, **⚡ Live challenge** starts a duel where each student plays at the same time on her own phone or computer.
- **Starting it:** the other student gets a pop-up invite anywhere in Galaxy Explorer, or joins with the 4-letter room code in *Game Zone → Arena*.
- **Playing:** both see the same question at the same moment, with live scores and progress. Each player's result and XP are saved on her own account.
- **Connection:**
  - With Supabase connected, the duel runs over the internet (Supabase Realtime).
  - In the hosted Claude demo, it uses that page's live room.
  - On the Netlify site without Supabase, it uses the built-in relay function (`netlify/functions/live.mts`, stored in Netlify Blobs), so it works between two devices.
  - Opened as a plain local file, it only connects two tabs of the same browser.

**Gamification.**
- XP for finishing, correct answers (weighted by difficulty), personal bests, daily missions, streaks and two-player matches. Both players earn XP; winners get a bonus.
- Levels with rank titles, and 11 badges (Quiz Master, Word Wizard, Math Champion, Brain Explorer, Perfect Score, Daily Hero, Learning Legend, Comeback Star, On Fire, Friendly Rival, First Launch).

**Analytics.**
- Per-student dashboards: overall, subject and topic performance, correct vs incorrect, practice history, time spent, game scores, test results, weak areas and improvement over time.
- Teacher comparison dashboard with side-by-side charts.

**Teacher control.**
- Edit student profiles and PINs, adjust XP with a reason, award or remove badges, reset progress
- Review open answers
- Export a CSV progress report, plus full JSON backup and restore

---

## 5. Your first subject, topic, exercise and game

1. **Subject.** *Mission Control → Manage Subjects → New subject.* Name it (e.g. "Hebrew"), then pick an icon, colour and optional cover. Save.
2. **Topic.** *Manage Topics*, select the subject, *New topic.* Fill in the explanation and notes. Add vocabulary as `word: meaning` lines. Upload a `.txt`/`.md` file or paste text from a PDF or worksheet under *Learning materials*. The AI uses this as its source. Save.
3. **Questions.** Choose either way:
   - *Exercise Builder → pick a type → New question*. Use *Preview* to try it as a student.
   - *AI Question Generator*: choose the topic, types and difficulty, click **Generate**, review and edit, then **Save all to bank**. Then click **Turn them into an exercise set**.
   - *Exercise Builder → Import from file*: download the CSV template, fill it in Excel, save as CSV and upload.
4. **Exercise set.** *Exercise Builder → Exercise sets → New exercise set.* Give it a title, choose questions, assign to one or both students, and set timer and hints. Save. It appears in each student's *Practice* page.
5. **Test.** *Test Builder → New practice test.* Set the per-question and total timers and a test date, which starts the dashboard countdown.
6. **Game.** *Galaxy Game Lab*: pick the subject, topic and template (e.g. Boss Battle), choose the questions, set difficulty, timers, scoring and theme, and **preview** it. Then name it, assign it, tick *Allow two-player competition* and click **Save & publish**. It appears in the Game Zone right away.

---

## 6. Project structure

```
src/
  types.ts                 domain model
  store.tsx                app state + actions (XP, badges, persistence)
  data/repo.ts             storage abstraction: SupabaseRepo | LocalRepo (Demo)
  data/seed.ts             starter content
  engine/grading.ts        pure answer checking for all 12 types
  engine/QuestionView.tsx  the one question renderer (used by practice, tests and every game)
  engine/PracticeRunner    exercise/test runner      engine/finish.tsx  shared results + XP pipeline
  games/engine.tsx         shared game engine (deck, scoring, timers, turns, QuestionPanel)
  games/*.tsx              the 10 templates          games/GamePlayer.tsx  lobby → play → results
  lib/ai.ts                AI client + labelled demo fallback
  lib/xp.ts, analytics.ts  levels, badges, XP rules, progress maths
  student/*, teacher/*     the two environments
supabase/schema.sql        tables + RLS
supabase/functions/ai      Edge Function (API key lives here only)
```

## 7. Notes and limits

- Two-player games are **turn-based on one device** (hot-seat). Real-time play across two devices would need Supabase Realtime channels. The data model already supports it, because results are stored per player with `opponentId`.
- File uploads for learning materials accept text formats. For PDF or Word, paste the text into the topic (a PDF parser can be added with `pdfjs-dist`).
- In Supabase mode a student's own profile row (XP cache, streak, avatar) is writable by that student, as RLS allows. XP is also re-derived from activity records at sign-in, so the activity log is the source of truth.
