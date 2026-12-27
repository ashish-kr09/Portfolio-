/**
 * Interactive Portfolio Engine — Ashish Kumar
 * ------------------------------------------------------------
 * Powers: data binding, 3D isometric skill stack, live build-log
 * explorer, interactive AI Copilot prompt, scroll-highlight quote,
 * animated counters, scroll-spy sub-nav, release-checks rerun
 * simulator, accessible FAQ tabs/accordion, case-study modal,
 * contact form (Resend API + mailto fallback), and the
 * '/' / Ctrl+K command palette.
 */
(() => {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollBehavior = reduceMotion ? "auto" : "smooth";

  /* ------------------------------------------------------------
   * 1. Utility Helpers
   * ------------------------------------------------------------ */
  const getPath = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);

  let toastTimer = null;
  const showToast = (msg) => {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  };

  const escapeHtml = (str) =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const formatMarkdownLite = (text) =>
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.+?)`/g, "<code>$1</code>");

  const copyEmail = async () => {
    const email = DATA.brand.email;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email} to clipboard`);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        showToast(ok ? `Copied ${email} to clipboard` : `Email: ${email}`);
      } catch {
        showToast(`Email: ${email}`);
      }
    }
  };

  /* ------------------------------------------------------------
   * 2. Bind Text Content + Hero Layer Copy from data.js
   * ------------------------------------------------------------ */
  $$("[data-bind]").forEach((el) => {
    const val = getPath(DATA, el.dataset.bind);
    if (typeof val === "string" || typeof val === "number") el.textContent = String(val);
  });

  document.title = `${DATA.brand.name} — ${DATA.hero.titleLine1} ${DATA.hero.titleLine2}`;

  DATA.hero.stackLayers.forEach((layer) => {
    if (layer.glyph) {
      $$(`[data-layer-glyph="${layer.id}"]`).forEach((el) => {
        el.textContent = layer.glyph;
      });
    }
    $$(`[data-callout-label="${layer.id}"]`).forEach((el) => {
      el.textContent = layer.label;
    });
    $$(`[data-callout-detail="${layer.id}"]`).forEach((el) => {
      el.textContent = layer.calloutDetail || layer.detail;
    });
  });

  const readoutDot = $("#readoutDot");
  const readoutText = $("#readoutText");
  if (readoutText) readoutText.textContent = DATA.hero.coreReadout;

  // Keep animated counters driven by data.js (edit the number once, in one place).
  const integrationCounter = $("#integrationCounter");
  if (integrationCounter) {
    const raw = String(DATA.systems.integrations.metricValue ?? "6");
    integrationCounter.dataset.countTarget = String(parseInt(raw, 10) || 0);
    integrationCounter.dataset.suffix = DATA.systems.integrations.metricSuffix || "";
    integrationCounter.textContent = `${raw}${DATA.systems.integrations.metricSuffix || ""}`;
  }
  const featuredMetric = $("#featuredMetric");
  if (featuredMetric) {
    const raw = String(DATA.aiBento.metricCard.value ?? "3");
    featuredMetric.dataset.countTarget = String(parseInt(raw, 10) || 0);
    featuredMetric.dataset.suffix = DATA.aiBento.metricCard.suffix || "";
    featuredMetric.textContent = `${raw}${DATA.aiBento.metricCard.suffix || ""}`;
  }

  /* ------------------------------------------------------------
   * 3. Header Scroll State, Progress Bar & Mobile Menu
   * ------------------------------------------------------------ */
  const header = $("#siteHeader");
  const progressBar = $("#scrollProgress");
  const onScrollChrome = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && max > 0) {
      progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
  };
  window.addEventListener("scroll", onScrollChrome, { passive: true });
  onScrollChrome();

  const mobileBtn = $("#mobileMenuBtn");
  const mobileDrawer = $("#mobileDrawer");
  const closeMobileMenu = () => {
    if (!mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.hidden = true;
    mobileBtn?.setAttribute("aria-expanded", "false");
  };
  mobileBtn?.addEventListener("click", () => {
    if (!mobileDrawer) return;
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    mobileBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a, button", mobileDrawer || document.createElement("div")).forEach((el) => {
    el.addEventListener("click", closeMobileMenu);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMobileMenu();
  });

  /* ------------------------------------------------------------
   * 4. Interactive 3D Isometric Stacked Monolith
   * ------------------------------------------------------------ */
  const isoStage = $("#isoStage");
  const isoStack = $("#isoStack");
  const isoToggleBtn = $("#isoToggleBtn");
  const isoToggleLabel = $("#isoToggleLabel");

  const layerCopy = {
    cap: {
      color: "#a855f7",
      text: DATA.hero.coreReadout,
    },
    ...Object.fromEntries(
      DATA.hero.stackLayers.map((l) => [l.id, { color: l.color, text: `${l.label} — ${l.detail}` }]),
    ),
  };

  const setExploded = (exploded) => {
    if (!isoStage) return;
    isoStage.classList.toggle("is-exploded", exploded);
    isoToggleBtn?.setAttribute("aria-pressed", String(exploded));
    if (isoToggleLabel) {
      isoToggleLabel.textContent = exploded ? "Collapse stack layers" : "Explode stack layers";
    }
  };

  isoToggleBtn?.addEventListener("click", () => {
    if (!isoStage) return;
    setExploded(!isoStage.classList.contains("is-exploded"));
  });

  // Layer click inspection (both 3D layers and crisp 2D callout buttons)
  const selectLayer = (key) => {
    if (!isoStage) return;
    if (key === "cap") {
      setExploded(!isoStage.classList.contains("is-exploded"));
    } else if (!isoStage.classList.contains("is-exploded")) {
      setExploded(true);
    }
    $$(".iso-layer", isoStage).forEach((l) => {
      const selected = l.dataset.layer === key;
      l.classList.toggle("is-selected", selected);
      if (l.dataset.layer !== "cap") l.setAttribute("aria-pressed", String(selected));
    });
    const info = layerCopy[key];
    if (info && readoutText && readoutDot) {
      readoutDot.style.background = info.color;
      readoutDot.style.boxShadow = `0 0 12px ${info.color}`;
      readoutText.textContent = info.text;
    }
  };

  $$(".iso-layer", isoStage || document).forEach((layerEl) => {
    layerEl.addEventListener("click", () => selectLayer(layerEl.dataset.layer));
    layerEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectLayer(layerEl.dataset.layer);
      }
    });
  });

  $$("[data-select-layer]", isoStage || document).forEach((btn) => {
    btn.addEventListener("click", () => selectLayer(btn.dataset.selectLayer));
  });

  // Subtle mouse-tilt parallax
  const isoViewport = $(".iso-viewport");
  if (isoViewport && isoStack && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    isoViewport.addEventListener("pointermove", (e) => {
      const rect = isoViewport.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = 56 - ny * 12;
      const rz = -40 + nx * 16;
      isoStack.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      isoStack.style.setProperty("--rz", `${rz.toFixed(2)}deg`);
    });
    isoViewport.addEventListener("pointerleave", () => {
      isoStack.style.setProperty("--rx", "56deg");
      isoStack.style.setProperty("--rz", "-40deg");
    });
  }

  /* ------------------------------------------------------------
   * 5. Render Interactive Build Pipeline Board (GroceryMart row)
   * ------------------------------------------------------------ */
  const pipelineBoard = $("#pipelineBoard");
  const logJobName = $("#logJobName");
  const logOutput = $("#logOutput");

  const showJobLog = (job) => {
    if (!job || !logJobName || !logOutput) return;
    logJobName.textContent = `${job.label} (${job.time})`;
    logOutput.textContent = job.log.join("\n");
  };

  if (pipelineBoard) {
    let firstJob = null;
    pipelineBoard.innerHTML = DATA.systems.flagship.stages
      .map(
        (stage) => `
        <div class="pipeline-stage">
          <div class="pipeline-stage-title">${escapeHtml(stage.name)}</div>
          ${stage.jobs
            .map((job) => {
              if (!firstJob) firstJob = job;
              return `
                <button type="button" class="job-btn${job === firstJob ? " is-active" : ""}" data-job-id="${escapeHtml(job.id)}" aria-pressed="${job === firstJob}">
                  <span class="job-btn-top"><span class="job-check" aria-hidden="true">✓</span> ${escapeHtml(job.label)}</span>
                  <small>${escapeHtml(job.time)} • ${escapeHtml(job.status)}</small>
                </button>`;
            })
            .join("")}
        </div>`,
      )
      .join("");

    const jobMap = new Map();
    DATA.systems.flagship.stages.forEach((s) => s.jobs.forEach((j) => jobMap.set(j.id, j)));
    if (firstJob) showJobLog(firstJob);

    $$(".job-btn", pipelineBoard).forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".job-btn", pipelineBoard).forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
        showJobLog(jobMap.get(btn.dataset.jobId));
      });
    });
  }

  /* ------------------------------------------------------------
   * 6. Render Integration Tiles & Mini AI Bullets
   * ------------------------------------------------------------ */
  const integrationTiles = $("#integrationTiles");
  if (integrationTiles) {
    integrationTiles.innerHTML = DATA.systems.integrations.tiles
      .map(
        (t) => `
        <div class="integration-tile">
          <div class="tile-icon" style="background:${escapeHtml(t.color)}" aria-hidden="true">${escapeHtml(t.icon)}</div>
          <div>
            <strong>${escapeHtml(t.name)}</strong>
            <small>${escapeHtml(t.tag)}</small>
          </div>
        </div>`,
      )
      .join("");
  }

  const aiMiniBullets = $("#aiMiniBullets");
  if (aiMiniBullets) {
    aiMiniBullets.innerHTML = DATA.systems.aiHighlight.bullets
      .map(
        (b) => `
        <div class="mini-feature-item">
          <span class="mini-feature-dot" aria-hidden="true">✦</span>
          <div>
            <strong>${escapeHtml(b.title)}</strong>
            <span>${escapeHtml(b.text)}</span>
          </div>
        </div>`,
      )
      .join("");
  }

  /* ------------------------------------------------------------
   * 7. Scroll-Highlight Philosophy Quote
   * ------------------------------------------------------------ */
  const scrollQuote = $("#scrollQuote");
  if (scrollQuote) {
    scrollQuote.innerHTML = DATA.testimonial.quote
      .split(/\s+/)
      .map((w) => `<span class="quote-word">${escapeHtml(w)}</span>`)
      .join(" ");
    const wordEls = $$(".quote-word", scrollQuote);

    const updateQuoteHighlight = () => {
      const rect = scrollQuote.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.max(0, Math.min(1, (start - rect.top) / (start - end + rect.height * 0.35)));
      const litCount = Math.round(progress * wordEls.length);
      wordEls.forEach((w, idx) => w.classList.toggle("is-lit", idx < litCount));
    };
    window.addEventListener("scroll", updateQuoteHighlight, { passive: true });
    window.addEventListener("resize", updateQuoteHighlight);
    updateQuoteHighlight();
  }

  /* ------------------------------------------------------------
   * 8. Interactive AI Copilot Prompt & Pause Control
   * ------------------------------------------------------------ */
  const promptChips = $("#promptTopicChips");
  const promptForm = $("#promptForm");
  const promptInput = $("#promptInput");
  const promptResponse = $("#promptResponse");
  const interactivePromptCard = $("#interactivePromptCard");
  const pauseAmbientBtn = $("#pauseAmbientBtn");

  let typeTimer = null;
  const topics = DATA.aiBento.promptTopics;
  const topicByCmd = (cmd) => topics.find((t) => t.cmd === cmd);

  const setActiveChip = (cmd) => {
    $$(".topic-chip", promptChips || document).forEach((chip) => {
      const active = chip.dataset.cmd === cmd;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });
  };

  const resolveReply = (query) => {
    const q = query.trim().toLowerCase();
    const exactTopic = topics.find(
      (t) =>
        q === t.cmd.toLowerCase() ||
        q === t.label.toLowerCase() ||
        q.includes(t.cmd.toLowerCase()) ||
        q.includes(t.label.toLowerCase()),
    );
    if (exactTopic) return exactTopic.response;

    if (/^(hi|hello|hey|namaste|hola)\b/.test(q)) return DATA.aiBento.greeting;

    if (/^(thanks|thank you|thx)\b/.test(q)) {
      return "You're welcome! If you'd like to talk about an internship, project or idea, email **bd8566987@gmail.com** or open the **Contact** form.";
    }

    if (/intern|hire|available|availability|contact|email|reach|freelanc|job|opportun|collab|work with/.test(q)) {
      return topicByCmd("/availability")?.response || DATA.aiBento.greeting;
    }
    if (/educat|study|college|universit|student|degree|b\.?tech|inamigous|experience|club|coding club/.test(q)) {
      return topicByCmd("/education")?.response || DATA.aiBento.greeting;
    }
    if (/project|grocery|msm|entertainment|receipt|ocr|notebook|portfolio|case study|built|build/.test(q)) {
      return topicByCmd("/projects")?.response || DATA.aiBento.greeting;
    }
    if (/how do you|approach|principle|philosoph|quality|process|architect|maintain|clean code/.test(q)) {
      return topicByCmd("/architecture")?.response || DATA.aiBento.greeting;
    }
    if (/react|vite|javascript|\bjs\b|python|\bsql\b|dbms|pandas|numpy|\bml\b|machine learning|\bai\b|ollama|stack|tool|lang|skill|tech/.test(q)) {
      return topicByCmd("/stack")?.response || DATA.aiBento.greeting;
    }
    if (/where|location|kolkata|remote|based|city/.test(q)) {
      return "I'm based in **Kolkata, West Bengal, India** and comfortable collaborating remotely. The best way to reach me is **bd8566987@gmail.com**.";
    }
    return `I don't have a scripted answer for **"${query.trim()}"**, but I can help with **projects, tech stack, education, availability, or how Ashish builds**. For anything else, email **${DATA.brand.email}** — Ashish usually replies within 24 hours.`;
  };

  const answerPrompt = (query, opts = {}) => {
    const raw = String(query || "").trim();
    if (!raw || !promptResponse) return;

    const reply = resolveReply(raw);
    if (opts.fromChip) setActiveChip(opts.fromChip);
    else setActiveChip(null);

    clearInterval(typeTimer);
    if (reduceMotion) {
      promptResponse.innerHTML = `<p>${formatMarkdownLite(reply)}</p>`;
      return;
    }

    const words = reply.split(" ");
    let i = 0;
    promptResponse.innerHTML = "<p></p>";
    const targetP = $("p", promptResponse);
    typeTimer = setInterval(() => {
      i += 2;
      targetP.innerHTML = formatMarkdownLite(words.slice(0, i).join(" "));
      if (i >= words.length) {
        targetP.innerHTML = formatMarkdownLite(reply);
        clearInterval(typeTimer);
      }
    }, 26);
  };

  if (promptChips) {
    promptChips.innerHTML = topics
      .map(
        (t) =>
          `<button type="button" class="topic-chip" data-cmd="${escapeHtml(t.cmd)}" aria-pressed="false" title="${escapeHtml(t.label)}">${escapeHtml(t.cmd)}</button>`,
      )
      .join("");
    $$(".topic-chip", promptChips).forEach((chip) => {
      chip.addEventListener("click", () => {
        if (promptInput) promptInput.value = chip.dataset.cmd;
        answerPrompt(chip.dataset.cmd, { fromChip: chip.dataset.cmd });
      });
    });
  }

  promptInput?.addEventListener("input", () => {
    const match = topicByCmd(promptInput.value.trim().toLowerCase());
    setActiveChip(match ? match.cmd : null);
  });

  promptForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = promptInput.value;
    if (!q.trim()) {
      promptInput.focus();
      return;
    }
    answerPrompt(q);
    promptInput.value = "";
  });

  $$("[data-jump-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      interactivePromptCard?.scrollIntoView({ behavior: scrollBehavior, block: "center" });
      setTimeout(() => promptInput?.focus({ preventScroll: true }), reduceMotion ? 0 : 520);
    });
  });

  pauseAmbientBtn?.addEventListener("click", () => {
    if (!interactivePromptCard) return;
    const paused = interactivePromptCard.classList.toggle("is-paused");
    pauseAmbientBtn.setAttribute("aria-pressed", String(paused));
    const icon = $("#pauseAmbientIcon");
    const label = $("#pauseAmbientLabel");
    if (icon) icon.textContent = paused ? "▶" : "⏸";
    if (label) label.textContent = paused ? "Resume" : "Pause";
  });

  // Case study stats row
  const caseStatsRow = $("#caseStatsRow");
  if (caseStatsRow) {
    caseStatsRow.innerHTML = DATA.aiBento.caseStudy.stats
      .map((s) => `<div class="case-stat"><strong>${escapeHtml(s.k)}</strong><span>${escapeHtml(s.v)}</span></div>`)
      .join("");
  }

  /* ------------------------------------------------------------
   * 9. Light-Mode Release Checks Matrix & Rerun Simulator
   * ------------------------------------------------------------ */
  const dagMatrixGrid = $("#dagMatrixGrid");
  const dagSummaryPill = $("#dagSummaryPill");
  const rerunMatrixBtn = $("#rerunMatrixBtn");

  const renderDagMatrix = (runningIdx = -1) => {
    if (!dagMatrixGrid) return;
    dagMatrixGrid.innerHTML = DATA.security.matrixJobs
      .map((job, idx) => {
        const isRunning = idx === runningIdx;
        const isQueued = runningIdx >= 0 && idx > runningIdx;
        const statusSymbol = isRunning ? "◌ Running" : isQueued ? "• Queued" : "✓ Passed";
        return `
          <div class="dag-node${isRunning ? " is-running" : ""}">
            <div class="dag-node-top">
              <strong>${escapeHtml(job.title)}</strong>
              <span class="dag-node-status">${statusSymbol}</span>
            </div>
            <small>${escapeHtml(job.detail)}</small>
            <div class="dag-dur">duration: ${escapeHtml(job.duration)}</div>
          </div>`;
      })
      .join("");
  };
  renderDagMatrix();

  let rerunActive = false;
  rerunMatrixBtn?.addEventListener("click", () => {
    if (rerunActive || !dagSummaryPill) return;
    rerunActive = true;
    rerunMatrixBtn.disabled = true;
    rerunMatrixBtn.textContent = "↻ Running checks…";
    dagSummaryPill.classList.add("is-running");
    dagSummaryPill.textContent = "Running release checks…";
    const total = DATA.security.matrixJobs.length;
    let step = 0;
    renderDagMatrix(step);
    const interval = setInterval(
      () => {
        step += 1;
        if (step >= total) {
          clearInterval(interval);
          renderDagMatrix(-1);
          dagSummaryPill.classList.remove("is-running");
          dagSummaryPill.textContent = DATA.security.summaryPill;
          rerunMatrixBtn.disabled = false;
          rerunMatrixBtn.textContent = "↻ Simulate rerun";
          showToast(`All ${total} release checks passed — ready to ship!`);
          rerunActive = false;
        } else {
          renderDagMatrix(step);
        }
      },
      reduceMotion ? 140 : 380,
    );
  });

  // Impact metrics grid
  const impactMetricsGrid = $("#impactMetricsGrid");
  if (impactMetricsGrid) {
    impactMetricsGrid.innerHTML = DATA.security.impactStory.metrics
      .map(
        (m) => `
        <div class="impact-metric-box">
          <strong>${escapeHtml(m.value)}</strong>
          <span>${escapeHtml(m.label)}</span>
        </div>`,
      )
      .join("");
  }

  /* ------------------------------------------------------------
   * 10. Recognition Cards, FAQ Tabs/Accordion, Footnotes & Footer
   * ------------------------------------------------------------ */
  const recognitionGrid = $("#recognitionGrid");
  if (recognitionGrid) {
    recognitionGrid.innerHTML = DATA.recognition
      .map(
        (item) => `
        <article class="recognition-card reveal">
          <div>
            <div class="recognition-head">
              <div class="recognition-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                </svg>
              </div>
              <span class="recognition-tag">${escapeHtml(item.badge || "Highlight")}</span>
            </div>
            <p>${escapeHtml(item.title)}</p>
          </div>
          <button type="button" class="recognition-link" data-open-project="${escapeHtml(item.projectId)}">
            ${escapeHtml(item.cta)} →
          </button>
        </article>`,
      )
      .join("");
  }

  const faqTabs = $("#faqTabs");
  const faqList = $("#faqList");
  const renderFaqCategory = (catId, focusTab = false) => {
    if (!faqTabs || !faqList) return;
    const cat = DATA.faq.categories.find((c) => c.id === catId) || DATA.faq.categories[0];
    $$(".faq-tab-btn", faqTabs).forEach((b) => {
      const active = b.dataset.cat === cat.id;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
      b.tabIndex = active ? 0 : -1;
      if (active && focusTab) b.focus();
    });
    faqList.innerHTML = cat.items
      .map(
        (item, idx) => `
        <div class="faq-item${idx === 0 ? " is-open" : ""}">
          <button type="button" class="faq-trigger" id="faq-trigger-${escapeHtml(cat.id)}-${idx}" aria-expanded="${idx === 0}" aria-controls="faq-answer-${escapeHtml(cat.id)}-${idx}">
            <span>${escapeHtml(item.q)}</span>
            <span class="faq-plus" aria-hidden="true">+</span>
          </button>
          <div class="faq-answer" id="faq-answer-${escapeHtml(cat.id)}-${idx}" role="region" aria-labelledby="faq-trigger-${escapeHtml(cat.id)}-${idx}">
            <p>${escapeHtml(item.a)}</p>
          </div>
        </div>`,
      )
      .join("");

    $$(".faq-trigger", faqList).forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = btn.closest(".faq-item");
        if (!parent) return;
        const willOpen = !parent.classList.contains("is-open");
        $$(".faq-item", faqList).forEach((item) => {
          if (item !== parent) {
            item.classList.remove("is-open");
            $(".faq-trigger", item)?.setAttribute("aria-expanded", "false");
          }
        });
        parent.classList.toggle("is-open", willOpen);
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });
  };

  if (faqTabs && faqList) {
    faqTabs.innerHTML = DATA.faq.categories
      .map(
        (cat, idx) => `
        <button type="button" class="faq-tab-btn${idx === 0 ? " is-active" : ""}" id="faq-tab-${escapeHtml(cat.id)}" data-cat="${escapeHtml(cat.id)}" role="tab" aria-selected="${idx === 0}" aria-controls="faqList" tabindex="${idx === 0 ? 0 : -1}">
          ${escapeHtml(cat.label)}
        </button>`,
      )
      .join("");
    const tabButtons = $$(".faq-tab-btn", faqTabs);
    tabButtons.forEach((btn, idx) => {
      btn.addEventListener("click", () => renderFaqCategory(btn.dataset.cat));
      btn.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (idx + 1) % tabButtons.length;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (idx - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabButtons.length - 1;
        if (next === null) return;
        e.preventDefault();
        renderFaqCategory(tabButtons[next].dataset.cat, true);
      });
    });
    renderFaqCategory(DATA.faq.categories[0].id);
  }

  const footnotesList = $("#footnotesList");
  if (footnotesList) {
    footnotesList.innerHTML = DATA.footnotes.map((n) => `<p>${escapeHtml(n)}</p>`).join("");
  }

  const footerColumns = $("#footerColumns");
  if (footerColumns) {
    footerColumns.innerHTML = DATA.footer.columns
      .map(
        (col) => `
        <div class="footer-col">
          <h4>${escapeHtml(col.title)}</h4>
          <ul>
            ${col.links
              .map((l) => {
                if (l.projectId) {
                  return `<li><a href="${escapeHtml(l.href)}" data-open-project="${escapeHtml(l.projectId)}">${escapeHtml(l.label)}</a></li>`;
                }
                if (l.action === "contact") {
                  return `<li><a href="#contact" data-open-modal="contact">${escapeHtml(l.label)}</a></li>`;
                }
                if (l.action === "palette") {
                  return `<li><a href="#" data-open-palette="true">${escapeHtml(l.label)}</a></li>`;
                }
                if (l.action === "copy-email") {
                  return `<li><a href="#" data-copy-email="true">${escapeHtml(l.label)}</a></li>`;
                }
                const ext = l.external ? ' target="_blank" rel="noopener noreferrer"' : "";
                return `<li><a href="${escapeHtml(l.href)}"${ext}>${escapeHtml(l.label)}</a></li>`;
              })
              .join("")}
          </ul>
        </div>`,
      )
      .join("");
  }

  /* ------------------------------------------------------------
   * 11. Modals: Case Studies, Contact & Command Palette
   * ------------------------------------------------------------ */
  const projectModal = $("#projectModal");
  const projectModalBody = $("#projectModalBody");
  const contactModal = $("#contactModal");
  const paletteModal = $("#paletteModal");
  const paletteInput = $("#paletteInput");
  const paletteResults = $("#paletteResults");
  const contactForm = $("#contactForm");
  const contactStatus = $("#contactFormStatus");
  const contactSubmitBtn = $("#contactSubmitBtn");

  const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocusedBeforeModal = null;
  let activeModal = null;

  const getFocusable = (root) =>
    $$(FOCUSABLE, root).filter((el) => !el.hasAttribute("hidden") && el.getClientRects().length > 0);

  const closeAllModals = (restoreFocus = true) => {
    [projectModal, contactModal, paletteModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    activeModal = null;
    document.body.style.overflow = "";
    if (restoreFocus && lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus({ preventScroll: true });
    }
    if (restoreFocus) lastFocusedBeforeModal = null;
  };

  const openModal = (modalEl, focusTarget = null) => {
    if (!modalEl) return;
    const anyOpen = [projectModal, contactModal, paletteModal].some((m) => m && !m.hidden);
    if (!anyOpen) lastFocusedBeforeModal = document.activeElement;
    [projectModal, contactModal, paletteModal].forEach((m) => {
      if (m) m.hidden = m !== modalEl;
    });
    activeModal = modalEl;
    document.body.style.overflow = "hidden";
    const target = focusTarget || getFocusable(modalEl)[0] || modalEl;
    setTimeout(() => target.focus({ preventScroll: true }), 40);
  };

  const setContactStatus = (msg = "", type = "") => {
    if (!contactStatus) return;
    contactStatus.textContent = msg;
    if (type) contactStatus.dataset.type = type;
    else delete contactStatus.dataset.type;
  };

  const openContactModal = () => {
    setContactStatus("");
    openModal(contactModal, $("#contactForm input[name='name']"));
  };

  const openProjectModal = (projectId) => {
    const p = DATA.projects[projectId];
    if (!p || !projectModalBody) return;
    const repo = p.repoUrl || p.liveUrl;
    const live = p.liveUrl && p.liveUrl !== p.repoUrl ? p.liveUrl : null;
    projectModalBody.innerHTML = `
      <span class="eyebrow-pill eyebrow-dark">${escapeHtml(p.category)} • ${escapeHtml(p.year)}</span>
      <h2 id="projectModalTitle" class="modal-title">${escapeHtml(p.title)}</h2>
      <p class="modal-sub">${escapeHtml(p.role)} — ${escapeHtml(p.summary)}</p>
      <div class="project-metrics-strip">
        ${p.metrics
          .map(
            (m) => `
          <div class="project-metric-pill">
            <strong style="color:${escapeHtml(p.accent)}">${escapeHtml(m.value)}</strong>
            <span>${escapeHtml(m.label)}</span>
          </div>`,
          )
          .join("")}
      </div>
      <h3 class="project-highlights-title">Key Engineering Highlights</h3>
      <ul class="project-highlights">
        ${p.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
      </ul>
      <div class="project-stack-row">
        ${p.stack.map((s) => `<span class="stack-chip">${escapeHtml(s)}</span>`).join("")}
      </div>
      <div class="contact-actions">
        ${live ? `<a href="${escapeHtml(live)}" target="_blank" rel="noopener noreferrer" class="btn-primary-light">View live site →</a>` : ""}
        ${repo ? `<a href="${escapeHtml(repo)}" target="_blank" rel="noopener noreferrer" class="${live ? "btn-outline-dark" : "btn-primary-light"}">View code on GitHub →</a>` : ""}
        <button type="button" class="btn-outline-dark" data-modal-contact-cta="true">Discuss a similar build</button>
      </div>
    `;
    $("[data-modal-contact-cta]", projectModalBody)?.addEventListener("click", () => {
      openModal(contactModal, $("#contactForm input[name='name']"));
    });
    openModal(projectModal);
  };

  // Contact form: sends through /api/contact (Resend). If no mail service is
  // configured or the site is on static hosting, falls back to a prefilled mailto.
  let contactSending = false;
  const fieldError = (field, msg) => {
    setContactStatus(msg, "error");
    field?.focus();
  };

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (contactSending || !contactSubmitBtn) return;

    const fd = new FormData(contactForm);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const message = String(fd.get("message") || "").trim();
    const website = String(fd.get("website") || "");
    const nameInput = contactForm.elements.namedItem("name");
    const emailInput = contactForm.elements.namedItem("email");
    const messageInput = contactForm.elements.namedItem("message");

    if (!name) return fieldError(nameInput, "Please add your name.");
    if (name.length > 80) return fieldError(nameInput, "Please keep your name under 80 characters.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return fieldError(emailInput, "Please enter a valid email address.");
    if (message.length < 10) return fieldError(messageInput, "Please add a little more detail (at least 10 characters).");
    if (message.length > 3000) return fieldError(messageInput, "Please keep your message under 3,000 characters.");

    contactSending = true;
    const oldLabel = contactSubmitBtn.textContent;
    contactSubmitBtn.disabled = true;
    contactSubmitBtn.textContent = "Sending…";
    setContactStatus("Sending your message…", "pending");

    let sent = false;
    let rejected = null;
    try {
      const res = await fetch(new URL("api/contact", document.baseURI), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.ok) {
        sent = true;
      } else if (res.status === 400 && data && data.error) {
        rejected = data.error;
      }
    } catch {
      /* Offline, static host or preview without functions → mailto fallback below */
    }

    if (sent) {
      contactForm.reset();
      setContactStatus("");
      closeAllModals();
      showToast(`Thanks ${name}! Your message is on its way.`);
    } else if (rejected) {
      setContactStatus(rejected, "error");
    } else {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
      const body = encodeURIComponent(`Hi Ashish,\n\n${message}\n\n— ${name}\n${email}`);
      window.location.href = `mailto:${DATA.brand.email}?subject=${subject}&body=${body}`;
      setContactStatus(
        `Opening your email app with the message ready to send. If nothing happens, email ${DATA.brand.email} directly.`,
        "info",
      );
      showToast("Opening your email app to finish sending…");
    }

    contactSending = false;
    contactSubmitBtn.disabled = false;
    contactSubmitBtn.textContent = oldLabel;
  });

  contactForm?.addEventListener("input", () => {
    if (contactStatus?.dataset.type === "error") setContactStatus("");
  });

  // Delegate modal / palette / copy triggers
  document.addEventListener("click", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    if (!target) return;

    const projBtn = target.closest("[data-open-project]");
    if (projBtn) {
      e.preventDefault();
      closeMobileMenu();
      openProjectModal(projBtn.dataset.openProject);
      return;
    }
    const contactTrigger = target.closest('[data-open-modal="contact"]');
    if (contactTrigger) {
      e.preventDefault();
      closeMobileMenu();
      openContactModal();
      return;
    }
    if (target.closest("[data-open-palette]")) {
      e.preventDefault();
      closeMobileMenu();
      openPalette();
      return;
    }
    if (target.closest("[data-copy-email]")) {
      e.preventDefault();
      copyEmail();
      return;
    }
    const closeBtn = target.closest("[data-close-modal]");
    if (closeBtn) {
      closeAllModals();
      return;
    }
    if (target.classList.contains("modal-backdrop")) {
      closeAllModals();
    }
  });

  $("#copyEmailBtn")?.addEventListener("click", copyEmail);
  $("#modalCopyEmailBtn")?.addEventListener("click", copyEmail);

  // Command Palette
  const goTo = (hash) => {
    closeAllModals(false);
    lastFocusedBeforeModal = null;
    if (hash === "#top" || hash === "#overview") {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
      history.replaceState(null, "", "#top");
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: scrollBehavior, block: "start" });
      history.replaceState(null, "", hash);
    } else {
      window.location.hash = hash;
    }
  };

  const paletteActions = [
    { label: "Go to Top / Hero Skill Stack", meta: "Section", run: () => goTo("#top") },
    { label: "Go to Projects & Build Pipeline", meta: "Section", run: () => goTo("#systems") },
    { label: "Go to Philosophy Quote", meta: "Section", run: () => goTo("#philosophy") },
    { label: "Go to AI Lab & Portfolio Copilot", meta: "Section", run: () => goTo("#ai-lab") },
    { label: "Go to Workflow & Release Checks", meta: "Section", run: () => goTo("#security") },
    { label: "Go to Measured Impact", meta: "Section", run: () => goTo("#reliability") },
    { label: "Go to Contact & Highlights", meta: "Section", run: () => goTo("#contact") },
    { label: "Go to FAQ", meta: "Section", run: () => goTo("#faq") },
    ...Object.values(DATA.projects).map((p) => ({
      label: `Open Case Study: ${p.title.split(" — ")[0]}`,
      meta: "Project",
      run: () => openProjectModal(p.id),
    })),
    {
      label: "Toggle Exploded Skill Stack",
      meta: "Action",
      run: () => {
        goTo("#overview");
        setExploded(!(isoStage && isoStage.classList.contains("is-exploded")));
        setTimeout(() => isoStage?.scrollIntoView({ behavior: scrollBehavior, block: "center" }), 60);
      },
    },
    { label: `Copy Email (${DATA.brand.email})`, meta: "Action", run: copyEmail },
    { label: "Open Contact Form", meta: "Action", run: openContactModal },
    { label: "Open GitHub Profile", meta: "Link", run: () => window.open(DATA.brand.githubUrl, "_blank", "noopener,noreferrer") },
    { label: "Open LinkedIn Profile", meta: "Link", run: () => window.open(DATA.brand.linkedinUrl, "_blank", "noopener,noreferrer") },
  ];

  let paletteHits = [];
  let paletteIndex = 0;

  const runPaletteItem = (item) => {
    if (!item) return;
    closeAllModals(false);
    lastFocusedBeforeModal = null;
    item.run();
  };

  const updatePaletteActive = () => {
    $$(".palette-item", paletteResults || document).forEach((btn, idx) => {
      const active = idx === paletteIndex;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
      if (active) btn.scrollIntoView({ block: "nearest" });
    });
  };

  const renderPalette = (filter = "") => {
    if (!paletteResults) return;
    const q = filter.trim().toLowerCase();
    paletteHits = paletteActions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q),
    );
    paletteIndex = 0;
    paletteResults.innerHTML = paletteHits.length
      ? paletteHits
          .map(
            (item, idx) => `
          <button type="button" class="palette-item${idx === 0 ? " is-active" : ""}" data-pidx="${idx}" role="option" aria-selected="${idx === 0}">
            <span>${escapeHtml(item.label)}</span>
            <small>${escapeHtml(item.meta)}</small>
          </button>`,
          )
          .join("")
      : `<div class="palette-empty">No matches for "${escapeHtml(filter)}". Try “projects”, “FAQ” or “email”.</div>`;

    $$(".palette-item", paletteResults).forEach((btn, idx) => {
      btn.addEventListener("click", () => runPaletteItem(paletteHits[idx]));
      btn.addEventListener("pointermove", () => {
        if (paletteIndex !== idx) {
          paletteIndex = idx;
          updatePaletteActive();
        }
      });
    });
  };

  const openPalette = () => {
    if (!paletteModal || !paletteInput) return;
    openModal(paletteModal, paletteInput);
    paletteInput.value = "";
    renderPalette("");
    setTimeout(() => paletteInput.focus({ preventScroll: true }), 40);
  };

  $("#searchTrigger")?.addEventListener("click", openPalette);
  paletteInput?.addEventListener("input", () => renderPalette(paletteInput.value));
  paletteInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (paletteHits.length) {
        paletteIndex = (paletteIndex + 1) % paletteHits.length;
        updatePaletteActive();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (paletteHits.length) {
        paletteIndex = (paletteIndex - 1 + paletteHits.length) % paletteHits.length;
        updatePaletteActive();
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runPaletteItem(paletteHits[paletteIndex]);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (mobileDrawer && !mobileDrawer.hidden) {
        closeMobileMenu();
        mobileBtn?.focus();
      }
      if (activeModal) closeAllModals();
      return;
    }

    // Keep Tab focus inside the open dialog.
    if (e.key === "Tab" && activeModal) {
      const focusable = getFocusable(activeModal);
      if (!focusable.length) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !activeModal.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !activeModal.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    const activeTag = document.activeElement?.tagName;
    const typing = activeTag === "INPUT" || activeTag === "TEXTAREA" || document.activeElement?.isContentEditable;
    if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
      e.preventDefault();
      if (paletteModal && !paletteModal.hidden) closeAllModals();
      else openPalette();
    }
  });

  /* ------------------------------------------------------------
   * 12. Scroll Reveal, Animated Counters & Sub-Nav Scroll-Spy
   * ------------------------------------------------------------ */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const animateCounter = (el) => {
    const target = Number(el.dataset.countTarget || 0);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterEls = $$("[data-count-target]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.45 },
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  } else {
    counterEls.forEach((el) => animateCounter(el));
  }

  // Floating sub-nav: live scroll-position spy + hide once the dark closing
  // section arrives so the pill never overlaps the CTA, highlights or FAQ.
  const sectionIds = ["systems", "ai-lab", "security", "reliability"];
  const subnavWrapper = $("#subnavWrapper");
  const subnavTabs = $$(".subnav-tab");
  const closingSection = $(".section-closing");
  let subnavHidden = false;

  const updateSubnavVisibility = () => {
    if (!subnavWrapper) return;
    const closingTop = closingSection ? closingSection.getBoundingClientRect().top : Infinity;
    const hide = closingTop < 170;
    if (hide === subnavHidden) return;
    subnavHidden = hide;
    subnavWrapper.classList.toggle("is-hidden", hide);
    subnavWrapper.setAttribute("aria-hidden", String(hide));
    try {
      subnavWrapper.inert = hide;
    } catch {
      /* older browsers: aria-hidden still applied */
    }
  };

  const updateScrollSpy = () => {
    const marker = window.innerHeight * 0.36;
    let activeId = sectionIds[0];
    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= marker) {
        activeId = id;
      }
    }
    subnavTabs.forEach((tab) => {
      const active = tab.dataset.section === activeId;
      tab.classList.toggle("is-active", active);
      if (active) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
    updateSubnavVisibility();
  };

  let spyTick = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!spyTick) {
        spyTick = true;
        requestAnimationFrame(() => {
          updateScrollSpy();
          spyTick = false;
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", updateScrollSpy);
  updateScrollSpy();
})();
