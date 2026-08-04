/* ============================================================
   PROMPY — Category Definitions
   Add a new category by pushing another object into CATEGORIES.
   Nothing else in the app needs to change.
   ============================================================ */

/* Helper: pull an answer, or fall back to a bracketed placeholder
   token used ONLY for the live preview panel. */
function pv(answers, q) {
  const v = answers[q.id];
  if (v !== undefined && String(v).trim() !== "") return String(v).trim();
  return `\u27E6${q.short || q.label}\u27E7`; // ⟦…⟧
}

/* Helper: pull a raw answer for final copy (no placeholder). */
function raw(answers, id) {
  const v = answers[id];
  return v !== undefined ? String(v).trim() : "";
}

/* Helper: display a field's real value (optionally lowercased for
   mid-sentence use), or its placeholder token if unanswered.
   The placeholder itself is never lowercased. */
function disp(answers, catId, fieldId, lower) {
  const q = findQ(catId, fieldId);
  const r = raw(answers, fieldId);
  if (r) return lower ? r.toLowerCase() : r;
  return pv(answers, q);
}

const CATEGORIES = [

  /* ---------------------------------------------------------- */
  /* 1. PROJECT                                                   */
  /* ---------------------------------------------------------- */
  {
    id: "project",
    name: "Project / Invention",
    tagline: "Brief an AI on a hardware or software project idea.",
    icon: `<svg viewBox="0 0 48 48" fill="none"><path d="M24 6c-6.6 0-12 5.4-12 12 0 4.6 2.6 8 6 10v5h12v-5c3.4-2 6-5.4 6-10 0-6.6-5.4-12-12-12z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M20 39h8M21 43h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M24 15v8M20 21l4 2 4-2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    
    questions: [
      { id: "title", label: "What's the project title?", short: "PROJECT TITLE", type: "text", required: true },

      { id: "idea", label: "Describe the core idea of the project.", short: "CORE IDEA", type: "textarea", required: true,
        placeholder: "e.g. A autonomous rover capable of delivering document in a structured indoor environment..." },

      { id: "projectType", label: "Select the Project Type?", short: "PROJECT TYPE", type: "select", required: true, 
        options: [
          "Hardware", 
          "Software", 
          "Hybrid (Hardware + Software)"
        ] 
      },

      { id: "componentsList", label: "List the hardware components you'll need", short: "COMPONENTS", 
        type: "textarea", required: true,
        placeholder: "e.g. Arduino Uno, ultrasonic sensor, 9V battery, servo motor, jumper wires",
        showIf: { 
          field: "projectType", 
          equals: [
            "Hardware", 
            "Hybrid (Hardware + Software)"
          ] 
        } 
      },

      { id: "features", label: "What are the key features?", short: "FEATURES", type: "textarea", required: true, placeholder: "Describe your project features one by one \n 1. ... \n 2. ..." },

      { id: "objectives", label: "What are the main objectives or goals?", short: "OBJECTIVES", type: "textarea", required: true, placeholder: "Describe what the project will do..." },

      { id: "targetUsers", label: "Who is this project for?", short: "TARGET USERS", type: "text", required: false,
        placeholder: "e.g. university students, small warehouse operators" },

      { id: "techStack", label: "Any specific technologies, languages, or platforms to use?", short: "TECH / PLATFORM / TOOLS", type: "text", required: false, placeholder: "e.g. Python, React Native, Raspberry Pi, ESP32" },

      { id: "constraints", label: "Any constraints or requirements? (budget, timeline, size)", short: "CONSTRAINTS", type: "textarea", required: false },

      { id: "focus", label: "What should the output focus on?", short: "OUTPUT FOCUS", type: "select", required: false,
        options: ["Full project plan", "Technical specification", "Pitch / proposal for stakeholders", "Step-by-step build guide"] },
    ],

    template(a) {
      const type = raw(a, "projectType");
      const includesHardware = type === "Hardware" || type === "Hybrid (Hardware + Software)";
      const componentsBlock = includesHardware ? `\n\n**COMPONENTS:**\n${disp(a, "project", "componentsList")}` : "";
      const targetBlock = raw(a, "targetUsers") ? `\n\n**TARGET USERS:**\n${raw(a, "targetUsers")}` : "";
      const techBlock = raw(a, "techStack") ? `\n\n**TECHNOLOGY / PLATFORM:**\n${raw(a, "techStack")}` : "";
      const constraintsBlock = raw(a, "constraints") ? `\n\n**CONSTRAINTS:**\n${raw(a, "constraints")}` : "";
      const focusLine = raw(a, "focus")
        ? `Produce this as a **${raw(a, "focus").toLowerCase()}**.`
        : "Produce this as a clear, structured project brief.";
        
      return `Act as an experienced project consultant and help developing the following **${disp(a, "project", "projectType", true)} project**.

**PROJECT TITLE:**
"${disp(a, "project", "title")}"

**CORE IDEA:**
${disp(a, "project", "idea")}

**OBJECTIVES:**
${disp(a, "project", "objectives")}

**KEY FEATURES:**
${disp(a, "project", "features")}${componentsBlock}${targetBlock}${techBlock}${constraintsBlock}

**OUTPUT:**
${focusLine} Structure the response with clear headings, keep the language precise and professional, and flag any technical risks, missing requirements, or open questions you notice. Provide proper System Design Architecure and required Diagrams for every implementation section.

Avoid vague generalities, unexplained jargon, and padding — every section should give concrete, actionable detail.`;
    },
  },

  /* ---------------------------------------------------------- */
  /* 2. POSTER / SOCIAL GRAPHIC                                  */
  /* ---------------------------------------------------------- */
  {
    id: "poster",
    name: "Poster & Social Graphic",
    tagline: "Brief an AI image generator or designer, panel by panel.",
    icon: `<svg viewBox="0 0 48 48" fill="none"><rect x="7" y="6" width="34" height="36" rx="2" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="17" r="3.5" stroke="currentColor" stroke-width="2"/><path d="M11 34l8-9 6 6 5-7 7 10" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`,
    questions: [
      { id: "pageOrBrand", label: "What page, brand, or business is this for?", short: "BRAND", type: "text", placeholder: "e.g. Master @ Prompt", required: true },
      { id: "focusTopic", label: "What's the poster's main focus or topic?", short: "TOPIC", type: "text", placeholder: "e.g. Prompt Engineering", required: true },
      { id: "title", label: "What's the title text?", short: "TITLE", type: "text", placeholder: "e.g. Master the Art of AI Prompts", required: true },
      { id: "subtitle", label: "What's the subtitle text?", short: "SUBTITLE", type: "text", placeholder: "e.g. From idea to intelligence", required: false },
      { id: "theme", label: "What visual theme fits best?", short: "THEME", type: "select", required: true, allowCustom: true,
        options: ["Futuristic AI & robotics", "Minimalist & clean", "Vintage & retro", "Nature & organic", "Corporate & professional", "Bold street / urban"] },
      { id: "visualConcept", label: "Describe the main visual concept or scene", short: "VISUAL CONCEPT", type: "textarea", required: true,
        placeholder: "e.g. A glowing AI brain responding to a stream of floating text commands" },
      { id: "colorPalette", label: "Pick a color palette", short: "COLOR PALETTE", type: "select", required: true, allowCustom: true,
        options: ["Electric blue, cyan & purple neon", "Warm sunset orange & pink", "Monochrome black & white", "Soft pastels", "Earthy greens & browns", "Gold & deep red luxury"] },
      { id: "platform", label: "Where will this be posted?", short: "PLATFORM", type: "select", required: true,
        options: ["Facebook Post", "Instagram Post", "Instagram Story / Reel", "YouTube Thumbnail", "LinkedIn Post", "Print Flyer / Poster"] },
      { id: "ratio", label: "What aspect ratio do you need?", short: "RATIO", type: "select", required: true,
        options: ["1:1 Square", "4:5 Portrait", "9:16 Vertical / Story", "16:9 Landscape", "3:4 Portrait"] },
      { id: "mood", label: "What mood and lighting?", short: "MOOD", type: "select", required: false,
        options: ["Cinematic & dramatic", "Bright & energetic", "Soft & elegant", "Dark & mysterious"] },
      { id: "extras", label: "Anything specific to include? (logo, tagline, icons)", short: "EXTRAS", type: "textarea", required: false },
      { id: "avoid", label: "Anything to avoid?", short: "AVOID", type: "textarea", required: false,
        placeholder: "excessive text, clutter, distorted typography, random logos, low-quality elements" },
    ],
    template(a) {
      const brandDisplay = disp(a, "poster", "pageOrBrand");
      const subtitleBlock = raw(a, "subtitle") ? `\n\n**SUBTITLE:**\n"${raw(a, "subtitle")}"` : "";
      const extrasBlock = raw(a, "extras") ? `\n\n**ADDITIONAL ELEMENTS:**\n${raw(a, "extras")}` : "";
      const avoid = raw(a, "avoid") || "excessive text, clutter, distorted typography, random logos, and low-quality elements";
      const moodPart = raw(a, "mood") ? `, ${raw(a, "mood").toLowerCase()}` : "";
      return `Create a **${disp(a, "poster", "theme", true)}${moodPart}, eye-catching ${disp(a, "poster", "platform", true)}** for **"${brandDisplay}"**, focused on **${disp(a, "poster", "focusTopic")}**.

**TITLE:**
"${disp(a, "poster", "title")}"
Make the title large, bold, modern, and highly prominent.${subtitleBlock}

**THEME:**
${disp(a, "poster", "theme")}. Reflect this consistently in every visual element — background, iconography, and composition.

**VISUAL CONCEPT:**
${disp(a, "poster", "visualConcept")}

**COLOR PALETTE:**
${disp(a, "poster", "colorPalette")}. Strong contrast and cinematic lighting.

**BRANDING:**
Clearly display **"${brandDisplay}"**, with a clean, professional placement.${extrasBlock}

**LAYOUT:**
Modern composition, strong visual hierarchy, minimal clutter, balanced negative space, premium branding, highly readable typography.

**OUTPUT:**
${disp(a, "poster", "ratio")} ratio, ultra-detailed, sharp, high resolution, professional graphic-design quality, attention-grabbing appeal.

Avoid ${avoid}.`;
    },
  },

  /* ---------------------------------------------------------- */
  /* 3. WEBSITE                                                   */
  /* ---------------------------------------------------------- */
  {
    id: "website",
    name: "Website",
    tagline: "Brief an AI website builder, designer, or dev partner.",
    icon: `<svg viewBox="0 0 48 48" fill="none"><rect x="6" y="9" width="36" height="30" rx="2" stroke="currentColor" stroke-width="2"/><path d="M6 17h36" stroke="currentColor" stroke-width="2"/><circle cx="11" cy="13" r="1.3" fill="currentColor"/><circle cx="15" cy="13" r="1.3" fill="currentColor"/><circle cx="19" cy="13" r="1.3" fill="currentColor"/></svg>`,
    questions: [
      { id: "siteName", label: "What's the website or brand name?", short: "SITE NAME", type: "text", required: true },
      { id: "purpose", label: "What type of website is this?", short: "TYPE", type: "select", required: true, allowCustom: true,
        options: ["Portfolio", "E-commerce store", "SaaS / product landing page", "Blog", "Business / corporate", "Personal site", "Nonprofit / cause"] },
      { id: "audience", label: "Who is the target audience?", short: "AUDIENCE", type: "text", placeholder: "e.g. small business owners, young creatives", required: true },
      { id: "style", label: "What visual style fits best?", short: "STYLE", type: "select", required: true, allowCustom: true,
        options: ["Minimalist & clean", "Modern & bold", "Corporate & professional", "Playful & colorful", "Dark & elegant", "Retro / nostalgic"] },
      { id: "colorPalette", label: "Pick a color palette", short: "COLOR PALETTE", type: "select", required: true, allowCustom: true,
        options: ["Electric blue, cyan & purple neon", "Warm sunset orange & pink", "Monochrome black & white", "Soft pastels", "Earthy greens & browns", "Gold & deep red luxury"] },
      { id: "pages", label: "What pages or sections should it include?", short: "PAGES", type: "textarea", required: true,
        placeholder: "e.g. Home, About, Services, Portfolio, Contact" },
      { id: "features", label: "What key features or functionality are needed?", short: "FEATURES", type: "textarea", required: false,
        placeholder: "e.g. contact form, booking system, blog, live chat" },
      { id: "tone", label: "What tone should the copy and design have?", short: "TONE", type: "select", required: false,
        options: ["Professional", "Friendly & approachable", "Luxury & premium", "Playful & fun", "Technical & precise"] },
      { id: "inspiration", label: "Any reference sites or inspiration?", short: "INSPIRATION", type: "text", required: false },
      { id: "techNotes", label: "Any technical notes or constraints?", short: "TECH NOTES", type: "textarea", required: false,
        placeholder: "e.g. must be built in WordPress, mobile-first, fast load time" },
    ],
    template(a) {
      const name = disp(a, "website", "siteName");
      const toneBlock = raw(a, "tone") ? `\n\n**TONE:**\n${raw(a, "tone")}` : "";
      const featuresBlock = raw(a, "features") ? `\n\n**KEY FEATURES:**\n${raw(a, "features")}` : "";
      const inspoBlock = raw(a, "inspiration") ? `\n\n**INSPIRATION:**\nDraw stylistic cues from: ${raw(a, "inspiration")}.` : "";
      const techBlock = raw(a, "techNotes") ? `\n\n**TECHNICAL NOTES:**\n${raw(a, "techNotes")}` : "";
      return `Design a **${disp(a, "website", "style", true)} ${disp(a, "website", "purpose", true)}** for **"${name}"**.

**PURPOSE:**
${disp(a, "website", "purpose")} built for ${disp(a, "website", "audience")}.

**VISUAL STYLE:**
${disp(a, "website", "style")}.

**COLOR PALETTE:**
${disp(a, "website", "colorPalette")}, applied consistently across backgrounds, buttons, and accents.

**PAGES / SECTIONS:**
${disp(a, "website", "pages")}${featuresBlock}${toneBlock}

**BRANDING:**
Clearly establish **"${name}"** as the brand throughout, with a consistent logo placement, type system, and voice.${inspoBlock}${techBlock}

**LAYOUT:**
Clean information hierarchy, generous whitespace, mobile-responsive, fast-loading, accessible color contrast, intuitive navigation.

Avoid cluttered layouts, inconsistent spacing, low-contrast text, and generic stock-photo clichés.`;
    },
  },

  /* ---------------------------------------------------------- */
  /* 4. ARTICLE                                                   */
  /* ---------------------------------------------------------- */
  {
    id: "article",
    name: "Article & Blog Post",
    tagline: "Brief an AI writer with the structure it needs.",
    icon: `<svg viewBox="0 0 48 48" fill="none"><path d="M12 6h18l6 6v30H12z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M30 6v6h6" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M17 22h14M17 27h14M17 32h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    questions: [
      { id: "topic", label: "What's the article about?", short: "TOPIC", type: "text", required: true },
      { id: "articleType", label: "What type of article is this?", short: "TYPE", type: "select", required: true, allowCustom: true,
        options: ["Blog post", "News article", "Tutorial / how-to", "Opinion / editorial", "Listicle", "Case study"] },
      { id: "audience", label: "Who is the target audience?", short: "AUDIENCE", type: "text", required: true },
      { id: "tone", label: "What tone should the writing have?", short: "TONE", type: "select", required: true,
        options: ["Professional", "Conversational", "Persuasive", "Academic", "Humorous", "Inspirational"] },
      { id: "length", label: "How long should the article be?", short: "LENGTH", type: "select", required: true,
        options: ["Short (300–500 words)", "Medium (600–1000 words)", "Long (1200–2000 words)", "In-depth (2000+ words)"] },
      { id: "keyPoints", label: "What key points or sections should it cover?", short: "KEY POINTS", type: "textarea", required: true },
      { id: "seoKeywords", label: "Any SEO keywords to include?", short: "SEO KEYWORDS", type: "text", required: false },
      { id: "cta", label: "What's the call to action?", short: "CTA", type: "text", placeholder: "e.g. Sign up for our newsletter", required: false },
      { id: "notes", label: "Any other notes or requirements?", short: "NOTES", type: "textarea", required: false },
    ],
    template(a) {
      const seoBlock = raw(a, "seoKeywords") ? `\n\n**SEO KEYWORDS:**\nNaturally include: ${raw(a, "seoKeywords")}.` : "";
      const ctaBlock = raw(a, "cta") ? `\n\n**CALL TO ACTION:**\nEnd with a clear call to action: "${raw(a, "cta")}".` : "";
      const notesBlock = raw(a, "notes") ? `\n\n**ADDITIONAL NOTES:**\n${raw(a, "notes")}` : "";
      return `Write a **${disp(a, "article", "tone", true)} ${disp(a, "article", "articleType", true)}** about **"${disp(a, "article", "topic")}"**, aimed at ${disp(a, "article", "audience")}.

**LENGTH:**
${disp(a, "article", "length")}.

**STRUCTURE & KEY POINTS:**
Cover the following, in a logical order with clear headings:
${disp(a, "article", "keyPoints")}

**TONE & VOICE:**
${disp(a, "article", "tone")}, written for ${disp(a, "article", "audience")}. Keep paragraphs short and scannable.${seoBlock}${ctaBlock}${notesBlock}

Avoid filler sentences, unsupported claims, and generic introductions that restate the title.`;
    },
  },

];

/* Utility: find a question definition by category + field id.
   Used inside template() functions to build preview placeholders. */
function findQ(catId, fieldId) {
  const cat = CATEGORIES.find((c) => c.id === catId);
  return cat.questions.find((q) => q.id === fieldId);
}
