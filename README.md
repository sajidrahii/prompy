# Prompy

Prompy turns a handful of guided questions into a structured, professional AI prompt — for posters, websites, articles, and (easily) any category you add. No install, no build step, no backend. It's four files that run in a browser.

---

## 1. Getting it running

Prompy is a static site — there's nothing to install or compile.

**Option A — just open it**
Double-click `index.html`. It opens in your default browser and works immediately.

**Option B — run it through a local server** (recommended if the copy-to-clipboard button doesn't work when opened directly, which can happen on some browsers/OSes for `file://` pages)
1. Open a terminal in the `prompy` folder.
2. Run one of:
   - `python3 -m http.server 8080`
   - `npx serve .`
3. Visit `http://localhost:8080` in your browser.

**Option C — host it anywhere**
Upload the 4 files (`index.html`, `style.css`, `script.js`, `templates.js`) to any static host — GitHub Pages, Netlify, Vercel, a plain web server. No configuration needed.

---

## 2. Using Prompy (step by step)

1. **Land on the hero.** Read the intro, then click **"Start building →"**. This scrolls you to the category picker.
2. **Choose a category.** Click one of the cards — currently *Poster & Social Graphic*, *Website*, or *Article & Blog Post*.
3. **Answer the questions on the left.**
   - Plain text fields — just type.
   - Multi-line fields (textarea) — for anything longer, like a visual concept or key points.
   - Pill/chip options — click one to select it. If you don't see the option you want, click **"Custom…"** and type your own.
   - Fields marked with a colored `*` are required; everything else is optional and will be left out of the final prompt if you skip it.
4. **Watch the live preview on the right.** It's a terminal-style panel that updates as you type. Anything you haven't answered yet shows as a dim, bracketed placeholder like `⟦TITLE⟧` — that's just a preview aid, it's never included in what you copy.
5. **Check your progress.** The bar and label above the form ("X / Y required fields answered") tell you how close you are to a complete prompt.
6. **Click "Copy prompt."**
   - If required fields are still empty, Prompy won't copy — it highlights what's missing and scrolls you to the first one.
   - Once everything required is filled in, it copies the finished prompt to your clipboard and confirms with "Copied to clipboard ✓".
7. **Paste it** into ChatGPT, Claude, Midjourney, or whatever tool you're prompting.
8. **Go back or start over.**
   - Click **"← Back to categories"** to return to the picker. Your answers for that category are kept in memory, so if you reopen it later in the same session, your progress is still there.
   - Click the **Prompy logo** at any time to jump back to the very top (hero).

> Note: answers are kept only in memory for the current browser tab. Refreshing or closing the page clears them — Prompy doesn't save anything to a server or to disk.

---

## 3. What's in each file

| File | Purpose |
|---|---|
| `index.html` | Page structure: hero, category picker, builder (form + live preview). |
| `style.css` | All visual styling — dark neon design system, layout, responsiveness. |
| `script.js` | App logic — renders categories/questions, tracks answers, updates the live preview, handles copy-to-clipboard and validation. |
| `templates.js` | The content model. Every category, its questions, and the function that assembles the final prompt text live here. |

---

## 4. Adding a new category (for anyone extending Prompy)

You never need to touch `index.html`, `style.css`, or the rendering logic in `script.js` to add a category — only `templates.js`.

1. Open `templates.js` and copy one of the existing category objects (e.g. `article`) as a starting point.
2. Give it a unique `id`, a display `name`, a short `tagline`, and an `icon` (any small inline SVG).
3. List its `questions`. Each question needs:
   - `id` — a short key used to store the answer.
   - `label` — what the user sees.
   - `short` — a short version shown inside the preview placeholder (e.g. `"TITLE"`).
   - `type` — `"text"`, `"textarea"`, or `"select"`.
   - `required` — `true`/`false`.
   - For `"select"` types: an `options` array, and optionally `allowCustom: true` to let the user type their own answer.
4. Write the `template(a)` function. Use the `disp(a, "yourCategoryId", "fieldId")` helper to pull an answer (it automatically falls back to a placeholder in the live preview if the field is empty), and `raw(a, "fieldId")` for optional fields you want to omit entirely when blank.
5. Push your new object into the `CATEGORIES` array. It will automatically appear as a new card on the picker page.

---

## 5. Troubleshooting

- **Copy button doesn't work.** Some browsers block clipboard access on pages opened directly from disk (`file://`). Run it through a local server instead (see Section 1, Option B), or select the preview text manually and copy it.
- **Page looks unstyled.** Make sure all four files stay together in the same folder — `index.html` loads `style.css`, `templates.js`, and `script.js` by relative path.
- **Animations feel like too much / distracting.** Prompy already respects your OS's "reduce motion" accessibility setting and will tone down or skip animations automatically.
