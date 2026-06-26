# QuizAI — AI Quiz Generator (MERN + Gemini)

Full working app: React/Vite frontend ⇄ Express/MongoDB backend ⇄ Google Gemini API.

```
ai-quiz-app/
├── server/   Express API (quiz generation, persistence)
└── client/   React + Vite + Tailwind frontend
```

## What was wired up

Your frontend pages/components and a couple of backend route/service files were
already written. What was missing (and is now filled in) so the app actually runs:

- **server**: `config/db.js`, `models/Quiz.model.js`, `models/Result.model.js`,
  `controllers/quiz.controller.js`, `controllers/result.controller.js`,
  `middleware/error.middleware.js`, `services/gemini.service.js` (the actual Gemini
  call), and a `POST /api/quiz/generate-from-file` route your `LandingPage` was
  already calling but that didn't exist yet.
- **client**: `context/QuizContext.jsx`, `lib/axios.js`, `components/Navbar.jsx`,
  `components/ProgressBar.jsx`, `components/Loader.jsx`, `App.jsx`, Tailwind v4 setup,
  and `index.css` with the `glass-card` / `btn-primary` / `btn-secondary` /
  `input-field` / `upload-zone` / animation classes your pages reference.

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/ai-quiz-generator   # or your Atlas URI
GEMINI_API_KEY=your_key_here   # https://aistudio.google.com/app/apikey
GEMINI_MODEL=gemini-2.5-flash
```

Run it:

```bash
npm run dev
```

You should see `🚀 Server running on http://localhost:5000` and `✅ MongoDB connected`.

## 2. Frontend setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open the printed `http://localhost:5173` URL. Make sure `VITE_API_URL` in
`client/.env` matches your backend (`http://localhost:5000/api` by default).

## 3. Try it

1. On the home page, enter a topic (e.g. "World History") or upload a `.txt/.md/.csv/.html/.json` file.
2. Pick difficulty + question count → **Generate Quiz**.
3. Answer questions, use the numbered jump-pad or Next/Previous, then **Submit Quiz**.
4. See your score, circular progress ring, and a full right/wrong breakdown — your
   result is also saved to MongoDB via `POST /api/result`.

## API reference

| Method | Route | Body | Notes |
|---|---|---|---|
| POST | `/api/quiz/generate` | `{ topic, difficulty, count }` | Generates + saves a quiz from a topic |
| POST | `/api/quiz/generate-from-file` | `{ content, difficulty, count }` | Generates + saves a quiz from document text |
| GET | `/api/quiz/:id` | — | Fetch one quiz |
| GET | `/api/quiz` | — | List recent quizzes |
| POST | `/api/result` | `{ quizId, score, totalQuestions, percentage }` | Save a result |
| GET | `/api/result/:id` | — | Fetch one result (with quiz populated) |
| GET | `/api/result` | — | List recent results |

## Notes / things to double check on your machine

- **Gemini SDK**: uses `@google/genai` (the current official Google package) with
  `model: "gemini-2.5-flash"` by default — override via `GEMINI_MODEL` in `.env` if
  you want a different model.
- **Structured output**: the backend asks Gemini for `responseMimeType: "application/json"`
  and validates the shape (4 options, exactly one matching `answer`) before saving —
  malformed responses return a 500 with a clear error message instead of corrupting your DB.
- **CORS**: backend only allows `CLIENT_URL` (defaults to `http://localhost:5173`) —
  update it if you deploy the frontend elsewhere.
- **Dark mode**: toggled via the moon/sun icon in the navbar (persisted in `localStorage`,
  uses Tailwind v4's `@custom-variant dark`).
- This was built and smoke-tested in a sandboxed container without access to the real
  Gemini or MongoDB endpoints, so the generation flow couldn't be tested against live
  Gemini here — it's worth running one real "Generate Quiz" once your `.env` keys are in,
  to confirm your specific API key/quota behaves as expected.
