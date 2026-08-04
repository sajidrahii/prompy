/* This is the beginning of an Immediately Invoked Function Expression (IIFE) configured to run in Strict Mode. It is a standard JavaScript pattern used to write clean, secure, and isolated code.

What it is: A function that runs automatically the exact moment the browser or server reads it.

Purpose: It creates a private scope. Any variables or functions you create inside this wrapper cannot be seen or messed with by other scripts on your website.

Benefit: It prevents "global scope pollution," meaning your variable names won't accidentally clash with external libraries (like jQuery or analytics scripts).

*/

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------
     State
     ------------------------------------------------------------ */
  const answersStore = {}; // { [categoryId]: { [questionId]: value } }
  let currentCategory = null;
  const SESSION_KEY = "prompy:activeCategory"; // remembers WHICH screen you're on, never the answers

  const getAnswer = (catId, qId) => (answersStore[catId] && answersStore[catId][qId]) || "";
  const setAnswer = (catId, qId, value) => {
    if (!answersStore[catId]) answersStore[catId] = {};
    answersStore[catId][qId] = value;
  };

  /* ------------------------------------------------------------
     DOM refs
     ------------------------------------------------------------ */
  const categoryGrid = document.getElementById("categoryGrid");
  const hero = document.getElementById("hero");
  const picker = document.getElementById("picker");
  const builder = document.getElementById("builder");
  const questionForm = document.getElementById("questionForm"); 
  const builderCategoryName = document.getElementById("builderCategoryName");
  const previewBody = document.getElementById("previewBody");
  const progressFill = document.getElementById("progressFill");
  const progressLabel = document.getElementById("progressLabel");
  const copyBtn = document.getElementById("copyBtn");
  const copyHint = document.getElementById("copyHint");
  const startBtn = document.getElementById("startBtn");
  const backBtn = document.getElementById("backBtn");
  const logoHome = document.getElementById("logoHome");

  /* ------------------------------------------------------------
     Utilities
     ------------------------------------------------------------ */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;") /* Finds all ampersands (&) and changes them to &amp */
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

      /* If a user types <div>, it becomes &lt;div&gt;. The browser will safely display the word <div> as text instead of running it as actual HTML code. */
  }

  function formatPreviewHTML(text) {
    const escaped = escapeHtml(text);

    const withPlaceholders = escaped.replace(/\u27E6([^\u27E7]*)\u27E7/g, '<span class="ph">$1</span>');  /*  Looks for text wrapped inside mathematical white brackets: ⟦ (\u27E6) and ⟧ (\u27E7). */

    /* <span class="ph">$1</span>: Replaces those brackets and wraps the text inside them ($1) with a styling tag for placeholders (ph). */

    return withPlaceholders + '<span class="cursor" aria-hidden="true"></span>'; /*  Adds an empty tag at the very end of the text to simulate a blinking text cursor. aria-hidden="true" hides this visual cursor from screen readers. */
  }

  /* A question can declare `showIf: { field: 'otherId', equals: 'X' }`
     (or `equals: ['X','Y']`) to only appear once another field matches. */
  function isApplicable(q, answers) {
    if (!q.showIf) return true;
    const val = answers[q.showIf.field];
    const target = q.showIf.equals;
    return Array.isArray(target) ? target.includes(val) : val === target;
  }

  /* ------------------------------------------------------------
     Category grid (picker)
     ------------------------------------------------------------ */
  function renderCategoryGrid() {
    categoryGrid.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "category-card";
      card.innerHTML = `
        <div class="cat-icon">${cat.icon}</div>
        <h3>${cat.name}</h3>
        <p>${cat.tagline}</p>
      `;
      card.addEventListener("click", () => openCategory(cat.id));
      categoryGrid.appendChild(card);
    });
  }

  /* Wrapped in try/catch: sessionStorage can throw in some privacy
     modes / sandboxed contexts, and losing this is a minor UX detail,
     not something that should break the app. */
  function saveSession(catId) {
    try { sessionStorage.setItem(SESSION_KEY, catId); } catch (e) {}
  }

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }

  function readSession() {
    try { return sessionStorage.getItem(SESSION_KEY); } catch (e) { return null; }
  }

  /* ------------------------------------------------------------
     Open a category -> build the question form
     `instant` skips the scroll animation — used when restoring
     after a reload, so the page doesn't visibly animate on load.
     ------------------------------------------------------------ */
  function openCategory(catId, { instant } = {}) {
    const cat = CATEGORIES.find((c) => c.id === catId);
    if (!cat) return;
    currentCategory = cat;
    if (!answersStore[cat.id]) answersStore[cat.id] = {};

    builderCategoryName.textContent = cat.name;
    renderQuestionForm(cat);
    updatePreviewAndProgress(cat);

    hero.hidden = true;
    picker.hidden = true;
    builder.hidden = false;

    copyHint.textContent = "";
    copyHint.className = "copy-hint";
    saveSession(cat.id);
    builder.scrollIntoView({ behavior: instant || reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function closeCategory() {
    hero.hidden = false;
    builder.hidden = true;
    picker.hidden = false;
    currentCategory = null;
    clearSession();
    document.getElementById("picker").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* ------------------------------------------------------------
     Render the dynamic question form for a category
     ------------------------------------------------------------ */
  function renderQuestionForm(cat) {
    questionForm.innerHTML = "";

    cat.questions.forEach((q) => {
      const wrapper = document.createElement("div");
      wrapper.className = "field";
      wrapper.dataset.qid = q.id;

      const label = document.createElement("label");
      label.className = "field-label";
      label.htmlFor = `f_${q.id}`;
      label.innerHTML = q.label + (q.required ? ' <span class="req">*</span>' : "");
      wrapper.appendChild(label);

      if (q.type === "text") {
        const input = document.createElement("input");
        input.type = "text";
        input.id = `f_${q.id}`;
        input.placeholder = q.placeholder || "";
        input.value = getAnswer(cat.id, q.id);
        input.addEventListener("input", (e) => {
          setAnswer(cat.id, q.id, e.target.value);
          clearMissing(wrapper, e.target.value);
          onAnswerChange(cat);
        });
        wrapper.appendChild(input);
      } else if (q.type === "textarea") {
        const ta = document.createElement("textarea");
        ta.id = `f_${q.id}`;
        ta.placeholder = q.placeholder || "";
        ta.rows = 3;
        ta.value = getAnswer(cat.id, q.id);
        ta.addEventListener("input", (e) => {
          setAnswer(cat.id, q.id, e.target.value);
          clearMissing(wrapper, e.target.value);
          onAnswerChange(cat);
        });
        wrapper.appendChild(ta);
      } else if (q.type === "select") {
        buildChipGroup(wrapper, cat, q);
      }

      questionForm.appendChild(wrapper);
    });

    updateConditionalVisibility(cat);
  }

  /* Show/hide any field whose showIf condition isn't currently met.
     Values are kept in memory even while hidden, so toggling back
     and forth (e.g. Hardware -> Software -> Hardware) doesn't lose
     what the user already typed. */
  function updateConditionalVisibility(cat) {
    const answers = answersStore[cat.id] || {};
    cat.questions.forEach((q) => {
      if (!q.showIf) return;
      const wrapper = questionForm.querySelector(`[data-qid="${q.id}"]`);
      if (wrapper) wrapper.style.display = isApplicable(q, answers) ? "" : "none";
    });
  }

  function clearMissing(wrapper, value) {
    if (value && value.trim() !== "") wrapper.classList.remove("missing");
  }

  /* Call this after any answer changes: re-evaluates which
     conditional fields should be visible, then refreshes the
     live preview and progress bar. */
  function onAnswerChange(cat) {
    updateConditionalVisibility(cat);
    updatePreviewAndProgress(cat);
  }

  function buildChipGroup(wrapper, cat, q) {
    const chipGroup = document.createElement("div");
    chipGroup.className = "chip-group";

    const currentVal = getAnswer(cat.id, q.id);
    const isCustomActive = q.allowCustom && currentVal && !q.options.includes(currentVal);

    const chips = [];
    q.options.forEach((opt) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (currentVal === opt ? " selected" : "");
      chip.textContent = opt;
      chip.addEventListener("click", () => {
        setAnswer(cat.id, q.id, opt);
        chips.forEach((c) => c.classList.remove("selected"));
        if (customChip) customChip.classList.remove("selected");
        chip.classList.add("selected");
        if (customInput) customInput.style.display = "none";
        wrapper.classList.remove("missing");
        onAnswerChange(cat);
      });
      chips.push(chip);
      chipGroup.appendChild(chip);
    });

    let customChip = null;
    let customInput = null;

    if (q.allowCustom) {
      customChip = document.createElement("button");
      customChip.type = "button";
      customChip.className = "chip" + (isCustomActive ? " selected" : "");
      customChip.textContent = "Custom\u2026";
      chipGroup.appendChild(customChip);
    }

    wrapper.appendChild(chipGroup);

    if (q.allowCustom) {
      customInput = document.createElement("input");
      customInput.type = "text";
      customInput.className = "chip-custom-input";
      customInput.placeholder = "Type your own\u2026";
      customInput.value = isCustomActive ? currentVal : "";
      customInput.style.display = isCustomActive ? "block" : "none";
      customInput.addEventListener("input", (e) => {
        setAnswer(cat.id, q.id, e.target.value);
        clearMissing(wrapper, e.target.value);
        onAnswerChange(cat);
      });
      wrapper.appendChild(customInput);

      customChip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("selected"));
        customChip.classList.add("selected");
        customInput.style.display = "block";
        customInput.focus();
        setAnswer(cat.id, q.id, customInput.value);
        onAnswerChange(cat);
      });
    }
  }

  /* ------------------------------------------------------------
     Live preview + progress
     ------------------------------------------------------------ */
  function updatePreviewAndProgress(cat) {
    const answers = answersStore[cat.id] || {};
    const text = cat.template(answers);
    previewBody.innerHTML = formatPreviewHTML(text);

    const required = cat.questions.filter((q) => q.required && isApplicable(q, answers));
    const filled = required.filter((q) => answers[q.id] && String(answers[q.id]).trim() !== "");
    const pct = required.length ? (filled.length / required.length) * 100 : 100;
    progressFill.style.width = pct + "%";
    progressLabel.textContent = `${filled.length} / ${required.length} required fields answered`;
  }

  /* ------------------------------------------------------------
     Copy to clipboard
     ------------------------------------------------------------ */
  function handleCopy() {
    if (!currentCategory) return;
    const cat = currentCategory;
    const answers = answersStore[cat.id] || {};
    const missing = cat.questions.filter(
      (q) => q.required && isApplicable(q, answers) && (!answers[q.id] || String(answers[q.id]).trim() === "")
    );

    if (missing.length) {
      missing.forEach((q) => {
        const wrapper = questionForm.querySelector(`[data-qid="${q.id}"]`);
        if (wrapper) wrapper.classList.add("missing");
      });
      const first = questionForm.querySelector(`[data-qid="${missing[0].id}"]`);
      if (first) first.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      copyHint.textContent = `Please answer: ${missing.map((q) => q.short || q.label).join(", ")}`;
      copyHint.className = "copy-hint warn";
      return;
    }

    const finalText = cat.template(answers);
    navigator.clipboard
      .writeText(finalText)
      .then(() => {
        copyHint.textContent = "Copied to clipboard \u2713";
        copyHint.className = "copy-hint ok";
      })
      .catch(() => {
        copyHint.textContent = "Couldn't copy automatically \u2014 select the text above and copy manually.";
        copyHint.className = "copy-hint warn";
      });
  }

  /* ------------------------------------------------------------
     Hero teaser typewriter
     ------------------------------------------------------------ */
  function initTeaser() {
    const el = document.getElementById("teaserBody");
    const snippets = [
      "> theme: futuristic AI & robotics\n> palette: electric blue, cyan & purple\n> ratio: 4:5 portrait\n> compiling prompt\u2026",
      "> type: SaaS landing page\n> style: dark & elegant\n> sections: hero, features, pricing\n> compiling prompt\u2026",
      "> tone: conversational\n> length: medium (600\u20131000 words)\n> keywords: prompt engineering, AI\n> compiling prompt\u2026",
    ];

    if (reduceMotion) {
      el.textContent = snippets[0];
      return;
    }

    let s = 0;
    let i = 0;
    let deleting = false;

    function tick() {
      const full = snippets[s];
      if (!deleting) {
        i++;
        el.textContent = full.slice(0, i);
        if (i >= full.length) {
          deleting = true;
          setTimeout(tick, 1600);
          return;
        }
        setTimeout(tick, 22);
      } else {
        i -= 2;
        if (i < 0) i = 0;
        el.textContent = full.slice(0, i);
        if (i === 0) {
          deleting = false;
          s = (s + 1) % snippets.length;
          setTimeout(tick, 300);
          return;
        }
        setTimeout(tick, 10);
      }
    }
    tick();
  }

  /* ------------------------------------------------------------
     Wire up
     ------------------------------------------------------------ */
  startBtn.addEventListener("click", () => {
    document.getElementById("picker").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });
  backBtn.addEventListener("click", closeCategory);
  copyBtn.addEventListener("click", handleCopy);
  logoHome.addEventListener("click", () => {
    if (!builder.hidden) closeCategory();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  renderCategoryGrid();
  initTeaser();

  /* If the user reloads while in the builder, put them back on the
     same category screen — but with a clean form, since answers are
     never persisted, only the fact that they were "in" that category. */
  const savedCategoryId = readSession();
  if (savedCategoryId) {
    if (CATEGORIES.some((c) => c.id === savedCategoryId)) {
      openCategory(savedCategoryId, { instant: true });
    } else {
      clearSession(); // stale id from a category that no longer exists
    }
  }
})();

