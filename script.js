document.addEventListener("DOMContentLoaded", () => {
  // 1. Reading progress bar, floating top button & active nav link
  const progressBar = document.getElementById("progressBar");
  const floatingTop = document.getElementById("floatingTop");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main > section");

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;
    if (floatingTop) floatingTop.classList.toggle("show", scrollTop > 420);

    let currentId = sections[0]?.id || "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 130) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  floatingTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Light / Dark theme toggle
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("research-theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    if (themeToggle) themeToggle.textContent = "☀️";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = document.body.classList.toggle("dark");
      themeToggle.textContent = isDark ? "☀️" : "🌙";
      localStorage.setItem("research-theme", isDark ? "dark" : "light");
    });
  }

  // 4. Reveal on scroll + smooth animated control meters
  const revealEls = document.querySelectorAll(".reveal");
  const meterSpans = document.querySelectorAll(".meter span[data-width]");
  meterSpans.forEach((sp) => (sp.style.width = "0%"));

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            entry.target.querySelectorAll(".meter span[data-width]").forEach((sp, idx) => {
              setTimeout(() => {
                sp.style.width = sp.dataset.width;
              }, 160 + idx * 140);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
    meterSpans.forEach((sp) => (sp.style.width = sp.dataset.width));
  }

  // 4b. Smooth animated count-up for hero stat numbers
  const statNums = document.querySelectorAll(".stat-num[data-count]");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    statNums.forEach((el) => {
      const target = Number(el.dataset.count);
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(tick);
        else el.textContent = String(target);
      };
      requestAnimationFrame(tick);
    });
  }

  // 4c. Mouse-follow spotlight & gentle 3D tilt on cards
  const spotlightCards = document.querySelectorAll(
    ".stat-card, .control-card, .mini-card, .error-card, .layer-card, .rec-item"
  );
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    spotlightCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);

        if (card.classList.contains("tilt-card")) {
          const rx = ((y - rect.height / 2) / rect.height) * -9;
          const ry = ((x - rect.width / 2) / rect.width) * 9;
          card.style.transform = `translateY(-6px) perspective(650px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        }
      });
      card.addEventListener("mouseleave", () => {
        if (card.classList.contains("tilt-card")) {
          card.style.transform = "";
        }
      });
    });
  }

  // 5. Section 1 Tabs
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    });
  });

  // 6. Section 3 Error Filter
  const filterBtns = document.querySelectorAll(".filter-btn");
  const errorCards = document.querySelectorAll(".error-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      errorCards.forEach((card) => {
        const match = filter === "all" || card.dataset.severity === filter;
        card.classList.toggle("hidden", !match);
        if (match) {
          card.classList.remove("pop-in");
          void card.offsetWidth;
          card.classList.add("pop-in");
        }
      });
    });
  });

  // 7. Interactive Mini-Lab: Spot the AI Error
  const labCases = [
    {
      quote:
        "«أكدت دراسة نُشرت عام 2024 في مجلة (Journal of Arabic AI Ethics) للباحث أحمد المنصور (العدد 14، ص 55–80) أن 92% من المؤسسات تخلّت عن المراجعة البشرية كلياً.»",
      options: ["التلفيق المرجعي", "التسطيح الأسلوبي", "فقدان السياق الثقافي"],
      answer: 0,
      explanation:
        "أحسنت! هذا نموذج كلاسيكي للتلفيق المرجعي: اسم مجلة ومؤلف ورقم عدد وصفحات تبدو مقنعة شكلياً، لكنها غالباً مختلقة دون ربط بقاعدة بيانات ببليوغرافية حقيقية.",
    },
    {
      quote:
        "«ارتفعت مبيعات المثلجات في المدينة بالتزامن مع ارتفاع حالات الغرق، وهذا يثبت بما لا يدع مجالاً للشك أن تناول المثلجات يسبب الغرق مباشرة.»",
      options: ["التحيز الخوارزمي", "الأخطاء المنطقية والاستدلالية", "الإخفاق القانوني"],
      answer: 1,
      explanation:
        "صحيح! هذا خطأ منطقي واستدلالي واضح (الخلط بين الارتباط والسببية)؛ فالعامل المشترك الحقيقي هو فصل الصيف وارتفاع درجات الحرارة.",
    },
    {
      quote:
        "«ينبغي عند إعداد الإعلانات الرمضانية أن نُظهر العائلة وهي تحتفل بتبادل الهدايا أسفل شجرة مزينة مع وجبة منتصف النهار التقليدية.»",
      options: ["الهلوسة المعلوماتية", "التلفيق المرجعي", "فقدان السياق الثقافي واللغوي"],
      answer: 2,
      explanation:
        "ممتاز! هذا مثال لفقدان السياق الثقافي، ناتج عن هيمنة بيانات التدريب الغربية على أوزان النموذج وتجاهل الخصوصية الدينية والثقافية للجمهور العربي.",
    },
  ];

  let labIndex = 0;
  let labScore = 0;

  const labStep = document.getElementById("labStep");
  const labQuote = document.getElementById("labQuote");
  const labOptions = document.getElementById("labOptions");
  const labFeedback = document.getElementById("labFeedback");
  const labScoreEl = document.getElementById("labScore");
  const labNextBtn = document.getElementById("labNextBtn");
  const labRestartBtn = document.getElementById("labRestartBtn");

  const renderLabCase = () => {
    const item = labCases[labIndex];
    labStep.textContent = `حالة ${labIndex + 1} من ${labCases.length}`;
    labQuote.textContent = item.quote;
    labOptions.innerHTML = "";
    labFeedback.hidden = true;
    labNextBtn.hidden = true;
    labRestartBtn.hidden = true;

    item.options.forEach((optText, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lab-option";
      btn.textContent = optText;
      btn.addEventListener("click", () => handleLabChoice(idx, btn));
      labOptions.appendChild(btn);
    });
  };

  const handleLabChoice = (selectedIdx, clickedBtn) => {
    const item = labCases[labIndex];
    const buttons = labOptions.querySelectorAll(".lab-option");
    buttons.forEach((b) => (b.disabled = true));

    if (selectedIdx === item.answer) {
      labScore++;
      clickedBtn.classList.add("correct");
      labFeedback.textContent = item.explanation;
    } else {
      clickedBtn.classList.add("wrong");
      buttons[item.answer].classList.add("correct");
      labFeedback.textContent = `إجابة غير دقيقة. الصحيح هو: "${item.options[item.answer]}". ${item.explanation}`;
    }

    labScoreEl.textContent = `النتيجة: ${labScore} / ${labCases.length}`;
    labFeedback.hidden = false;

    if (labIndex < labCases.length - 1) {
      labNextBtn.hidden = false;
    } else {
      labRestartBtn.hidden = false;
    }
  };

  labNextBtn?.addEventListener("click", () => {
    labIndex++;
    renderLabCase();
  });

  labRestartBtn?.addEventListener("click", () => {
    labIndex = 0;
    labScore = 0;
    labScoreEl.textContent = `النتيجة: 0 / ${labCases.length}`;
    renderLabCase();
  });

  if (labQuote) renderLabCase();

  // 8. Interactive QI_net Weighted Quality Calculator
  const dimensions = [
    {
      name: "1. الدقة المعرفية والتحقق",
      weight: 0.3,
      note: "مطابقة يدوية مع مصادر أولية محكمة وقواعد بيانات رسمية.",
      pre: 2.5,
      post: 4.5,
    },
    {
      name: "2. السلامة الأخلاقية والحياد",
      weight: 0.2,
      note: "قائمة فحص أخلاقي وتقييم مستقل من محكمين اثنين.",
      pre: 2.8,
      post: 4.2,
    },
    {
      name: "3. التماسك المنطقي والمنهجي",
      weight: 0.15,
      note: "تحليل بنية الحجة عبر نموذج تحكيم منهجي موحد.",
      pre: 2.9,
      post: 4.1,
    },
    {
      name: "4. الملاءمة السياقية والثقافية",
      weight: 0.15,
      note: "استبانة تقييم متخصصة من خبراء المجال المستهدف.",
      pre: 2.6,
      post: 4.0,
    },
    {
      name: "5. الأصالة والعمق الأسلوبي",
      weight: 0.1,
      note: "تقييم نوعي مقارن بين النص الآلي والنص المحرر بشرياً.",
      pre: 2.4,
      post: 3.9,
    },
    {
      name: "6. كفاءة الإنتاج والجدوى",
      weight: 0.1,
      note: "الفرق بين زمن التأليف البشري وزمن (التوليد + المراجعة).",
      pre: 3.6,
      post: 3.5,
    },
  ];

  const state = dimensions.map((d) => ({ pre: d.pre, post: d.post }));
  const tbody = document.getElementById("calcTableBody");
  const qiResult = document.getElementById("qiResult");
  const preScoreText = document.getElementById("preScoreText");
  const postScoreText = document.getElementById("postScoreText");
  const preBar = document.getElementById("preBar");
  const postBar = document.getElementById("postBar");
  const qiVerdict = document.getElementById("qiVerdict");
  const resetCalcBtn = document.getElementById("resetCalcBtn");

  const updateCalc = () => {
    let sumPre = 0;
    let sumPost = 0;
    dimensions.forEach((d, i) => {
      sumPre += d.weight * state[i].pre;
      sumPost += d.weight * state[i].post;
    });

    const qi = sumPre > 0 ? ((sumPost - sumPre) / sumPre) * 100 : 0;
    const sign = qi >= 0 ? "+" : "";
    qiResult.textContent = `${sign}${qi.toFixed(1)}%`;
    preScoreText.textContent = `${sumPre.toFixed(2)} / 5`;
    postScoreText.textContent = `${sumPost.toFixed(2)} / 5`;
    preBar.style.width = `${(sumPre / 5) * 100}%`;
    postBar.style.width = `${(sumPost / 5) * 100}%`;

    qiVerdict.classList.remove("warn", "neg");
    if (qi >= 25) {
      qiVerdict.textContent = "تحسن جوهري ومرتفع: المراجعة البشرية أضافت قيمة معرفية واضحة.";
    } else if (qi >= 5) {
      qiVerdict.textContent = "تحسن معتدل: راجع طبقات التحقق المصدري والتدقيق الثقافي لرفع الجودة.";
      qiVerdict.classList.add("warn");
    } else {
      qiVerdict.textContent = "أثر منخفض أو سلبي: قد تكون الكتابة البشرية المباشرة أجدى لهذه المهمة.";
      qiVerdict.classList.add("neg");
    }
  };

  const renderCalcTable = () => {
    if (!tbody) return;
    tbody.innerHTML = "";
    dimensions.forEach((d, i) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><span class="dim-title">${d.name}</span></td>
        <td><span class="weight-pill">${Math.round(d.weight * 100)}%</span></td>
        <td><span class="dim-sub">${d.note}</span></td>
        <td>
          <input type="range" class="score-input" min="1" max="5" step="0.1" value="${state[i].pre}" data-type="pre" data-idx="${i}" aria-label="${d.name} قبل المراجعة">
          <span class="score-val" id="val-pre-${i}">${state[i].pre.toFixed(1)}</span>
        </td>
        <td>
          <input type="range" class="score-input" min="1" max="5" step="0.1" value="${state[i].post}" data-type="post" data-idx="${i}" aria-label="${d.name} بعد المراجعة">
          <span class="score-val" id="val-post-${i}">${state[i].post.toFixed(1)}</span>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".score-input").forEach((input) => {
      input.addEventListener("input", () => {
        const idx = Number(input.dataset.idx);
        const type = input.dataset.type;
        const val = Number(input.value);
        state[idx][type] = val;
        const label = document.getElementById(`val-${type}-${idx}`);
        if (label) label.textContent = val.toFixed(1);
        updateCalc();
      });
    });

    updateCalc();
  };

  resetCalcBtn?.addEventListener("click", () => {
    dimensions.forEach((d, i) => {
      state[i].pre = d.pre;
      state[i].post = d.post;
    });
    renderCalcTable();
  });

  renderCalcTable();

  // 9. Reviewer Pre-Publish Checklist
  const checks = document.querySelectorAll(".review-check");
  const checklistStatus = document.getElementById("checklistStatus");

  const updateChecklist = () => {
    let done = 0;
    checks.forEach((ch) => {
      ch.parentElement.classList.toggle("done", ch.checked);
      if (ch.checked) done++;
    });
    if (checklistStatus) {
      checklistStatus.textContent =
        done === checks.length
          ? "جاهز للنشر الموثّق ✓"
          : `${done} من ${checks.length} مكتمل`;
    }
  };

  checks.forEach((ch) => ch.addEventListener("change", updateChecklist));
});
