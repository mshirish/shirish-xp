# DevPilot portfolio video: recipe

30-second, 1920x1080, 30 fps, silent (H.264, no audio track) clip of the real app for a portfolio
project window that autoplays muted. Built with Playwright (capture) + Pillow (compositing) +
ffmpeg (encoding). `brag-output/` is in `.git/info/exclude`; nothing here is committed.

Output: `devpilot-portfolio.mp4` (+ `devpilot-portfolio.poster.png`, a still from the answer shot).

## Story and timing (output seconds, 0.4 s crossfades)

| Out | Shot (source, real speed) | Caption (≥ 3.5 s, 0.4 s fades) |
|---|---|---|
| 0.0–8.0 | Dashboard → click **Index** on quiz-app → Indexing → app opens the chat → **Ready** | "Connect a GitHub repository" (0.3–4.3), "DevPilot indexes the code for search" (4.3–7.9) |
| 7.6–14.0 | Click the box, type the question at natural speed, Enter | "Ask a question in plain English" (8.2–13.6) |
| 13.6–19.0 | Answer streams in with citation chips → cursor to `Quiz App/js/app.js` → click | "The answer streams in live" (13.9–17.6) |
| 18.6–24.4 | The cited file opens on GitHub → scroll to `submitQuiz` | "Answers cite the source files they're based on" (17.6–24.1) |
| 24.0–30.0 | End card: **DevPilot** / "Ask questions about a codebase in plain English, with answers that cite the source files" | |

Nothing is sped up, slowed down or faked. Indexing quiz-app (3 files, 7 chunks) really takes ~2 s,
so the "progress → Ready" beat is short; it is shown in real time rather than stretched.
Shots 1 and 2 run 6–8 s instead of 4–5 s because each is one continuous real action (the app's
own page change acts as the visual cut in shot 1; natural typing takes ~5 s in shot 2).

## Claims (all backed by the code)

- Repos are connected from GitHub and indexed into embeddings (IndexingService, VectorBatchWriter).
- Questions are plain English; answers stream token by token (ChatStreamHandler, SSE).
- Answers list the files of the code chunks they were given (CitationMapper, citation chips).
- No line numbers: citations don't carry them yet (CodeChunker doesn't set startLine/endLine).

Question: "How does the quiz check answers and keep score?" The recorded answer was checked
against `Quiz App/js/app.js` (submitQuiz, getAnswer, data.correct, right++/wrong++, index++).
quiz-app has 7 chunks and chat retrieves 8, so every answer cites all 3 files.

## Privacy

- Real GitHub name and avatar are shown (owner's choice). No emails, tokens or account IDs.
- The repo list is filtered in the browser to `mshirish/quiz-app` (other repos may be private).
- Chat sessions created before the run are hidden, so the thread starts empty. Display only:
  the backend, data and answer are real.
- Throwaway browser profile, deleted after recording (cookies, DevPilot and GitHub sessions).

## Steps

Prerequisites: app running locally (`docker compose up -d`), demo mode with
`DEMO_REPOS` containing `mshirish/quiz-app`, Google Chrome installed, ffmpeg on PATH,
Python with Pillow. `npm i playwright@1.65.1` in this folder.

1. **Sign in (by hand, normal Chrome, not automated)** with a fresh profile:
   `chrome.exe --user-data-dir=<scratch>/rec-profile --no-first-run --disable-sync http://localhost:3000/login`
   → Owner sign-in with GitHub → close the window when the dashboard shows.
2. **Reset quiz-app to "not indexed"** (local DB only; indexing rebuilds the same 7 vectors, ~7 embeddings):
   ```sql
   delete from vector_store where metadata->>'repoId' = '<quiz-app id>';
   update repositories set index_status='PENDING', chunk_count=0, files_total=0, files_processed=0,
     indexed_at=null, error_message=null where id = '<quiz-app id>';
   ```
3. **Record:** `node record.js <scratch>/rec-profile take5` (~30 s; ~8 embeddings + 1 chat answer).
   Writes `frames/`, `frames.json`, `mouse.json`, `markers.json`, `answer.txt`.
4. **Check** a contact sheet of key frames and `answer.txt` against the source file.
5. **Compose:** `python -I compose.py take5 devpilot-portfolio.mp4` (~1 min). Shot source times
   in `SHOTS` are relative to the `dashboard` marker; adjust them from `markers.json` for a new take.
6. **Review** frames from the MP4 at each beat, and one full-resolution crop for sharpness.
7. **Clean up:** delete the throwaway profile; optionally delete `take*/`.

## Lessons (what went wrong first)

- **Google sign-in is rejected in automated browsers.** Sign in once in a normal Chrome window
  with the throwaway profile, then drive that profile with Playwright (`channel: "chrome"`).
- **DevPilot's session cookie dies with the browser**, the GitHub login cookie doesn't: the
  recorder clicks "Owner sign-in with GitHub" off camera and GitHub approves without a prompt.
- **A cursor element injected before React hydrates breaks the page.** The cursor is no longer in
  the page at all: mouse positions are logged and drawn afterwards at 30 fps.
- **CDP screencast frames are capped at CSS size** (1280x720 even at 1.5x). Use
  `Page.captureScreenshot` with `clip.scale = 1.5` for true 1080p (~15 fps; fine for UI).
- **`captureScreenshot`'s clip is in document coordinates**: follow the scroll position
  (`Page.getLayoutMetrics().cssVisualViewport.pageX/pageY`) or scrolled pages come out blank.
- **The app opens the chat by itself when indexing finishes**: wait for the `/chat/` URL,
  not for a dashboard "Chat" button.
- A READY repo has no "Index" button (only "Open"), hence the reset in step 2.
