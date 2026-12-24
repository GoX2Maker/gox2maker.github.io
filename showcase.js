(() => {
  /* =========================================================
     1. SHARED CLIPBOARD HELPER & CONSULTATION COPY
     ========================================================= */
  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  const CONSULT_COPY_TEXT = {
    home: "업무 자동화 쇼케이스를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 검산·승인 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    "demo-report":
      "정기 보고서 자동화 데모를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 검산·승인·보고서 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    "demo-doc-ai":
      "거래처 명세서 AI 자동 대조 데모를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 검산·승인 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    case: "D사 정기 보고서 자동화 구축 사례를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 정기 보고서·발송 시스템 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    hub: "Gox2Maker 구축 사례 목록을 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 검산·승인 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    pricing:
      "제작 비용과 진행 절차를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 검산·승인 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
  };

  let popoverReturnBtn = null;
  let dockReturnBtn = null;

  function closeFloatingCopyFallbacks() {
    document
      .querySelectorAll(".copy-fallback-box--popover, .copy-fallback-box--dock")
      .forEach((el) => {
        el.hidden = true;
      });
  }

  function buildCopyFallbackBox(extraClass, getFocusTarget) {
    const box = document.createElement("div");
    box.className = extraClass ? `copy-fallback-box ${extraClass}` : "copy-fallback-box";
    box.innerHTML = `
      <div class="copy-fallback-head">
        <span>자동 복사가 제한된 환경입니다. 아래 문구를 직접 선택해 복사해 주세요.</span>
        <button type="button" class="copy-fallback-close" aria-label="복사 안내 닫기">닫기</button>
      </div>
      <textarea class="copy-fallback-input" rows="3" readonly aria-label="복사용 문의 문구"></textarea>
    `;
    const closeBtn = box.querySelector(".copy-fallback-close");
    const inputEl = box.querySelector(".copy-fallback-input");
    closeBtn.addEventListener("click", () => {
      box.hidden = true;
      const target = typeof getFocusTarget === "function" ? getFocusTarget() : null;
      if (target && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    });
    inputEl.addEventListener("focus", () => inputEl.select());
    inputEl.addEventListener("click", () => inputEl.select());
    return box;
  }

  function showInlineCopyFallback(anchorBtn, text) {
    const inTocActions = anchorBtn.closest(".case-toc-actions");
    const inMobileDock = anchorBtn.closest(".case-mobile-dock");
    let box = null;

    if (inTocActions) {
      popoverReturnBtn = anchorBtn;
      const tocHost = anchorBtn.closest(".case-toc-inner") || anchorBtn.closest(".case-toc-bar");
      if (!tocHost) return;
      document.querySelectorAll(".copy-fallback-box--dock").forEach((el) => {
        el.hidden = true;
      });
      box = tocHost.querySelector(".copy-fallback-box--popover");
      if (!box) {
        box = buildCopyFallbackBox("copy-fallback-box--popover", () => popoverReturnBtn);
        tocHost.appendChild(box);
      }
    } else if (inMobileDock) {
      dockReturnBtn = anchorBtn;
      document.querySelectorAll(".copy-fallback-box--popover").forEach((el) => {
        el.hidden = true;
      });
      const nextEl = inMobileDock.nextElementSibling;
      if (nextEl && nextEl.classList.contains("copy-fallback-box--dock")) {
        box = nextEl;
      } else {
        box = buildCopyFallbackBox("copy-fallback-box--dock", () => dockReturnBtn);
        inMobileDock.insertAdjacentElement("afterend", box);
      }
    } else {
      const host =
        anchorBtn.closest(".artifact-actions, .demo-header-actions, .step2-share-row") ||
        anchorBtn.parentElement ||
        anchorBtn;
      box = host.nextElementSibling;
      if (!box || !box.classList.contains("copy-fallback-box")) {
        box = buildCopyFallbackBox("", () => anchorBtn);
        host.insertAdjacentElement("afterend", box);
      }
    }

    const ta = box.querySelector(".copy-fallback-input");
    ta.value = text;
    box.hidden = false;
    requestAnimationFrame(() => {
      ta.focus({ preventScroll: true });
      ta.select();
    });
  }

  function hideInlineCopyFallback(anchorBtn) {
    if (anchorBtn.closest(".case-toc-actions")) {
      document.querySelectorAll(".copy-fallback-box--popover").forEach((el) => {
        el.hidden = true;
      });
      return;
    }
    if (anchorBtn.closest(".case-mobile-dock")) {
      document.querySelectorAll(".copy-fallback-box--dock").forEach((el) => {
        el.hidden = true;
      });
      return;
    }
    const host =
      anchorBtn.closest(".artifact-actions, .demo-header-actions, .step2-share-row") ||
      anchorBtn.parentElement ||
      anchorBtn;
    const box = host && host.nextElementSibling;
    if (box && box.classList.contains("copy-fallback-box")) {
      box.hidden = true;
    }
  }

  document.querySelectorAll("[data-copy-consult], #btnCopyConsult").forEach((btn) => {
    if (btn.dataset.copyBound === "1") return;
    btn.dataset.copyBound = "1";
    const defaultLabel = btn.textContent.trim();
    const isShort = btn.dataset.copyShort === "1";
    let rawCtx = btn.dataset.copyConsult || "";
    if (!rawCtx || rawCtx === "demo") {
      if (btn.closest("#view-demo-doc-ai")) {
        rawCtx = "demo-doc-ai";
      } else if (document.getElementById("view-demo-report")) {
        rawCtx = "demo-report";
      } else {
        rawCtx = "case";
      }
    }
    let timer = null;

    btn.addEventListener("click", async () => {
      const useCompactLabel =
        isShort || window.innerWidth <= 680 || (btn.offsetWidth > 0 && btn.offsetWidth < 220);
      const copyText = CONSULT_COPY_TEXT[rawCtx] || CONSULT_COPY_TEXT["demo-report"];
      const ok = await copyToClipboard(copyText);
      if (timer) clearTimeout(timer);
      if (ok) {
        hideInlineCopyFallback(btn);
        btn.textContent = useCompactLabel ? "복사 완료 ✓" : "복사 완료 (채팅창에 붙여넣기)";
      } else {
        btn.textContent = useCompactLabel ? "직접 복사" : "아래 문구 직접 복사";
        showInlineCopyFallback(btn, copyText);
      }
      timer = setTimeout(() => {
        btn.textContent = defaultLabel;
        timer = null;
      }, 2400);
    });
  });

  /* =========================================================
     2. CASE STUDY INTERACTIONS (FAQ + Image Lightbox)
     ========================================================= */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  const btnFaqToggleAll = document.getElementById("btnFaqToggleAll");

  function setFaqItemOpen(item, isOpen) {
    const btn = item.querySelector(".faq-q");
    const panel = item.querySelector(".faq-a");
    item.dataset.open = String(isOpen);
    if (btn) btn.setAttribute("aria-expanded", String(isOpen));
    if (panel) panel.hidden = !isOpen;
  }

  function syncFaqToggleAll() {
    if (!btnFaqToggleAll || faqItems.length === 0) return;
    const allOpen = faqItems.every((item) => item.dataset.open === "true");
    btnFaqToggleAll.textContent = allOpen ? "모두 접기" : "모두 펼치기";
    btnFaqToggleAll.setAttribute("aria-pressed", String(allOpen));
  }

  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    setFaqItemOpen(item, item.dataset.open === "true");
    btn.addEventListener("click", () => {
      setFaqItemOpen(item, item.dataset.open !== "true");
      syncFaqToggleAll();
    });
  });

  if (btnFaqToggleAll && faqItems.length > 0) {
    syncFaqToggleAll();
    btnFaqToggleAll.addEventListener("click", () => {
      const allOpen = faqItems.every((item) => item.dataset.open === "true");
      const nextOpen = !allOpen;
      faqItems.forEach((item) => setFaqItemOpen(item, nextOpen));
      syncFaqToggleAll();
    });
  }

  const zoomFigures = document.querySelectorAll("[data-zoomable]");
  if (zoomFigures.length > 0) {
    let lightbox = document.getElementById("imageLightbox");
    if (!lightbox) {
      lightbox = document.createElement("div");
      lightbox.id = "imageLightbox";
      lightbox.className = "lightbox";
      lightbox.setAttribute("role", "dialog");
      lightbox.setAttribute("aria-modal", "true");
      lightbox.setAttribute("aria-labelledby", "lightboxCaption");
      lightbox.hidden = true;
      lightbox.innerHTML = `
        <div class="lightbox-backdrop" data-lightbox-close></div>
        <div class="lightbox-dialog">
          <div class="lightbox-bar">
            <p class="lightbox-caption" id="lightboxCaption"></p>
            <div class="lightbox-actions">
              <button type="button" class="lightbox-zoom" id="btnZoomLightbox" aria-pressed="false">2× 확대</button>
              <button type="button" class="lightbox-close" id="btnCloseLightbox" aria-label="확대 화면 닫기">닫기 ✕</button>
            </div>
          </div>
          <div class="lightbox-stage">
            <img id="lightboxImg" src="" alt="" />
          </div>
        </div>
      `;
      document.body.appendChild(lightbox);
    }

    const lightboxStage = lightbox.querySelector(".lightbox-stage");
    const lightboxImg = lightbox.querySelector("#lightboxImg");
    const lightboxCaption = lightbox.querySelector("#lightboxCaption");
    const btnZoomLightbox = lightbox.querySelector("#btnZoomLightbox");
    const btnCloseLightbox = lightbox.querySelector("#btnCloseLightbox");
    const lightboxBackdrop = lightbox.querySelector("[data-lightbox-close]");
    let lightboxTriggerEl = null;
    let isLightboxZoomed = false;

    if (lightboxImg) {
      lightboxImg.setAttribute("draggable", "false");
    }

    function setLightboxZoom(nextZoomed) {
      isLightboxZoomed = Boolean(nextZoomed);
      if (lightboxStage) {
        lightboxStage.classList.toggle("is-zoomed", isLightboxZoomed);
        lightboxStage.scrollTop = 0;
        lightboxStage.scrollLeft = 0;
      }
      if (btnZoomLightbox) {
        btnZoomLightbox.textContent = isLightboxZoomed ? "원래 크기" : "2× 확대";
        btnZoomLightbox.setAttribute("aria-pressed", String(isLightboxZoomed));
      }
    }

    function openLightbox(fig) {
      const img = fig.querySelector("img");
      if (!img) return;
      const captionSource =
        fig.dataset.caption ||
        (fig.querySelector(".caption-text") && fig.querySelector(".caption-text").textContent) ||
        (fig.querySelector("figcaption") && fig.querySelector("figcaption").textContent) ||
        img.alt ||
        "";

      lightboxTriggerEl =
        document.activeElement instanceof HTMLElement && fig.contains(document.activeElement)
          ? document.activeElement
          : fig;
      setLightboxZoom(false);
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || "";
      lightboxCaption.textContent = captionSource.replace(/누르면 크게 보기/g, "").trim();
      lightbox.hidden = false;
      closeFloatingCopyFallbacks();
      document.body.classList.add("is-modal-open");
      requestAnimationFrame(() => {
        btnCloseLightbox.focus({ preventScroll: true });
      });
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      setLightboxZoom(false);
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
      document.body.classList.remove("is-modal-open");
      if (lightboxTriggerEl && typeof lightboxTriggerEl.focus === "function") {
        lightboxTriggerEl.focus({ preventScroll: true });
      }
      lightboxTriggerEl = null;
    }

    zoomFigures.forEach((fig) => {
      if (!fig.hasAttribute("tabindex")) fig.setAttribute("tabindex", "0");
      if (!fig.hasAttribute("role")) fig.setAttribute("role", "button");
      fig.addEventListener("click", () => openLightbox(fig));
      fig.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(fig);
        }
      });
    });

    if (btnZoomLightbox) {
      btnZoomLightbox.addEventListener("click", () => {
        setLightboxZoom(!isLightboxZoomed);
      });
    }

    if (lightboxStage && lightboxImg) {
      let pointerActive = false;
      let isMouseDragging = false;
      let suppressNextImgClick = false;
      let downX = 0;
      let downY = 0;
      let downScrollLeft = 0;
      let downScrollTop = 0;

      lightboxStage.addEventListener("pointerdown", (e) => {
        if (typeof e.button === "number" && e.button !== 0) return;
        pointerActive = true;
        suppressNextImgClick = false;
        downX = e.clientX;
        downY = e.clientY;
        downScrollLeft = lightboxStage.scrollLeft;
        downScrollTop = lightboxStage.scrollTop;
        isMouseDragging = isLightboxZoomed && e.pointerType === "mouse";
      });

      window.addEventListener("pointermove", (e) => {
        if (!pointerActive || lightbox.hidden) return;
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if (Math.hypot(dx, dy) > 8) {
          suppressNextImgClick = true;
        }
        if (isMouseDragging && isLightboxZoomed) {
          lightboxStage.scrollLeft = downScrollLeft - dx;
          lightboxStage.scrollTop = downScrollTop - dy;
        }
      });

      lightboxStage.addEventListener(
        "scroll",
        () => {
          if (!pointerActive) return;
          if (
            Math.abs(lightboxStage.scrollLeft - downScrollLeft) > 4 ||
            Math.abs(lightboxStage.scrollTop - downScrollTop) > 4
          ) {
            suppressNextImgClick = true;
          }
        },
        { passive: true }
      );

      const endPointer = () => {
        pointerActive = false;
        isMouseDragging = false;
      };
      window.addEventListener("pointerup", endPointer);
      window.addEventListener("pointercancel", endPointer);

      lightboxImg.addEventListener("click", () => {
        if (suppressNextImgClick) {
          suppressNextImgClick = false;
          return;
        }
        setLightboxZoom(!isLightboxZoomed);
      });
    }

    btnCloseLightbox.addEventListener("click", closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

    window.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "Tab") {
        const focusables = [btnZoomLightbox, btnCloseLightbox].filter(
          (el) => el && !el.disabled && el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        } else if (!lightbox.contains(document.activeElement)) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    });
  }

  const heroCtaEl = document.querySelector(".case-hero .artifact-actions");
  const bottomCtaEl = document.querySelector(".case-bottom-cta");
  let refreshCaseScrollState = null;

  if (heroCtaEl && bottomCtaEl) {
    let heroCtaVisible = true;
    let bottomCtaVisible = false;

    const applyFloatingCtaState = (fromObserver = false) => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 0;
      const heroRect = heroCtaEl.getBoundingClientRect();
      const bottomRect = bottomCtaEl.getBoundingClientRect();
      if (!fromObserver) {
        heroCtaVisible = heroRect.bottom > 0 && heroRect.top < vh;
        bottomCtaVisible = bottomRect.bottom > 0 && bottomRect.top < vh;
      }
      const shouldShow =
        !heroCtaVisible &&
        heroRect.bottom <= 0 &&
        !bottomCtaVisible &&
        bottomRect.top >= vh;
      const wasShowing = document.body.classList.contains("show-floating-cta");
      if (wasShowing !== shouldShow) {
        document.body.classList.toggle("show-floating-cta", shouldShow);
      }
      if (!shouldShow) {
        closeFloatingCopyFallbacks();
      }
    };

    if ("IntersectionObserver" in window) {
      const ctaObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === heroCtaEl) {
              heroCtaVisible = entry.isIntersecting;
            } else if (entry.target === bottomCtaEl) {
              bottomCtaVisible = entry.isIntersecting;
            }
          });
          applyFloatingCtaState(true);
        },
        { threshold: 0 }
      );
      ctaObserver.observe(heroCtaEl);
      ctaObserver.observe(bottomCtaEl);
    }

    window.addEventListener("scroll", () => applyFloatingCtaState(false), { passive: true });
    window.addEventListener("resize", () => applyFloatingCtaState(false));
    window.addEventListener("hashchange", () => applyFloatingCtaState(false));
    refreshCaseScrollState = () => applyFloatingCtaState(false);
    applyFloatingCtaState(false);
  }

  const tocLinksContainer = document.querySelector(".case-toc-links");
  const tocLinks = Array.from(
    document.querySelectorAll('.case-toc-links a[href^="#"], .case-toc-inner > a[href^="#"]')
  );
  const tocTargets = tocLinks
    .map((link) => {
      const id = (link.getAttribute("href") || "").slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { id, link, section } : null;
    })
    .filter(Boolean);

  if (tocTargets.length > 0) {
    let activeTocId = "";
    let lockedTocId = "";
    let lockTimer = null;

    const tocBarEl = document.querySelector(".case-toc-bar");
    const syncTocScrollFade = () => {
      if (!tocBarEl || !tocLinksContainer) return;
      tocBarEl.classList.toggle("is-toc-scrolled", tocLinksContainer.scrollLeft > 4);
    };
    if (tocLinksContainer) {
      tocLinksContainer.addEventListener("scroll", syncTocScrollFade, { passive: true });
      syncTocScrollFade();
    }

    const scrollTocLinkIntoBar = (link) => {
      if (!tocLinksContainer) return;
      if (tocLinksContainer.scrollWidth <= tocLinksContainer.clientWidth + 2) return;
      const cRect = tocLinksContainer.getBoundingClientRect();
      const lRect = link.getBoundingClientRect();
      const rightSafeEdge = cRect.right - 40;
      if (lRect.left < cRect.left + 10 || lRect.right > rightSafeEdge) {
        const isFirst = tocTargets[0] && tocTargets[0].link === link;
        const offsetLeft = link.offsetLeft - tocLinksContainer.offsetLeft;
        const desired = isFirst ? 0 : Math.max(0, offsetLeft - 14);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        tocLinksContainer.scrollTo({
          left: desired,
          behavior: reduced ? "auto" : "smooth",
        });
      }
    };

    const setActiveToc = (nextId, syncBarScroll = true) => {
      if (activeTocId === nextId) return;
      activeTocId = nextId;
      tocTargets.forEach(({ id, link }) => {
        if (id === nextId) {
          link.setAttribute("aria-current", "location");
          if (syncBarScroll) scrollTocLinkIntoBar(link);
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const computeActiveTocFromScroll = () => {
      if (lockedTocId) {
        setActiveToc(lockedTocId, false);
        return;
      }
      const vh = window.innerHeight || document.documentElement.clientHeight || 0;
      const scrollBottom = window.scrollY + vh;
      const docHeight = document.documentElement.scrollHeight;
      if (window.scrollY > 40 && scrollBottom >= docHeight - 16) {
        setActiveToc(tocTargets[tocTargets.length - 1].id);
        return;
      }
      const activationLine = Math.max(150, Math.round(vh * 0.28));
      let candidateId = "";
      for (const item of tocTargets) {
        const rect = item.section.getBoundingClientRect();
        if (rect.top <= activationLine) {
          candidateId = item.id;
        } else {
          break;
        }
      }
      setActiveToc(candidateId);
    };

    tocTargets.forEach(({ id, link }) => {
      link.addEventListener("click", () => {
        lockedTocId = id;
        setActiveToc(id, true);
        if (lockTimer) clearTimeout(lockTimer);
        lockTimer = setTimeout(() => {
          lockedTocId = "";
          lockTimer = null;
          computeActiveTocFromScroll();
        }, 700);
      });
    });

    if ("IntersectionObserver" in window) {
      const spyObserver = new IntersectionObserver(
        () => {
          computeActiveTocFromScroll();
        },
        {
          rootMargin: "-15% 0px -55% 0px",
          threshold: [0, 0.1, 0.5, 1],
        }
      );
      tocTargets.forEach(({ section }) => spyObserver.observe(section));
    }

    window.addEventListener("scroll", computeActiveTocFromScroll, { passive: true });
    window.addEventListener("resize", computeActiveTocFromScroll);
    window.addEventListener("hashchange", () => {
      const hashId = (window.location.hash || "").slice(1);
      if (tocTargets.some((t) => t.id === hashId)) {
        setActiveToc(hashId, true);
      } else {
        computeActiveTocFromScroll();
      }
    });

    const prevRefresh = refreshCaseScrollState;
    refreshCaseScrollState = () => {
      if (prevRefresh) prevRefresh();
      computeActiveTocFromScroll();
    };

    const initHashId = (window.location.hash || "").slice(1);
    if (tocTargets.some((t) => t.id === initHashId)) {
      setActiveToc(initHashId, true);
    } else {
      computeActiveTocFromScroll();
    }
  }

  if (refreshCaseScrollState) {
    faqItems.forEach((item) => {
      const btn = item.querySelector(".faq-q");
      if (btn) btn.addEventListener("click", () => requestAnimationFrame(refreshCaseScrollState));
    });
    if (btnFaqToggleAll) {
      btnFaqToggleAll.addEventListener("click", () => requestAnimationFrame(refreshCaseScrollState));
    }
  }

  const scopeTabsWrap = document.querySelector(".scope-compare-tabs");
  const scopeGrid = document.querySelector("#scope-budget .scope-grid");
  if (scopeTabsWrap && scopeGrid) {
    const scopeTabs = Array.from(scopeTabsWrap.querySelectorAll("[data-scope-tab]"));
    const scopePanels = Array.from(scopeGrid.querySelectorAll("[data-scope-panel]"));
    if (scopeTabs.length > 0 && scopePanels.length > 0) {
      scopeGrid.classList.add("is-tabbed");

      const activateScopeTab = (targetKey, focusTab = false) => {
        scopeTabs.forEach((tab) => {
          const isSelected = tab.dataset.scopeTab === targetKey;
          tab.classList.toggle("is-selected", isSelected);
          tab.setAttribute("aria-selected", String(isSelected));
          tab.setAttribute("tabindex", isSelected ? "0" : "-1");
          const stateEl = tab.querySelector("[data-scope-tab-state]");
          if (stateEl) {
            stateEl.textContent = isSelected ? "상세 보기 ✓" : "상세 보기";
          }
          if (isSelected && focusTab) {
            tab.focus({ preventScroll: true });
          }
        });

        scopePanels.forEach((panel) => {
          const isActive = panel.dataset.scopePanel === targetKey;
          panel.classList.toggle("is-active", isActive);
          if (!panel.hasAttribute("role")) {
            panel.setAttribute("role", "tabpanel");
          }
          if (!panel.hasAttribute("aria-labelledby") && panel.dataset.scopePanel) {
            panel.setAttribute("aria-labelledby", `scope-tab-${panel.dataset.scopePanel}`);
          }
        });

        if (typeof refreshCaseScrollState === "function") {
          requestAnimationFrame(refreshCaseScrollState);
        }
      };

      const initialTab =
        scopeTabs.find((t) => t.getAttribute("aria-selected") === "true") || scopeTabs[0];
      activateScopeTab(initialTab.dataset.scopeTab || "system", false);

      scopeTabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => {
          activateScopeTab(tab.dataset.scopeTab, false);
        });

        tab.addEventListener("keydown", (e) => {
          let nextIdx = -1;
          if (e.key === "ArrowRight") {
            nextIdx = (idx + 1) % scopeTabs.length;
          } else if (e.key === "ArrowLeft") {
            nextIdx = (idx - 1 + scopeTabs.length) % scopeTabs.length;
          } else if (e.key === "Home") {
            nextIdx = 0;
          } else if (e.key === "End") {
            nextIdx = scopeTabs.length - 1;
          }
          if (nextIdx !== -1) {
            e.preventDefault();
            activateScopeTab(scopeTabs[nextIdx].dataset.scopeTab, true);
          }
        });
      });
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const openPopover = document.querySelector(".copy-fallback-box--popover:not([hidden])");
    const openDock = document.querySelector(".copy-fallback-box--dock:not([hidden])");
    if (openPopover) {
      openPopover.hidden = true;
      if (popoverReturnBtn && typeof popoverReturnBtn.focus === "function") {
        popoverReturnBtn.focus({ preventScroll: true });
      }
    } else if (openDock) {
      openDock.hidden = true;
      if (dockReturnBtn && typeof dockReturnBtn.focus === "function") {
        dockReturnBtn.focus({ preventScroll: true });
      }
    }
  });

  const caseFilterBar = document.getElementById("caseCategoryFilters");
  const caseCards = document.querySelectorAll("[data-case-card]");
  if (caseFilterBar && caseCards.length >= 5) {
    caseFilterBar.hidden = false;
    const filterBtns = caseFilterBar.querySelectorAll("[data-case-filter]");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.caseFilter;
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        caseCards.forEach((card) => {
          const cats = (card.dataset.caseCategory || "").split(/\s+/);
          card.hidden = target !== "all" && !cats.includes(target);
        });
      });
    });
  }

  /* =========================================================
     3. GALLERY <-> LIVE DEMO ROUTING (index.html only)
     ========================================================= */
  const viewCatalog = document.getElementById("view-catalog");
  const viewDemoReport = document.getElementById("view-demo-report");
  const viewDemoDocAi = document.getElementById("view-demo-doc-ai");
  if (!viewCatalog || !viewDemoReport) return;

  const catalogHeading = document.getElementById("catalogHeading");
  const demoHeading = document.getElementById("demoHeading");
  const docAiHeading = document.getElementById("docAiHeading");

  function applyRoute(userTriggered = false) {
    const hash = window.location.hash || "#catalog";
    const isReportDemo = hash === "#demo/report-automation" || hash === "#demo-report";
    const isDocAiDemo = Boolean(
      viewDemoDocAi && (hash === "#demo-doc-ai" || hash === "#demo/doc-automation")
    );
    const isCatalog = !isReportDemo && !isDocAiDemo;

    document.body.classList.toggle("is-demo-route", isReportDemo);
    document.body.classList.toggle("is-doc-ai-route", isDocAiDemo);
    viewCatalog.hidden = !isCatalog;
    viewDemoReport.hidden = !isReportDemo;
    if (viewDemoDocAi) {
      viewDemoDocAi.hidden = !isDocAiDemo;
    }

    document.title = isReportDemo
      ? "정기 보고서 자동화 | Gox2Maker"
      : isDocAiDemo
        ? "거래처 명세서 AI 자동 대조 | Gox2Maker"
        : "Gox2Maker | 엑셀·PDF 업무 자동화 및 맞춤 프로그램 쇼케이스";

    updateMobileStickyCtaVisibility();

    if (!isReportDemo) {
      closeTour(false, false);
    }

    if (!isDocAiDemo) {
      cancelDocAiAnimations();
      closeDocStageModal(false);
      closeDocTour(false, false);
    }

    if (userTriggered) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "instant";
      window.scrollTo({ top: 0, behavior });
      const targetHeading = isReportDemo
        ? demoHeading
        : isDocAiDemo
          ? docAiHeading
          : catalogHeading;
      if (targetHeading) targetHeading.focus({ preventScroll: true });
    }

    if (isDocAiDemo && !isDocTourDone()) {
      requestAnimationFrame(() => {
        if (!viewDemoDocAi.hidden && docTourIndex === -1) {
          startDocTour();
        }
      });
    }
  }

  document.querySelectorAll("[data-open-demo]").forEach((el) => {
    const open = () => {
      const key = el.dataset.openDemo;
      if (key === "doc-ai" || key === "doc-automation") {
        window.location.hash = "#demo-doc-ai";
      } else {
        window.location.hash = `#demo/${key}`;
      }
    };
    el.addEventListener("click", open);
    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    }
  });

  document.querySelectorAll("[data-go-catalog]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      if (window.location.hash !== "#catalog" && window.location.hash !== "") {
        window.location.hash = "#catalog";
      } else {
        applyRoute(true);
      }
    });
  });

  window.addEventListener("hashchange", () => applyRoute(true));

  /* =========================================================
     4. GUIDED 3-CLICK REPORT MANAGEMENT DEMO
     ========================================================= */
  const STATUS_META = {
    pending: { label: "미발행", short: "미발행", dot: "q-dot--pending", stateClass: "q-state--pending", slotClass: "week-slot--pending" },
    stored: { label: "보관", short: "보관", dot: "q-dot--stored", stateClass: "q-state--stored", slotClass: "week-slot--stored" },
    sent: { label: "발송 완료", short: "완료", dot: "q-dot--sent", stateClass: "q-state--sent", slotClass: "week-slot--sent" },
  };

  const EXPIRY_LABELS = {
    "7d": "7일 유효",
    "30d": "30일 유효",
    none: "만료 없음",
  };

  function makeInitialSites() {
    return [
      {
        id: "alpha",
        shortName: "A현장",
        clientName: "A현장",
        projectSuffix: "정기 운영 프로젝트",
        issuerName: "(주)넥스트리포트",
        address: "서울특별시 OO구 테헤란로 100",
        issuerAddress: "서울특별시 OO구 중앙대로 200, 8층",
        ceo: "대표이사 김OO",
        reportType: "월간",
        status: "pending",
        summaryNote: "전 구역 기준선 95% 이상 안정적으로 운영 중이며 특이사항 없음",
        weeks: [
          { label: "1주", status: "sent" },
          { label: "2주", status: "sent" },
          { label: "3주", status: "sent" },
          { label: "월간", status: "pending", current: true },
        ],
        contacts: [
          { id: "a1", name: "김민수 과장", email: "ms.kim@alpha.example", phone: "010-0000-0101", checked: true },
          { id: "a2", name: "이서연 대리", email: "sy.lee@alpha.example", phone: "010-0000-0102", checked: true },
          { id: "a3", name: "박준호 팀장", email: "", phone: "", checked: true },
        ],
        extraContact: { id: "a4", name: "최현우 부장", email: "hw.choi@alpha.example", phone: "010-0000-0103", checked: true },
        extraAdded: false,
        logs: [],
        sampleIndex: 0,
        samples: [
          {
            monthLabel: "11월",
            submitDate: "2026. 12. 02",
            periodByType: {
              주간: "2026.11.24 ~ 2026.11.30",
              월간: "2026.11.01 ~ 2026.11.30",
              최종: "2026.01.01 ~ 2026.11.30",
            },
            prevAvg: 95.4,
            history: [
              { month: "6월", rate: 92.8 },
              { month: "7월", rate: 94.1 },
              { month: "8월", rate: 94.6 },
              { month: "9월", rate: 95.2 },
              { month: "10월", rate: 95.4 },
            ],
            fileName: "2026_11월_A현장_집계.xlsx",
            rows: [
              { site: "A현장 1구역", group: "1구역 정기 운영", count: 42, rate: 97.6 },
              { site: "A현장 2구역", group: "1구역 정기 운영", count: 38, rate: 100.0 },
              { site: "A현장 설비동", group: "2구역 설비 및 통신", count: 31, rate: 96.8 },
              { site: "A현장 통신실", group: "2구역 설비 및 통신", count: 36, rate: 97.2 },
              { site: "A현장 전력동", group: "3구역 전력 및 안전", count: 29, rate: 96.6 },
              { site: "A현장 안전설비", group: "3구역 전력 및 안전", count: 44, rate: 97.7 },
            ],
          },
          {
            monthLabel: "12월",
            submitDate: "2027. 01. 04",
            periodByType: {
              주간: "2026.12.25 ~ 2026.12.31",
              월간: "2026.12.01 ~ 2026.12.31",
              최종: "2026.01.01 ~ 2026.12.31",
            },
            prevAvg: 97.7,
            history: [
              { month: "7월", rate: 94.1 },
              { month: "8월", rate: 94.6 },
              { month: "9월", rate: 95.2 },
              { month: "10월", rate: 95.4 },
              { month: "11월", rate: 97.7 },
            ],
            fileName: "2026_12월_A현장_신규집계.xlsx",
            rows: [
              { site: "A현장 1구역", group: "1구역 정기 운영", count: 46, rate: 98.5 },
              { site: "A현장 2구역", group: "1구역 정기 운영", count: 41, rate: 99.2 },
              { site: "A현장 설비동", group: "2구역 설비 및 통신", count: 35, rate: 96.0 },
              { site: "A현장 통신실", group: "2구역 설비 및 통신", count: 39, rate: 96.8 },
              { site: "A현장 전력동", group: "3구역 전력 및 안전", count: 33, rate: 96.4 },
              { site: "A현장 안전설비", group: "3구역 전력 및 안전", count: 48, rate: 99.0 },
            ],
          },
        ],
      },
      {
        id: "beta",
        shortName: "B물류센터",
        clientName: "B물류센터",
        projectSuffix: "설비 점검 프로젝트",
        issuerName: "(주)넥스트리포트",
        address: "경기도 OO시 물류단지로 45",
        issuerAddress: "서울특별시 OO구 중앙대로 200, 8층",
        ceo: "대표이사 김OO",
        reportType: "주간",
        status: "pending",
        summaryNote: "2동 자동화 라인 센서 교정 완료, 다음 주 정기 예방 점검 예정",
        weeks: [
          { label: "1주", status: "sent" },
          { label: "2주", status: "sent" },
          { label: "3주", status: "sent" },
          { label: "4주", status: "pending", current: true },
        ],
        contacts: [
          { id: "b1", name: "정태훈 센터장", email: "th.jung@beta.example", phone: "010-0000-0201", checked: true },
          { id: "b2", name: "오지현 주임", email: "jh.oh@beta.example", phone: "", checked: true },
        ],
        extraContact: { id: "b3", name: "한도윤 과장", email: "dy.han@beta.example", phone: "010-0000-0202", checked: true },
        extraAdded: false,
        logs: [],
        sampleIndex: 0,
        samples: [
          {
            monthLabel: "11월",
            submitDate: "2026. 12. 02",
            periodByType: {
              주간: "2026.11.24 ~ 2026.11.30",
              월간: "2026.11.01 ~ 2026.11.30",
              최종: "2026.01.01 ~ 2026.11.30",
            },
            prevAvg: 94.8,
            history: [
              { month: "6월", rate: 91.5 },
              { month: "7월", rate: 93.0 },
              { month: "8월", rate: 93.8 },
              { month: "9월", rate: 94.2 },
              { month: "10월", rate: 94.8 },
            ],
            fileName: "2026_11월_B물류센터_집계.xlsx",
            rows: [
              { site: "1동 냉동 설비", group: "1동 냉동 및 공조", count: 48, rate: 98.4 },
              { site: "1동 공조 제어", group: "1동 냉동 및 공조", count: 34, rate: 97.1 },
              { site: "2동 컨베이어", group: "2동 자동화 라인", count: 52, rate: 96.2 },
              { site: "2동 스캐너", group: "2동 자동화 라인", count: 40, rate: 97.5 },
              { site: "3동 소방 전력", group: "3동 안전 및 전력", count: 26, rate: 100.0 },
              { site: "3동 비상 발전", group: "3동 안전 및 전력", count: 22, rate: 95.5 },
            ],
          },
          {
            monthLabel: "12월",
            submitDate: "2027. 01. 04",
            periodByType: {
              주간: "2026.12.25 ~ 2026.12.31",
              월간: "2026.12.01 ~ 2026.12.31",
              최종: "2026.01.01 ~ 2026.12.31",
            },
            prevAvg: 97.4,
            history: [
              { month: "7월", rate: 93.0 },
              { month: "8월", rate: 93.8 },
              { month: "9월", rate: 94.2 },
              { month: "10월", rate: 94.8 },
              { month: "11월", rate: 97.4 },
            ],
            fileName: "2026_12월_B물류센터_신규집계.xlsx",
            rows: [
              { site: "1동 냉동 설비", group: "1동 냉동 및 공조", count: 50, rate: 99.0 },
              { site: "1동 공조 제어", group: "1동 냉동 및 공조", count: 38, rate: 96.8 },
              { site: "2동 컨베이어", group: "2동 자동화 라인", count: 56, rate: 93.8 },
              { site: "2동 스캐너", group: "2동 자동화 라인", count: 44, rate: 95.5 },
              { site: "3동 소방 전력", group: "3동 안전 및 전력", count: 28, rate: 98.9 },
              { site: "3동 비상 발전", group: "3동 안전 및 전력", count: 24, rate: 97.2 },
            ],
          },
        ],
      },
      {
        id: "gamma",
        shortName: "C데이터센터",
        clientName: "C데이터센터",
        projectSuffix: "전력 및 항온 관리 프로젝트",
        issuerName: "(주)넥스트리포트",
        address: "경기도 OO시 판교테크로 88",
        issuerAddress: "서울특별시 OO구 중앙대로 200, 8층",
        ceo: "대표이사 김OO",
        reportType: "월간",
        status: "stored",
        summaryNote: "UPS 이중화 전환 점검 정상 통과, 보관함 검수 완료",
        weeks: [
          { label: "1주", status: "sent" },
          { label: "2주", status: "sent" },
          { label: "3주", status: "sent" },
          { label: "월간", status: "stored", current: true },
        ],
        contacts: [
          { id: "c1", name: "윤성민 팀장", email: "sm.yoon@gamma.example", phone: "010-0000-0301", checked: true },
          { id: "c2", name: "강유진 선임", email: "", phone: "010-0000-0302", checked: true },
        ],
        extraContact: { id: "c3", name: "서재현 책임", email: "jh.seo@gamma.example", phone: "010-0000-0303", checked: true },
        extraAdded: false,
        logs: [],
        sampleIndex: 0,
        samples: [
          {
            monthLabel: "11월",
            submitDate: "2026. 12. 01",
            periodByType: {
              주간: "2026.11.24 ~ 2026.11.30",
              월간: "2026.11.01 ~ 2026.11.30",
              최종: "2026.01.01 ~ 2026.11.30",
            },
            prevAvg: 98.2,
            history: [
              { month: "6월", rate: 97.4 },
              { month: "7월", rate: 97.9 },
              { month: "8월", rate: 98.0 },
              { month: "9월", rate: 98.1 },
              { month: "10월", rate: 98.2 },
            ],
            fileName: "2026_11월_C데이터센터_집계.xlsx",
            rows: [
              { site: "전산실 A 항온", group: "전산실 공조", count: 60, rate: 99.5 },
              { site: "전산실 B 항온", group: "전산실 공조", count: 58, rate: 99.1 },
              { site: "UPS 1호기", group: "무정전 전원", count: 40, rate: 100.0 },
              { site: "UPS 2호기", group: "무정전 전원", count: 40, rate: 98.8 },
            ],
          },
          {
            monthLabel: "12월",
            submitDate: "2027. 01. 04",
            periodByType: {
              주간: "2026.12.25 ~ 2026.12.31",
              월간: "2026.12.01 ~ 2026.12.31",
              최종: "2026.01.01 ~ 2026.12.31",
            },
            prevAvg: 99.3,
            history: [
              { month: "7월", rate: 97.9 },
              { month: "8월", rate: 98.0 },
              { month: "9월", rate: 98.1 },
              { month: "10월", rate: 98.2 },
              { month: "11월", rate: 99.3 },
            ],
            fileName: "2026_12월_C데이터센터_신규집계.xlsx",
            rows: [
              { site: "전산실 A 항온", group: "전산실 공조", count: 62, rate: 99.8 },
              { site: "전산실 B 항온", group: "전산실 공조", count: 60, rate: 99.4 },
              { site: "UPS 1호기", group: "무정전 전원", count: 42, rate: 100.0 },
              { site: "UPS 2호기", group: "무정전 전원", count: 42, rate: 99.2 },
            ],
          },
        ],
      },
      {
        id: "sigma",
        shortName: "S제조공장",
        clientName: "S제조공장",
        projectSuffix: "안전 점검 프로젝트",
        issuerName: "(주)넥스트리포트",
        address: "충청남도 OO시 산단로 210",
        issuerAddress: "서울특별시 OO구 중앙대로 200, 8층",
        ceo: "대표이사 김OO",
        reportType: "월간",
        status: "sent",
        summaryNote: "전체 안전 설비 정상 가동 중, 담당자 이메일과 문자 발송 완료",
        weeks: [
          { label: "1주", status: "sent" },
          { label: "2주", status: "sent" },
          { label: "3주", status: "sent" },
          { label: "월간", status: "sent", current: true },
        ],
        contacts: [
          { id: "s1", name: "송지훈 안전관리자", email: "jh.song@sigma.example", phone: "010-0000-0401", checked: true },
          { id: "s2", name: "임수진 대리", email: "sj.lim@sigma.example", phone: "010-0000-0402", checked: true },
        ],
        extraContact: { id: "s3", name: "배정우 공장장", email: "jw.bae@sigma.example", phone: "010-0000-0403", checked: true },
        extraAdded: false,
        logs: [
          {
            summary: "S제조공장 월간 보고서 — 이메일과 문자(PDF, 링크) 발송 (송지훈 안전관리자 외 1명)",
            time: "11/30 16:40",
          },
        ],
        sampleIndex: 0,
        samples: [
          {
            monthLabel: "11월",
            submitDate: "2026. 11. 30",
            periodByType: {
              주간: "2026.11.24 ~ 2026.11.30",
              월간: "2026.11.01 ~ 2026.11.30",
              최종: "2026.01.01 ~ 2026.11.30",
            },
            prevAvg: 96.5,
            history: [
              { month: "6월", rate: 94.9 },
              { month: "7월", rate: 95.4 },
              { month: "8월", rate: 95.9 },
              { month: "9월", rate: 96.2 },
              { month: "10월", rate: 96.5 },
            ],
            fileName: "2026_11월_S제조공장_집계.xlsx",
            rows: [
              { site: "1공장 프레스", group: "생산 라인", count: 35, rate: 97.1 },
              { site: "2공장 도장", group: "생산 라인", count: 33, rate: 97.0 },
              { site: "유틸리티 배관", group: "안전 설비", count: 28, rate: 100.0 },
              { site: "가스 감지기", group: "안전 설비", count: 42, rate: 98.8 },
            ],
          },
          {
            monthLabel: "12월",
            submitDate: "2027. 01. 04",
            periodByType: {
              주간: "2026.12.25 ~ 2026.12.31",
              월간: "2026.12.01 ~ 2026.12.31",
              최종: "2026.01.01 ~ 2026.12.31",
            },
            prevAvg: 98.2,
            history: [
              { month: "7월", rate: 95.4 },
              { month: "8월", rate: 95.9 },
              { month: "9월", rate: 96.2 },
              { month: "10월", rate: 96.5 },
              { month: "11월", rate: 98.2 },
            ],
            fileName: "2026_12월_S제조공장_신규집계.xlsx",
            rows: [
              { site: "1공장 프레스", group: "생산 라인", count: 38, rate: 98.0 },
              { site: "2공장 도장", group: "생산 라인", count: 36, rate: 97.8 },
              { site: "유틸리티 배관", group: "안전 설비", count: 30, rate: 100.0 },
              { site: "가스 감지기", group: "안전 설비", count: 44, rate: 99.1 },
            ],
          },
        ],
      },
    ];
  }

  const sites = makeInitialSites();
  const state = {
    activeSiteId: "alpha",
    step: 1, // 1: 발행 전 확인 | 2: 보고서 확인 및 보관 | 3: 담당자 발송
    archiveOpen: false,
    archiveFilter: "all",
    scenario: "normal", // normal | empty
    rows: [],
    docPage: 3,
    mobileView: false,
    shareExpiry: "30d",
    sendChannel: "both",
    deliveryMode: "pdf",
    msgTemplate: "standard",
  };

  function getSite(id = state.activeSiteId) {
    return sites.find((s) => s.id === id) || sites[0];
  }

  function getActiveSample(site = getSite()) {
    return site.samples[site.sampleIndex];
  }

  // DOM refs
  const queueChipsEl = document.getElementById("queueChips");
  const mobileSiteSelect = document.getElementById("mobileSiteSelect");
  const btnToggleArchive = document.getElementById("btnToggleArchive");
  const guidedStepper = document.getElementById("guidedStepper");
  const stepTabs = document.querySelectorAll("[data-step]");

  const panelArchive = document.getElementById("panelArchive");
  const archiveFilterBtns = document.querySelectorAll("[data-archive-filter]");
  const archiveListEl = document.getElementById("archiveList");
  const filterAllEl = document.getElementById("filterAll");
  const filterPendingEl = document.getElementById("filterPending");
  const filterStoredEl = document.getElementById("filterStored");
  const filterSentEl = document.getElementById("filterSent");

  const demoAppShell = document.getElementById("demoAppShell");
  const step1Sidebar = document.getElementById("step1Sidebar");
  const step2Sidebar = document.getElementById("step2Sidebar");
  const activeSiteHint = document.getElementById("activeSiteHint");
  const validationBoxEl = document.getElementById("validationBox");
  const validationTitleEl = document.getElementById("validationTitle");
  const validationDescEl = document.getElementById("validationDesc");
  const btnToggleEmpty = document.getElementById("btnToggleEmpty");
  const btnRestoreNormal = document.getElementById("btnRestoreNormal");
  const btnGenerateReport = document.getElementById("btnGenerateReport");
  const generateBtnLabel = document.getElementById("generateBtnLabel");
  const editDetailsEl = document.getElementById("editDetails");

  const clientNameEl = document.getElementById("clientNameInput");
  const issuerNameEl = document.getElementById("issuerNameInput");
  const summaryNoteEl = document.getElementById("summaryNoteInput");
  const reportTypeBtns = document.querySelectorAll("[data-report-type]");
  const btnVirtualUpload = document.getElementById("btnVirtualUpload");
  const virtualFileNameEl = document.getElementById("virtualFileName");
  const virtualFileMetaEl = document.getElementById("virtualFileMeta");
  const uploadProgressEl = document.getElementById("uploadProgress");
  const uploadProgressBarEl = document.getElementById("uploadProgressBar");
  const sheetBodyEl = document.getElementById("sheetBody");
  const sheetFooterLabelEl = document.getElementById("sheetFooterLabel");
  const sheetTotalCountEl = document.getElementById("sheetTotalCount");
  const sheetAvgRateEl = document.getElementById("sheetAvgRate");

  const step2StatusTitle = document.getElementById("step2StatusTitle");
  const step2StatusDesc = document.getElementById("step2StatusDesc");
  const btnGoToSend = document.getElementById("btnGoToSend");
  const btnPrintPdf = document.getElementById("btnPrintPdf");
  const shareExpiryEl = document.getElementById("shareExpiry");
  const btnCopyShareLink = document.getElementById("btnCopyShareLink");
  const btnBackToStep1 = document.getElementById("btnBackToStep1");

  const panelDoc = document.getElementById("panelDoc");
  const panelSend = document.getElementById("panelSend");
  const pageSwitcherEl = document.getElementById("pageSwitcher");
  const pagePills = document.querySelectorAll("[data-doc-page]");
  const step1PreviewTag = document.getElementById("step1PreviewTag");
  const step2SavedPill = document.getElementById("step2SavedPill");
  const btnToggleMobileView = document.getElementById("btnToggleMobileView");
  const docStageEl = document.getElementById("docStage");
  const docSheetEl = document.getElementById("docSheet");
  const printFullReportEl = document.getElementById("printFullReport");

  const sendSummaryText = document.getElementById("sendSummaryText");
  const sendSummarySub = document.getElementById("sendSummarySub");
  const btnBackToStep2 = document.getElementById("btnBackToStep2");
  const carrierNoticeEl = document.getElementById("carrierNotice");
  const channelBtns = document.querySelectorAll("[data-send-channel]");
  const deliveryModeBtns = document.querySelectorAll("[data-delivery-mode]");
  const templateBtns = document.querySelectorAll("[data-msg-template]");
  const recipientListEl = document.getElementById("recipientList");
  const btnAddContact = document.getElementById("btnAddContact");
  const emailPreviewCard = document.getElementById("emailPreviewCard");
  const emailDeliveryTag = document.getElementById("emailDeliveryTag");
  const emailSubjectEl = document.getElementById("emailSubject");
  const emailBodyEl = document.getElementById("emailBody");
  const emailAttachNameEl = document.getElementById("emailAttachName");
  const smsPreviewCard = document.getElementById("smsPreviewCard");
  const smsByteMetaEl = document.getElementById("smsByteMeta");
  const smsBodyEl = document.getElementById("smsBody");
  const btnSimulateSend = document.getElementById("btnSimulateSend");
  const sendHintEl = document.getElementById("sendHint");
  const nextPendingBar = document.getElementById("nextPendingBar");
  const nextPendingText = document.getElementById("nextPendingText");
  const btnNextPending = document.getElementById("btnNextPending");
  const btnOpenArchiveAfterSend = document.getElementById("btnOpenArchiveAfterSend");
  const sendLogEl = document.getElementById("sendLog");
  const postSendConsult = document.getElementById("postSendConsult");
  const postSendTitle = document.getElementById("postSendTitle");
  const postSendDesc = document.getElementById("postSendDesc");
  const demoReassureStrip = document.getElementById("demoReassureStrip");

  const mobileStickyCta = document.getElementById("mobileStickyCta");
  const btnMobileStickyAction = document.getElementById("btnMobileStickyAction");
  const linkMobileStickySoomgo = document.getElementById("linkMobileStickySoomgo");

  const tourLayer = document.getElementById("tourLayer");
  const tourClickShield = document.getElementById("tourClickShield");
  const tourSpotlight = document.getElementById("tourSpotlight");
  const tourCard = document.getElementById("tourCard");
  const tourProgress = document.getElementById("tourProgress");
  const tourTitle = document.getElementById("tourTitle");
  const tourDesc = document.getElementById("tourDesc");
  const tourDots = document.getElementById("tourDots");
  const btnTourSkip = document.getElementById("btnTourSkip");
  const btnTourNext = document.getElementById("btnTourNext");
  const btnReplayTour = document.getElementById("btnReplayTour");
  const replayTourBtns = document.querySelectorAll("[data-replay-tour]");
  const demoHeaderActions = document.getElementById("demoHeaderActions");

  const TOUR_SESSION_KEY = "gox2_demo_tour_done_v1";
  let tourIndex = -1;
  let tourPrevFocusEl = null;

  const TOUR_STEPS = [
    {
      getTarget: () =>
        window.innerWidth <= 680 ? mobileStickyCta : btnGenerateReport,
      title: "파란 버튼만 순서대로 눌러 보세요",
      desc: "PDF 생성부터 담당자 발송까지, 실제 업무 흐름을 3단계로 바로 확인하실 수 있습니다.",
      nextLabel: "다음",
    },
    {
      getTarget: () => demoHeaderActions,
      title: "구축 사례와 문의 문구 복사",
      desc: "실제 납품 사례를 보시거나, 문구를 복사해 숨고 채팅창에 바로 붙여넣어 문의하실 수 있습니다.",
      nextLabel: "시작하기",
    },
  ];

  function isTourDone() {
    try {
      return sessionStorage.getItem(TOUR_SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markTourDone() {
    try {
      sessionStorage.setItem(TOUR_SESSION_KEY, "1");
    } catch {
      // Ignore private browsing limits
    }
  }

  function positionTourStep() {
    if (tourIndex < 0 || !tourLayer || tourLayer.hidden) return;
    const stepDef = TOUR_STEPS[tourIndex];
    const target = stepDef && stepDef.getTarget();
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const pad = 8;
    const spotTop = Math.max(8, rect.top - pad);
    const spotLeft = Math.max(8, rect.left - pad);
    const spotWidth = Math.min(window.innerWidth - 16, rect.width + pad * 2);
    const spotHeight = rect.height + pad * 2;

    tourSpotlight.style.top = `${spotTop}px`;
    tourSpotlight.style.left = `${spotLeft}px`;
    tourSpotlight.style.width = `${spotWidth}px`;
    tourSpotlight.style.height = `${spotHeight}px`;

    const cardRect = tourCard.getBoundingClientRect();
    const cardW = cardRect.width || Math.min(360, window.innerWidth - 32);
    const cardH = cardRect.height || 205;
    const gap = 14;
    const margin = 16;

    let cardTop;
    let cardLeft;

    const canPlaceRight =
      window.innerWidth > 680 &&
      tourIndex === 0 &&
      spotLeft + spotWidth + gap + cardW <= window.innerWidth - margin;

    if (canPlaceRight) {
      cardLeft = spotLeft + spotWidth + gap;
      cardTop = spotTop - 16;
    } else {
      const spaceBelow = window.innerHeight - (spotTop + spotHeight);
      if (spaceBelow >= cardH + gap + margin) {
        cardTop = spotTop + spotHeight + gap;
      } else {
        cardTop = spotTop - cardH - gap;
      }
      cardLeft = spotLeft;
    }

    cardTop = Math.max(margin, Math.min(cardTop, window.innerHeight - cardH - margin));
    cardLeft = Math.max(margin, Math.min(cardLeft, window.innerWidth - cardW - margin));

    tourCard.style.top = `${cardTop}px`;
    tourCard.style.left = `${cardLeft}px`;
  }

  function renderTourStep(idx) {
    if (!tourLayer) return;
    tourIndex = idx;
    const stepDef = TOUR_STEPS[idx];
    if (!stepDef) {
      closeTour(true);
      return;
    }

    tourProgress.textContent = `${idx + 1} / ${TOUR_STEPS.length}`;
    tourTitle.textContent = stepDef.title;
    tourDesc.textContent = stepDef.desc;
    btnTourNext.textContent = stepDef.nextLabel;

    if (tourDots) {
      [...tourDots.children].forEach((dot, i) => {
        dot.classList.toggle("is-active", i === idx);
      });
    }

    tourLayer.hidden = false;
    const target = stepDef.getTarget();
    if (target && target !== mobileStickyCta) {
      const r = target.getBoundingClientRect();
      if (r.top < 70 || r.bottom > window.innerHeight - 40) {
        target.scrollIntoView({ behavior: "instant", block: "center" });
      }
    }

    requestAnimationFrame(() => {
      positionTourStep();
      btnTourNext.focus({ preventScroll: true });
    });
  }

  function startTour() {
    if (viewDemoReport.hidden) return;
    if (tourIndex === -1 && document.activeElement instanceof HTMLElement) {
      tourPrevFocusEl = document.activeElement;
    }
    if (state.archiveOpen || state.step !== 1) {
      state.archiveOpen = false;
      state.step = 1;
      syncAll();
    }
    renderTourStep(0);
  }

  function closeTour(persist = true, restoreFocus = true) {
    const wasOpen = tourIndex !== -1 || (tourLayer && !tourLayer.hidden);
    tourIndex = -1;
    if (tourLayer) tourLayer.hidden = true;
    if (persist) markTourDone();
    if (wasOpen && restoreFocus) {
      const visibleReplayBtn = [...replayTourBtns].find(
        (el) => el.isConnected && el.offsetParent !== null
      );
      const fallbackEl =
        (tourPrevFocusEl && tourPrevFocusEl.isConnected && tourPrevFocusEl.offsetParent !== null
          ? tourPrevFocusEl
          : visibleReplayBtn || btnReplayTour) || demoHeading;
      if (fallbackEl && typeof fallbackEl.focus === "function") {
        fallbackEl.focus({ preventScroll: true });
      }
    }
    tourPrevFocusEl = null;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function calcEucKrBytes(str) {
    let bytes = 0;
    for (let i = 0; i < str.length; i += 1) {
      bytes += str.charCodeAt(i) > 127 ? 2 : 1;
    }
    return bytes;
  }

  function getProjectLabel(site = getSite()) {
    const client = site.clientName.trim() || site.shortName;
    return `${client} ${site.projectSuffix}`;
  }

  function formatStampLines(rawIssuer) {
    const clean = (rawIssuer || "").replace(/\(주\)|주식회사|㈜|\s+/g, "").trim();
    if (!clean) return { top: "법인", bottom: "직인" };
    if (clean.length <= 3) return { top: clean, bottom: "직인" };
    const mid = Math.ceil(clean.length / 2);
    return { top: clean.slice(0, mid), bottom: `${clean.slice(mid, mid + 3)}인` };
  }

  function getShareUrl(site = getSite()) {
    const sample = getActiveSample(site);
    const exp = state.shareExpiry === "none" ? "" : `?exp=${state.shareExpiry}`;
    return `https://report.example/s/${site.id}-${sample.monthLabel.replace("월", "")}${exp}`;
  }

  function setSiteStatus(site, nextStatus) {
    site.status = nextStatus;
    const currentSlot = site.weeks.find((w) => w.current);
    if (currentSlot) currentSlot.status = nextStatus;
  }

  function updateMobileStickyCtaVisibility() {
    const inDemo = !viewDemoReport.hidden && !state.archiveOpen;
    mobileStickyCta.classList.toggle("is-active", inDemo);
    document.body.classList.toggle("has-mobile-cta", inDemo);
  }

  function renderQueueBar() {
    queueChipsEl.innerHTML = "";
    mobileSiteSelect.innerHTML = "";

    sites.forEach((site) => {
      const meta = STATUS_META[site.status];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "queue-chip";
      btn.setAttribute("aria-pressed", String(!state.archiveOpen && site.id === state.activeSiteId));
      btn.innerHTML = `
        <span class="q-dot ${meta.dot}" aria-hidden="true"></span>
        <span>${escapeHtml(site.shortName)}</span>
        <span class="q-state ${meta.stateClass}">${meta.label}</span>
      `;
      btn.addEventListener("click", () => {
        state.archiveOpen = false;
        selectSite(site.id);
      });
      queueChipsEl.appendChild(btn);

      const opt = document.createElement("option");
      opt.value = site.id;
      opt.textContent = `${site.shortName} (${meta.label})`;
      opt.selected = site.id === state.activeSiteId;
      mobileSiteSelect.appendChild(opt);
    });

    const pendingCount = sites.filter((s) => s.status === "pending").length;
    btnToggleArchive.setAttribute("aria-pressed", String(state.archiveOpen));
    btnToggleArchive.textContent = state.archiveOpen
      ? "← 체험으로"
      : pendingCount > 0
        ? `전체 현황 (미발행 ${pendingCount})`
        : "전체 현황";
  }

  function renderStepper(metrics) {
    const site = getSite();
    guidedStepper.hidden = state.archiveOpen;
    if (state.archiveOpen) return;

    const isPendingLocked = site.status === "pending";

    stepTabs.forEach((tab) => {
      const s = Number(tab.dataset.step);
      const isCurrent = s === state.step;
      const isDone =
        (s === 1 && (state.step > 1 || site.status !== "pending")) ||
        (s === 2 && (state.step > 2 || site.status === "sent")) ||
        (s === 3 && site.status === "sent");

      tab.setAttribute("aria-current", isCurrent ? "step" : "false");
      tab.classList.toggle("is-done", !isCurrent && isDone);
      tab.disabled = s > 1 && (!metrics.isValid || isPendingLocked);

      const numEl = tab.querySelector(".step-num");
      if (numEl) numEl.textContent = !isCurrent && isDone ? "✓" : String(s);
    });
  }

  function renderArchiveBoard() {
    panelArchive.hidden = !state.archiveOpen;
    demoAppShell.hidden = state.archiveOpen;
    updateMobileStickyCtaVisibility();
    if (!state.archiveOpen) return;

    const counts = {
      all: sites.length,
      pending: sites.filter((s) => s.status === "pending").length,
      stored: sites.filter((s) => s.status === "stored").length,
      sent: sites.filter((s) => s.status === "sent").length,
    };
    filterAllEl.textContent = `전체 (${counts.all})`;
    filterPendingEl.textContent = `미발행 (${counts.pending})`;
    filterStoredEl.textContent = `보관 (${counts.stored})`;
    filterSentEl.textContent = `발송 완료 (${counts.sent})`;

    archiveFilterBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.archiveFilter === state.archiveFilter));
    });

    const filtered =
      state.archiveFilter === "all"
        ? sites
        : sites.filter((s) => s.status === state.archiveFilter);

    archiveListEl.innerHTML = "";
    if (filtered.length === 0) {
      const li = document.createElement("li");
      li.className = "archive-row";
      li.innerHTML = `<span class="archive-meta">해당 상태의 보고서가 없습니다.</span>`;
      archiveListEl.appendChild(li);
      return;
    }

    filtered.forEach((site) => {
      const sample = getActiveSample(site);
      const period = sample.periodByType[site.reportType] || sample.periodByType["월간"];
      const meta = STATUS_META[site.status];

      const li = document.createElement("li");
      li.className = "archive-row";

      const slotsHtml = site.weeks
        .map((w) => {
          const wMeta = STATUS_META[w.status];
          return `<span class="week-slot ${wMeta.slotClass}">${escapeHtml(w.label)} ${wMeta.short}</span>`;
        })
        .join("");

      const actionLabel =
        site.status === "pending"
          ? "미발행 작성 →"
          : site.status === "stored"
            ? "보고서 확인 →"
            : "발송 이력 →";

      li.innerHTML = `
        <div>
          <div class="archive-site">${escapeHtml(getProjectLabel(site))}</div>
          <div class="archive-meta">${escapeHtml(site.reportType)} (${escapeHtml(period)}) — 현재 ${meta.label}</div>
        </div>
        <div class="week-track">${slotsHtml}</div>
        <div>
          <button type="button" class="btn ${site.status === "pending" ? "btn-blue" : "btn-soft"} btn-sm" data-open-site="${site.id}">${actionLabel}</button>
        </div>
      `;

      li.querySelector("[data-open-site]").addEventListener("click", () => {
        state.archiveOpen = false;
        const targetStep = site.status === "pending" ? 1 : site.status === "stored" ? 2 : 3;
        selectSite(site.id, { initialStep: targetStep });
      });

      archiveListEl.appendChild(li);
    });
  }

  function computeMetrics() {
    const site = getSite();
    const activeSample = getActiveSample(site);

    if (state.scenario === "empty" || state.rows.length === 0) {
      return {
        isValid: false,
        isEmptyPeriod: true,
        invalidSites: [],
        errorCount: 1,
        totalCount: 0,
        avgRate: 0,
        delta: 0,
        groups: [],
      };
    }

    const invalidSites = [];
    let totalCount = 0;
    let weightedSum = 0;
    let validRowCount = 0;

    state.rows.forEach((row) => {
      const countUnset = row.count === "" || row.count === null || row.count === undefined;
      const rateUnset = row.rate === "" || row.rate === null || row.rate === undefined;
      const c = Number(row.count);
      const r = Number(row.rate);

      if (countUnset || rateUnset || !Number.isFinite(c) || !Number.isFinite(r) || c <= 0 || r < 0 || r > 100) {
        invalidSites.push(row.site);
      } else {
        validRowCount += 1;
        totalCount += c;
        weightedSum += c * r;
      }
    });

    if (validRowCount === 0) {
      return {
        isValid: false,
        isEmptyPeriod: true,
        invalidSites: [],
        errorCount: 1,
        totalCount: 0,
        avgRate: 0,
        delta: 0,
        groups: [],
      };
    }

    const avgRate = totalCount > 0 ? weightedSum / totalCount : 0;
    const delta = avgRate - activeSample.prevAvg;

    const groupMap = new Map();
    state.rows.forEach((row) => {
      if (!groupMap.has(row.group)) {
        groupMap.set(row.group, { name: row.group, count: 0, weighted: 0 });
      }
      const g = groupMap.get(row.group);
      const c = Number(row.count);
      const r = Number(row.rate);
      if (row.count !== "" && row.rate !== "" && Number.isFinite(c) && Number.isFinite(r) && c > 0 && r >= 0 && r <= 100) {
        g.count += c;
        g.weighted += c * r;
      }
    });

    const groups = Array.from(groupMap.values()).map((g) => ({
      name: g.name,
      count: g.count,
      rate: g.count > 0 ? g.weighted / g.count : 0,
    }));

    return {
      isValid: invalidSites.length === 0,
      isEmptyPeriod: false,
      invalidSites,
      errorCount: invalidSites.length,
      totalCount,
      avgRate,
      delta,
      groups,
    };
  }

  function renderTable() {
    sheetBodyEl.innerHTML = "";
    if (state.scenario === "empty" || state.rows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="3" style="padding: 14px 6px; color: var(--danger); font-weight: 600;">선택한 보고 기간에 출력할 데이터가 없습니다 (0건).</td>`;
      sheetBodyEl.appendChild(tr);
      sheetFooterLabelEl.textContent = "합계 (0건)";
      return;
    }

    sheetFooterLabelEl.textContent = `합계 (${state.rows.length}개 시트)`;
    state.rows.forEach((row, idx) => {
      const tr = document.createElement("tr");

      const tdSite = document.createElement("td");
      tdSite.textContent = row.site;

      const tdCount = document.createElement("td");
      const countInput = document.createElement("input");
      countInput.type = "number";
      countInput.min = "1";
      countInput.max = "999";
      countInput.className = "num-input";
      countInput.setAttribute("aria-label", `${row.site} 점검 건수`);
      countInput.value = row.count === "" ? "" : String(row.count);
      if (row.count === "" || Number(row.count) <= 0) countInput.classList.add("is-error");
      countInput.addEventListener("input", (e) => {
        const val = e.target.value.trim();
        state.rows[idx].count = val === "" ? "" : Number(val);
        countInput.classList.toggle("is-error", val === "" || Number(val) <= 0);
        syncAll();
      });
      tdCount.appendChild(countInput);

      const tdRate = document.createElement("td");
      const rateInput = document.createElement("input");
      rateInput.type = "number";
      rateInput.min = "0";
      rateInput.max = "100";
      rateInput.step = "0.1";
      rateInput.className = "num-input";
      rateInput.setAttribute("aria-label", `${row.site} 정상률`);
      rateInput.value = row.rate === "" ? "" : String(row.rate);
      if (row.rate === "" || Number(row.rate) < 0 || Number(row.rate) > 100) {
        rateInput.classList.add("is-error");
      }
      rateInput.addEventListener("input", (e) => {
        const val = e.target.value.trim();
        state.rows[idx].rate = val === "" ? "" : Number(val);
        rateInput.classList.toggle("is-error", val === "" || Number(val) < 0 || Number(val) > 100);
        syncAll();
      });
      tdRate.appendChild(rateInput);

      tr.appendChild(tdSite);
      tr.appendChild(tdCount);
      tr.appendChild(tdRate);
      sheetBodyEl.appendChild(tr);
    });
  }

  function renderStepLayout(metrics) {
    const isStep1 = state.step === 1;
    const isStep2 = state.step === 2;
    const isStep3 = state.step === 3;

    demoAppShell.classList.toggle("app-shell--send-only", isStep3);
    demoAppShell.classList.toggle("app-shell--step2", isStep2);
    step1Sidebar.hidden = !isStep1;
    step2Sidebar.hidden = !isStep2;
    panelDoc.hidden = isStep3;
    panelSend.hidden = !isStep3;

    // Causal UI clarity: page switcher & mobile view appear cleanly in Step 2 (and Step 1 stays simple)
    pageSwitcherEl.hidden = isStep1;
    step1PreviewTag.hidden = !isStep1;
    if (step2SavedPill) {
      step2SavedPill.hidden = !isStep2;
    }
    btnToggleMobileView.hidden = !isStep2;

    if (isStep1) {
      state.docPage = 3;
      state.mobileView = false;
    }

    // Step 2 info
    const site = getSite();
    const sample = getActiveSample(site);
    const step2GroupLabel = step2Sidebar.querySelector(".group-label");
    if (step2GroupLabel) {
      step2GroupLabel.textContent =
        site.status === "sent"
          ? "발송 완료"
          : site.status === "stored"
            ? "보관함 저장 완료"
            : "생성 전 미리보기";
    }
    if (step2SavedPill) {
      step2SavedPill.textContent =
        site.status === "sent"
          ? "발송 완료"
          : site.status === "stored"
            ? "보관함 저장 완료"
            : "미저장 미리보기";
    }
    step2StatusTitle.textContent =
      site.status === "sent"
        ? "발송 완료된 보고서입니다"
        : site.status === "stored"
          ? "보고서가 보관함에 저장되었습니다"
          : "아직 보관함에 저장되지 않았습니다";
    step2StatusDesc.textContent = `${site.clientName.trim() || site.shortName} ${sample.monthLabel} ${site.reportType} 정기 운영보고서 — 오른쪽에서 표지와 직인, 차트를 확인한 뒤 발송 내용을 점검해 보세요.`;

    // Mobile sticky single CTA sync
    syncMobileStickyButton(metrics);
  }

  function renderValidationAndTriggers(metrics) {
    const site = getSite();
    sheetTotalCountEl.textContent = `${metrics.totalCount}건`;
    sheetAvgRateEl.textContent = metrics.totalCount > 0 ? `${metrics.avgRate.toFixed(1)}%` : "-";

    const isErrorMode = !metrics.isValid;
    if (btnToggleEmpty) {
      btnToggleEmpty.hidden = state.scenario === "empty";
    }
    btnRestoreNormal.hidden = !isErrorMode;

    if (metrics.isValid) {
      validationBoxEl.className = "status-note status-note--ok";
      validationTitleEl.textContent = "발행 전 확인 완료";
      validationDescEl.textContent = `계약 기간과 보고 기간 정상 (${state.rows.length}개 구역, 총 ${metrics.totalCount}건) — 바로 PDF를 만들 수 있습니다.`;
      btnGenerateReport.disabled = false;
      generateBtnLabel.textContent =
        site.status === "pending"
          ? "1. PDF 생성 및 보관함 저장 →"
          : "1. 최신 수치로 보관함 업데이트 →";
    } else if (metrics.isEmptyPeriod) {
      validationBoxEl.className = "status-note status-note--error";
      validationTitleEl.textContent = "선택 기간 데이터 없음 · 생성 잠김";
      validationDescEl.textContent = "선택한 보고 기간에 출력할 데이터가 없어(0건) PDF 생성과 발송 버튼을 잠갔습니다.";
      btnGenerateReport.disabled = true;
      generateBtnLabel.textContent = "선택 기간 데이터 없음 · 생성 잠김";
    } else {
      validationBoxEl.className = "status-note status-note--error";
      validationTitleEl.textContent = "입력 수치 확인 필요 · 생성 잠김";
      validationDescEl.textContent = `${metrics.invalidSites.join(", ")} 수치가 입력 범위(1건 이상, 0~100%)를 벗어났습니다. 수정하거나 복구 버튼으로 해제할 수 있습니다.`;
      btnGenerateReport.disabled = true;
      generateBtnLabel.textContent = "데이터 확인 필요 · 생성 잠김";
    }
  }

  function buildPage1Html() {
    const site = getSite();
    const activeSample = getActiveSample(site);
    const period = activeSample.periodByType[site.reportType] || activeSample.periodByType["월간"];
    const issuer = escapeHtml(site.issuerName.trim() || "(주)넥스트리포트");
    const projectLabel = escapeHtml(getProjectLabel(site));
    const typeTitle = `${site.reportType} 정기 운영보고서`;
    const issuerEng = issuer.includes("넥스트리포트") ? "NEXT REPORT" : issuer.toUpperCase();

    return `
      <div>
        <div class="doc-banner">${projectLabel}</div>
        <p class="doc-addr">${escapeHtml(site.address)}</p>
      </div>
      <div class="doc-cover-mid">
        <div class="doc-cover-title">${escapeHtml(typeTitle)}</div>
        <div class="doc-cover-period">(${escapeHtml(period)})</div>
      </div>
      <div class="doc-cover-foot">
        <span>정기 운영 보고서</span>
        <strong>${issuerEng}</strong>
        <span>${issuer}</span>
      </div>
    `;
  }

  function buildPage2Html() {
    const site = getSite();
    const activeSample = getActiveSample(site);
    const client = escapeHtml(site.clientName.trim() || site.shortName);
    const issuerRaw = site.issuerName.trim() || "(주)넥스트리포트";
    const issuer = escapeHtml(issuerRaw);
    const projectLabel = escapeHtml(getProjectLabel(site));
    const stamp = formatStampLines(issuerRaw);

    return `
      <div>
        <div class="doc-sub-title">제 출 문</div>
        <div class="doc-sub-to">${client} 귀중</div>
        <p class="doc-sub-text">
          "${projectLabel}"의 정기 운영 현황을 점검하고, 그 결과를 정리하여
          ${escapeHtml(site.reportType)} 정기 운영보고서로 제출합니다.
        </p>
      </div>
      <div class="doc-sub-date">${escapeHtml(activeSample.submitDate)}</div>
      <div class="doc-stamp-row">
        <div class="doc-stamp-meta">
          <span>${escapeHtml(site.issuerAddress)}</span>
          <strong>${issuer}</strong>
          <span>${escapeHtml(site.ceo)}</span>
        </div>
        <div class="doc-stamp" aria-label="법인 직인 자동 반영">
          <span>${escapeHtml(stamp.top)}<br />${escapeHtml(stamp.bottom)}</span>
        </div>
      </div>
    `;
  }

  function buildPage3Html(metrics) {
    const site = getSite();
    const activeSample = getActiveSample(site);
    const deltaSign = metrics.delta >= 0 ? "+" : "";
    const deltaClass = metrics.delta >= 0 ? "is-blue" : "is-danger";
    const rateClass = metrics.avgRate >= 95 ? "is-ok" : "is-danger";
    const goalText = metrics.avgRate >= 95 ? "목표 기준선 95% 달성" : "목표 기준선 95% 미달";
    const goalColor = metrics.avgRate >= 95 ? "var(--ok)" : "var(--danger)";

    const chartSeries = [
      ...activeSample.history,
      { month: activeSample.monthLabel, rate: Number(metrics.avgRate.toFixed(1)), current: true },
    ];

    const barsHtml = chartSeries
      .map((pt) => {
        const clamped = Math.max(85, Math.min(100, pt.rate));
        const pct = Math.round(((clamped - 85) / 15) * 80 + 20);
        const barClass = pt.current
          ? pt.rate >= 95
            ? "doc-bar doc-bar--active"
            : "doc-bar doc-bar--danger"
          : "doc-bar";
        const valHtml = pt.current
          ? `<span class="doc-bar-val${pt.rate >= 95 ? "" : " doc-bar-val--danger"}">${pt.rate.toFixed(1)}%</span>`
          : "";
        return `
          <div class="doc-bar-col" title="${pt.month}: ${pt.rate.toFixed(1)}%">
            ${valHtml}
            <div class="doc-bar-track">
              <div class="${barClass}" style="height: ${pct}%;"></div>
            </div>
            <span class="doc-bar-label">${pt.month}</span>
          </div>
        `;
      })
      .join("");

    const groupRowsHtml = metrics.groups
      .map((g) => {
        const isOk = g.rate >= 95;
        return `
          <tr>
            <td>${escapeHtml(g.name)}</td>
            <td>${g.count}건</td>
            <td>${g.rate.toFixed(1)}%</td>
            <td><span class="${isOk ? "zone-ok" : "zone-danger"}">${isOk ? "정상" : "점검 필요"}</span></td>
          </tr>
        `;
      })
      .join("");

    const noteHtml = site.summaryNote.trim()
      ? `<div class="doc-note-callout"><strong>요약 비고</strong>${escapeHtml(site.summaryNote.trim())}</div>`
      : "";

    return `
      <div class="doc-body-head">
        <h2>3. ${escapeHtml(site.reportType)} 운영 집계 및 추이 요약</h2>
        <span>3/3p (실시간 집계)</span>
      </div>

      <div class="doc-kpis">
        <div class="doc-kpi">
          <span>총 점검 항목</span>
          <strong>${metrics.totalCount}건</strong>
        </div>
        <div class="doc-kpi">
          <span>평균 정상률</span>
          <strong class="${rateClass}">${metrics.avgRate.toFixed(1)}%</strong>
        </div>
        <div class="doc-kpi">
          <span>전월 대비</span>
          <strong class="${deltaClass}">${deltaSign}${metrics.delta.toFixed(1)}%p</strong>
        </div>
      </div>

      <div class="doc-chart">
        <div class="doc-chart-top">
          <span>최근 6개월 정상률 추이</span>
          <span style="color: ${goalColor};">${goalText}</span>
        </div>
        <div class="doc-bars">
          <div class="doc-baseline" aria-hidden="true"></div>
          ${barsHtml}
        </div>
      </div>

      <table class="doc-zone-table" aria-label="구역별 판정 요약표">
        <thead>
          <tr>
            <th>구역</th>
            <th>건수</th>
            <th>정상률</th>
            <th>판정</th>
          </tr>
        </thead>
        <tbody>${groupRowsHtml}</tbody>
      </table>

      ${noteHtml}
    `;
  }

  function renderDocument(metrics) {
    docStageEl.classList.toggle("is-mobile", state.mobileView);
    btnToggleMobileView.setAttribute("aria-pressed", String(state.mobileView));
    btnToggleMobileView.textContent = state.mobileView ? "문서 보기" : "모바일 보기";
    btnPrintPdf.disabled = !metrics.isValid;
    btnCopyShareLink.disabled = !metrics.isValid;
    btnGoToSend.disabled = !metrics.isValid;

    pagePills.forEach((pill) => {
      pill.setAttribute("aria-pressed", String(Number(pill.dataset.docPage) === state.docPage));
    });

    if (!metrics.isValid) {
      const headline = metrics.isEmptyPeriod
        ? "선택한 보고 기간에 출력할 데이터가 없습니다."
        : "샘플 수치가 입력 범위를 벗어나 생성이 잠겼습니다.";
      const detail = metrics.isEmptyPeriod
        ? "데이터가 없는 보고서가 잘못 발행되지 않도록 PDF 생성을 잠갔습니다. <strong>정상 데이터로 복구</strong> 버튼을 누르면 바로 해제됩니다."
        : "점검 건수(1건 이상)와 정상률(0~100%)을 입력하거나 <strong>정상 데이터로 복구</strong> 버튼을 누르면 바로 해제됩니다.";

      docSheetEl.innerHTML = `
        <div class="paper-blocked">
          <strong>${headline}</strong>
          <p style="font-size: 0.88rem; max-width: 36ch;">${detail}</p>
        </div>
      `;
      if (printFullReportEl) printFullReportEl.innerHTML = "";
      return;
    }

    const p1 = buildPage1Html();
    const p2 = buildPage2Html();
    const p3 = buildPage3Html(metrics);

    docSheetEl.innerHTML = state.docPage === 1 ? p1 : state.docPage === 2 ? p2 : p3;

    if (printFullReportEl) {
      printFullReportEl.innerHTML = `
        <section class="print-page">${p1}</section>
        <section class="print-page">${p2}</section>
        <section class="print-page">${p3}</section>
      `;
    }
  }

  function evaluateRecipient(contact) {
    const useEmail = state.sendChannel === "email" || state.sendChannel === "both";
    const useSms = state.sendChannel === "sms" || state.sendChannel === "both";
    const canEmail = useEmail && Boolean(contact.email);
    const canSms = useSms && Boolean(contact.phone);

    if (state.sendChannel === "email") {
      return {
        eligible: canEmail,
        canEmail,
        canSms: false,
        partialNote: "",
        reason: canEmail ? "" : "이메일 미등록 (자동 제외)",
      };
    }
    if (state.sendChannel === "sms") {
      return {
        eligible: canSms,
        canEmail: false,
        canSms,
        partialNote: "",
        reason: canSms ? "" : "휴대폰 미등록 (자동 제외)",
      };
    }
    if (canEmail && canSms) {
      return {
        eligible: true,
        canEmail: true,
        canSms: true,
        partialNote: "",
        reason: "",
      };
    }
    if (canEmail && !canSms) {
      return {
        eligible: true,
        canEmail: true,
        canSms: false,
        partialNote: "휴대폰 미등록 (이메일만 발송)",
        reason: "",
      };
    }
    if (!canEmail && canSms) {
      return {
        eligible: true,
        canEmail: false,
        canSms: true,
        partialNote: "이메일 미등록 (문자만 발송)",
        reason: "",
      };
    }
    return {
      eligible: false,
      canEmail: false,
      canSms: false,
      partialNote: "",
      reason: "연락처 미등록 (자동 제외)",
    };
  }

  function renderSendPanel(metrics) {
    const site = getSite();
    const activeSample = getActiveSample(site);
    const period = activeSample.periodByType[site.reportType] || activeSample.periodByType["월간"];
    const client = site.clientName.trim() || site.shortName;
    const issuer = site.issuerName.trim() || "(주)넥스트리포트";
    const projectLabel = getProjectLabel(site);
    const shareUrl = getShareUrl(site);
    const expiryLabel = EXPIRY_LABELS[state.shareExpiry] || "30일 유효";

    const useEmail = state.sendChannel === "email" || state.sendChannel === "both";
    const useSms = state.sendChannel === "sms" || state.sendChannel === "both";
    const isPdfMode = state.deliveryMode === "pdf";

    channelBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.sendChannel === state.sendChannel))
    );
    deliveryModeBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.deliveryMode === state.deliveryMode))
    );
    templateBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.msgTemplate === state.msgTemplate))
    );

    carrierNoticeEl.hidden = !(useSms && isPdfMode);

    recipientListEl.innerHTML = "";
    const validRecipients = [];
    let emailValidCount = 0;
    let smsValidCount = 0;
    let excludedCount = 0;

    site.contacts.forEach((contact) => {
      const check = evaluateRecipient(contact);
      if (check.eligible && contact.checked) {
        validRecipients.push(contact);
        if (check.canEmail) emailValidCount += 1;
        if (check.canSms) smsValidCount += 1;
      }
      if (!check.eligible) excludedCount += 1;

      const li = document.createElement("li");
      li.className = `recipient-item${check.eligible ? "" : " is-blocked"}${contact.justAdded ? " is-newly-added" : ""}`;

      const label = document.createElement("label");
      label.className = "recipient-check";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = check.eligible && contact.checked;
      checkbox.disabled = !check.eligible;
      checkbox.addEventListener("change", (e) => {
        contact.checked = e.target.checked;
        renderSendPanel(computeMetrics());
        syncMobileStickyButton(computeMetrics());
      });

      const nameSpan = document.createElement("span");
      nameSpan.textContent = contact.name;
      nameSpan.style.fontWeight = "600";

      label.appendChild(checkbox);
      label.appendChild(nameSpan);

      if (contact.justAdded) {
        const addedBadge = document.createElement("span");
        addedBadge.className = "recipient-added-tag";
        addedBadge.textContent = "주소록 추가됨";
        label.appendChild(addedBadge);
      }

      const metaSpan = document.createElement("span");
      if (!check.eligible) {
        metaSpan.className = "recipient-warn";
        metaSpan.textContent = check.reason;
      } else {
        metaSpan.className = "recipient-info";
        const parts = [];
        if (check.canEmail) parts.push(contact.email);
        if (check.canSms) parts.push(contact.phone);
        if (check.partialNote) parts.push(check.partialNote);
        metaSpan.textContent = parts.join(", ");
      }

      li.appendChild(label);
      li.appendChild(metaSpan);
      recipientListEl.appendChild(li);
    });

    btnAddContact.disabled = site.extraAdded;
    btnAddContact.textContent = site.extraAdded ? "주소록 추가됨" : "+ 주소록 추가";

    // Calm 1-line summary bar
    const channelSummary =
      state.sendChannel === "both"
        ? isPdfMode
          ? "이메일(PDF 첨부)과 문자(다운로드 링크) 동시 발송"
          : `이메일과 문자 동시 발송 (보안 열람 링크, ${expiryLabel})`
        : state.sendChannel === "email"
          ? isPdfMode
            ? "이메일 발송 (PDF 파일 첨부)"
            : `이메일 발송 (보안 열람 링크, ${expiryLabel})`
          : `문자 발송 (${isPdfMode ? "보안 다운로드 링크 자동 삽입" : `보안 열람 링크, ${expiryLabel}`})`;

    const channelBreakdown =
      state.sendChannel === "both" && validRecipients.length > 0
        ? `(이메일 ${emailValidCount}명, 문자 ${smsValidCount}명)`
        : "";

    sendSummaryText.textContent = channelSummary;
    sendSummarySub.textContent =
      excludedCount > 0
        ? `받는 사람 ${validRecipients.length}명${channelBreakdown}, 연락처 없는 ${excludedCount}명 자동 제외`
        : `받는 사람 ${validRecipients.length}명${channelBreakdown}, 연락처 확인 완료`;

    // Email preview
    emailPreviewCard.hidden = !useEmail;
    const baseMb = site.reportType === "주간" ? 2.1 : site.reportType === "최종" ? 5.6 : 3.4;
    const sizeMb = (baseMb + state.rows.length * 0.2).toFixed(1);
    const pdfName = `${client}_${activeSample.monthLabel}_${site.reportType}_정기_운영보고서.pdf (${sizeMb} MB)`;
    const deliveryLine = isPdfMode
      ? `첨부된 PDF 보고서 문서를 확인해 주시기 바랍니다.`
      : `아래 보안 열람 링크(${expiryLabel})에서 PDF를 바로 확인하실 수 있습니다.\n열람 링크: ${shareUrl}`;

    emailDeliveryTag.textContent = isPdfMode ? "PDF 첨부" : `보안 열람 링크 (${expiryLabel})`;
    emailSubjectEl.textContent = `[${issuer}] ${projectLabel} ${site.reportType} 정기 운영보고서 전달 (${period})`;

    if (state.msgTemplate === "compact") {
      emailBodyEl.textContent = `안녕하세요, ${issuer}입니다.\n${projectLabel} ${site.reportType} 보고서(${period}) 전달드립니다.\n${deliveryLine}`;
    } else if (state.msgTemplate === "note") {
      emailBodyEl.textContent = `안녕하세요, ${issuer} 운영관리팀입니다.\n\n${projectLabel} ${site.reportType} 보고서(${period})를 전달드립니다.\n[주요 요약] ${site.summaryNote.trim() || "특이사항 없음"}\n(총 ${metrics.totalCount}건, 평균 정상률 ${metrics.avgRate.toFixed(1)}%)\n\n${deliveryLine}`;
    } else {
      emailBodyEl.textContent = `안녕하세요, ${issuer} 운영관리팀입니다.\n\n${projectLabel}의 ${site.reportType} 정기 운영보고서(${period})를 전달드립니다.\n${deliveryLine}\n(총 ${metrics.totalCount}건, 평균 정상률 ${metrics.avgRate.toFixed(1)}%)\n\n특이사항 및 문의는 담당자 내선으로 연락 바랍니다.\n감사합니다.`;
    }

    emailAttachNameEl.hidden = !isPdfMode;
    emailAttachNameEl.textContent = `첨부 파일: ${pdfName}`;

    // SMS/LMS preview + EUC-KR byte calculation
    smsPreviewCard.hidden = !useSms;
    let smsText = "";
    if (state.msgTemplate === "compact") {
      smsText = `[${issuer}] ${client} ${site.reportType}보고서 발행 완료\n${shareUrl}`;
    } else if (state.msgTemplate === "note") {
      smsText = `[${issuer}] ${projectLabel} ${site.reportType} 보고서(${period}) 전달\n요약: ${site.summaryNote.trim() || "정상 운영"}\n${isPdfMode ? "다운로드" : "열람"}(${expiryLabel}): ${shareUrl}`;
    } else {
      smsText = `[${issuer}] ${projectLabel} ${site.reportType} 정기 운영보고서(${period}) 전달드립니다.\n${isPdfMode ? "PDF 다운로드" : "모바일 열람"}(${expiryLabel}): ${shareUrl}`;
    }
    smsBodyEl.textContent = smsText;

    const bytes = calcEucKrBytes(smsText);
    const isSms = bytes <= 90;
    smsByteMetaEl.className = `byte-meta ${isSms ? "byte-meta--sms" : "byte-meta--lms"}`;
    smsByteMetaEl.textContent = isSms
      ? `${bytes} / 90 B (SMS 단문)`
      : `${bytes} B (LMS 장문 자동 전환)`;

    // Primary CTA in Step 3
    const canSend = metrics.isValid && validRecipients.length > 0;
    const alreadySentWithNext = site.status === "sent" && sites.some((s) => s.status === "pending" && s.id !== site.id);
    btnSimulateSend.disabled = !canSend;
    btnSimulateSend.className = `btn ${alreadySentWithNext ? "btn-soft" : "btn-blue"}`;
    btnSimulateSend.textContent =
      validRecipients.length > 0
        ? site.status === "sent"
          ? `다시 발송하기 (받는 사람 ${validRecipients.length}명)`
          : `3. 담당자에게 발송하기 (체험, ${validRecipients.length}명)`
        : "발송 가능한 담당자 없음";

    sendHintEl.textContent =
      !metrics.isValid
        ? "데이터 오류를 해결해야 발송할 수 있습니다."
        : validRecipients.length === 0
          ? "선택한 채널 연락처가 있는 담당자를 선택해 주세요."
          : site.status === "sent"
            ? "발송 완료 상태로 전환되어 상단 현황과 보관함에 반영되었습니다."
            : "발송 즉시 상단 거래처 상태가 ‘발송 완료’로 바뀝니다.";

    const nextPending = sites.find((s) => s.status === "pending" && s.id !== site.id);
    if (site.status === "sent" && nextPending) {
      nextPendingBar.hidden = false;
      nextPendingText.textContent = `남은 미발행 거래처(${nextPending.shortName})가 있습니다.`;
      btnNextPending.dataset.nextSiteId = nextPending.id;
    } else {
      nextPendingBar.hidden = true;
    }

    sendLogEl.innerHTML = "";
    site.logs.slice(0, 4).forEach((entry) => {
      const li = document.createElement("li");
      li.innerHTML = `<span><strong>발송 완료</strong> ${escapeHtml(entry.summary)}</span><span>${escapeHtml(entry.time)}</span>`;
      sendLogEl.appendChild(li);
    });

    if (postSendConsult) {
      const showConsult = site.status === "sent";
      postSendConsult.hidden = !showConsult;
      if (demoReassureStrip) {
        demoReassureStrip.hidden = !state.archiveOpen && state.step === 3 && showConsult;
      }
      if (showConsult) {
        const allDone = !sites.some((s) => s.status === "pending");
        postSendTitle.textContent = allDone
          ? "모든 미발행 보고서 체험을 완료했습니다"
          : "이 흐름 중 필요한 기능만 골라 구축할 수 있습니다";
        postSendDesc.textContent =
          "자료부터 정리하지 않으셔도 괜찮습니다. 숨고 채팅에 아래 번호만 편하게 남겨주시면 맞춰 안내해 드립니다.";
      }
    }
  }

  function syncMobileStickyButton(metrics) {
    const site = getSite();
    const showSoomgoLink = state.step === 3 && site.status === "sent";
    if (linkMobileStickySoomgo) {
      linkMobileStickySoomgo.hidden = !showSoomgoLink;
    }
    btnMobileStickyAction.hidden = showSoomgoLink;
    if (showSoomgoLink) {
      return;
    }

    if (state.step === 1) {
      btnMobileStickyAction.disabled = !metrics.isValid;
      btnMobileStickyAction.textContent = !metrics.isValid
        ? metrics.isEmptyPeriod
          ? "선택 기간 데이터 없음 · 생성 잠김"
          : "정상 데이터 복구 후 생성 가능"
        : site.status === "pending"
          ? "1. PDF 생성 및 보관함 저장 →"
          : "1. 최신 수치로 보관함 업데이트 →";
    } else if (state.step === 2) {
      btnMobileStickyAction.disabled = !metrics.isValid;
      btnMobileStickyAction.textContent = "2. 발송 내용 확인하기 →";
    } else {
      btnMobileStickyAction.disabled = btnSimulateSend.disabled;
      btnMobileStickyAction.textContent = btnSimulateSend.textContent;
    }
  }

  function syncAll() {
    const metrics = computeMetrics();
    renderQueueBar();
    renderStepper(metrics);
    renderArchiveBoard();
    renderValidationAndTriggers(metrics);
    renderStepLayout(metrics);
    renderDocument(metrics);
    renderSendPanel(metrics);
    syncMobileStickyButton(metrics);
  }

  function goToStep(stepNum) {
    const metrics = computeMetrics();
    const site = getSite();
    if (stepNum > 1 && (!metrics.isValid || site.status === "pending")) return;
    if (stepNum === 2 && state.step !== 2) {
      state.docPage = 1;
    }
    state.step = stepNum;
    state.archiveOpen = false;
    syncAll();
    if (window.innerWidth <= 960) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      demoAppShell.scrollIntoView({ behavior, block: "start" });
    }
  }

  function selectSite(siteId, { initialStep } = {}) {
    state.activeSiteId = siteId;
    const site = getSite(siteId);
    const activeSample = getActiveSample(site);

    state.scenario = "normal";
    state.rows = activeSample.rows.map((r) => ({ ...r }));
    state.step = initialStep || (site.status === "sent" ? 3 : site.status === "stored" ? 2 : 1);
    state.docPage = state.step === 2 ? 1 : 3;

    if (editDetailsEl) editDetailsEl.open = false;

    activeSiteHint.textContent = `${site.shortName} 기본 설정(회사명, 비고, 담당자) 자동 적용됨`;
    clientNameEl.value = site.clientName;
    issuerNameEl.value = site.issuerName;
    summaryNoteEl.value = site.summaryNote;
    virtualFileNameEl.textContent = activeSample.fileName;
    virtualFileMetaEl.textContent = `${activeSample.rows.length}개 시트 취합 완료 (${activeSample.monthLabel} 정상)`;

    reportTypeBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.reportType === site.reportType))
    );

    renderTable();
    syncAll();
  }

  function runScenario(mode, { cycleSample = false, openDetailsOnError = false } = {}) {
    const site = getSite();
    state.scenario = mode;
    state.step = 1;
    state.archiveOpen = false;

    if (cycleSample && mode === "normal") {
      site.sampleIndex = (site.sampleIndex + 1) % site.samples.length;
    }

    const activeSample = getActiveSample(site);
    uploadProgressEl.classList.add("is-active");
    uploadProgressBarEl.style.width = "20%";
    requestAnimationFrame(() => {
      uploadProgressBarEl.style.width = "100%";
    });

    setTimeout(() => {
      if (mode === "empty") {
        state.rows = [];
        virtualFileNameEl.textContent = `2026_${activeSample.monthLabel}_${site.shortName}_조회결과없음.xlsx`;
        virtualFileMetaEl.textContent = "선택 기간 출력 데이터 0건 (생성 잠김)";
        if (openDetailsOnError && editDetailsEl) editDetailsEl.open = true;
      } else {
        state.rows = activeSample.rows.map((r) => ({ ...r }));
        virtualFileNameEl.textContent = activeSample.fileName;
        virtualFileMetaEl.textContent = `${activeSample.rows.length}개 시트 취합 완료 (${activeSample.monthLabel} 정상)`;
        if (editDetailsEl && !cycleSample) editDetailsEl.open = false;
      }

      uploadProgressEl.classList.remove("is-active");
      uploadProgressBarEl.style.width = "0%";

      renderTable();
      syncAll();
    }, 240);
  }

  function handleGenerate() {
    const metrics = computeMetrics();
    if (!metrics.isValid) return;
    const site = getSite();
    btnGenerateReport.disabled = true;
    generateBtnLabel.textContent = "PDF 생성 중…";
    setTimeout(() => {
      if (site.status === "pending") {
        setSiteStatus(site, "stored");
      }
      state.step = 2;
      state.docPage = 1;
      syncAll();
      if (window.innerWidth <= 960) {
        demoAppShell.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 220);
  }

  function handleSend() {
    const metrics = computeMetrics();
    const site = getSite();
    const validRecipients = site.contacts.filter((c) => evaluateRecipient(c).eligible && c.checked);
    if (!metrics.isValid || validRecipients.length === 0) return;

    btnSimulateSend.disabled = true;
    btnSimulateSend.textContent = "발송 처리 중…";

    setTimeout(() => {
      setSiteStatus(site, "sent");
      const channelName =
        state.sendChannel === "both"
          ? "이메일과 문자"
          : state.sendChannel === "email"
            ? "이메일"
            : "문자";
      const modeName = state.deliveryMode === "pdf" ? "PDF, 링크" : "보안 링크";
      const who =
        validRecipients.length === 1
          ? validRecipients[0].name
          : `${validRecipients[0].name} 외 ${validRecipients.length - 1}명`;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

      site.logs.unshift({
        summary: `${site.clientName.trim() || site.shortName} ${site.reportType} 보고서 — ${channelName}(${modeName}) 발송 (${who})`,
        time,
      });

      syncAll();

      if (window.innerWidth <= 960) {
        const resultTarget =
          (sendLogEl && sendLogEl.firstElementChild ? sendLogEl : null) ||
          (postSendConsult && !postSendConsult.hidden ? postSendConsult : null);
        if (resultTarget) {
          requestAnimationFrame(() => {
            const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth";
            resultTarget.scrollIntoView({ behavior, block: "start" });
          });
        }
      }
    }, 280);
  }

  // Event bindings
  mobileSiteSelect.addEventListener("change", (e) => {
    state.archiveOpen = false;
    selectSite(e.target.value);
  });

  function scrollToArchiveIfOpen() {
    if (!state.archiveOpen || !panelArchive) return;
    requestAnimationFrame(() => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      panelArchive.scrollIntoView({ behavior, block: "start" });
    });
  }

  btnToggleArchive.addEventListener("click", () => {
    state.archiveOpen = !state.archiveOpen;
    syncAll();
    scrollToArchiveIfOpen();
  });

  archiveFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.archiveFilter = btn.dataset.archiveFilter;
      renderArchiveBoard();
    });
  });

  stepTabs.forEach((tab) => {
    tab.addEventListener("click", () => goToStep(Number(tab.dataset.step)));
  });

  if (btnToggleEmpty) {
    btnToggleEmpty.addEventListener("click", () =>
      runScenario("empty", { openDetailsOnError: true })
    );
  }
  btnRestoreNormal.addEventListener("click", () => runScenario("normal"));
  btnVirtualUpload.addEventListener("click", () => runScenario("normal", { cycleSample: true }));

  clientNameEl.addEventListener("input", (e) => {
    getSite().clientName = e.target.value;
    syncAll();
  });
  issuerNameEl.addEventListener("input", (e) => {
    getSite().issuerName = e.target.value;
    syncAll();
  });
  summaryNoteEl.addEventListener("input", (e) => {
    getSite().summaryNote = e.target.value;
    syncAll();
  });

  reportTypeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const site = getSite();
      site.reportType = btn.dataset.reportType;
      reportTypeBtns.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.reportType === site.reportType))
      );
      syncAll();
    });
  });

  btnGenerateReport.addEventListener("click", handleGenerate);
  btnGoToSend.addEventListener("click", () => goToStep(3));
  btnBackToStep1.addEventListener("click", () => goToStep(1));
  btnBackToStep2.addEventListener("click", () => goToStep(2));

  pagePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.docPage = Number(pill.dataset.docPage);
      renderDocument(computeMetrics());
    });
  });

  shareExpiryEl.addEventListener("change", (e) => {
    state.shareExpiry = e.target.value;
    renderSendPanel(computeMetrics());
  });

  let shareCopyTimer = null;
  btnCopyShareLink.addEventListener("click", async () => {
    const shareUrl = getShareUrl();
    const ok = await copyToClipboard(shareUrl);
    if (shareCopyTimer) clearTimeout(shareCopyTimer);
    if (ok) {
      hideInlineCopyFallback(btnCopyShareLink);
      btnCopyShareLink.textContent = "보안 링크 복사됨";
    } else {
      btnCopyShareLink.textContent = "아래 주소 직접 복사";
      showInlineCopyFallback(btnCopyShareLink, shareUrl);
    }
    shareCopyTimer = setTimeout(() => {
      btnCopyShareLink.textContent = "보안 링크 복사";
      shareCopyTimer = null;
    }, 2400);
  });

  btnToggleMobileView.addEventListener("click", () => {
    state.mobileView = !state.mobileView;
    renderDocument(computeMetrics());
  });

  btnPrintPdf.addEventListener("click", () => {
    const metrics = computeMetrics();
    if (!metrics.isValid) return;
    window.print();
  });

  channelBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sendChannel = btn.dataset.sendChannel;
      renderSendPanel(computeMetrics());
      syncMobileStickyButton(computeMetrics());
    });
  });

  deliveryModeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.deliveryMode = btn.dataset.deliveryMode;
      renderSendPanel(computeMetrics());
    });
  });

  templateBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.msgTemplate = btn.dataset.msgTemplate;
      renderSendPanel(computeMetrics());
    });
  });

  btnAddContact.addEventListener("click", () => {
    const site = getSite();
    if (site.extraAdded || !site.extraContact) return;
    site.contacts.push({ ...site.extraContact, justAdded: true });
    site.extraAdded = true;
    renderSendPanel(computeMetrics());
    syncMobileStickyButton(computeMetrics());
  });

  btnSimulateSend.addEventListener("click", handleSend);

  btnNextPending.addEventListener("click", () => {
    const nextId = btnNextPending.dataset.nextSiteId;
    if (nextId) selectSite(nextId, { initialStep: 1 });
  });

  btnOpenArchiveAfterSend.addEventListener("click", () => {
    state.archiveOpen = true;
    syncAll();
    scrollToArchiveIfOpen();
  });

  btnMobileStickyAction.addEventListener("click", () => {
    if (state.step === 1) {
      handleGenerate();
    } else if (state.step === 2) {
      goToStep(3);
    } else {
      handleSend();
    }
  });

  if (btnTourNext) {
    btnTourNext.addEventListener("click", () => {
      if (tourIndex + 1 < TOUR_STEPS.length) {
        renderTourStep(tourIndex + 1);
      } else {
        closeTour(true);
      }
    });
  }

  if (btnTourSkip) {
    btnTourSkip.addEventListener("click", () => closeTour(true));
  }

  if (tourClickShield) {
    tourClickShield.addEventListener("click", () => closeTour(true));
  }

  if (replayTourBtns.length > 0) {
    replayTourBtns.forEach((btn) => btn.addEventListener("click", () => startTour()));
  } else if (btnReplayTour) {
    btnReplayTour.addEventListener("click", () => startTour());
  }

  window.addEventListener("keydown", (e) => {
    if (tourIndex === -1 || !tourLayer || tourLayer.hidden) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTour(true);
    } else if (e.key === "Tab") {
      const focusables = [btnTourSkip, btnTourNext].filter(
        (el) => el && !el.disabled && el.offsetParent !== null
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      } else if (!tourCard.contains(document.activeElement)) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  });

  window.addEventListener("resize", positionTourStep);
  window.addEventListener("scroll", positionTourStep, { passive: true });

  // Initialize Demo 1
  selectSite("alpha", { initialStep: 1 });

  /* =========================================================
     5. DEMO 2: CONVERSATIONAL VENDOR STATEMENT AI RECONCILIATION (#view-demo-doc-ai)
     ========================================================= */
  var docTourIndex = -1;
  var cancelDocAiAnimations = () => {};
  var closeDocStageModal = () => {};
  var closeDocTour = () => {};
  var isDocTourDone = () => true;
  var startDocTour = () => {};

  if (viewDemoDocAi) {
    function formatShortTime() {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function formatSlackClock(dateObj) {
      const d = dateObj || new Date();
      const h24 = d.getHours();
      const ampm = h24 < 12 ? "오전" : "오후";
      const h12 = h24 % 12 || 12;
      const pad = (n) => String(n).padStart(2, "0");
      return `${ampm} ${pad(h12)}:${pad(d.getMinutes())}`;
    }

    function isDocReducedMotion() {
      return Boolean(
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }

    function createInitialVendors() {
      return [
        {
          id: "v-a",
          vendor: "A상사",
          shortIssue: "단가 초과 +25만 원",
          issueType: "danger",
          send: true,
          recipient: "A상사 영업관리 담당자 (사내 등록 수신처)",
          sourceLabel: "A상사_12월3주_거래명세서.pdf · 1행",
          sourceValue: "A볼트 10mm · 100개 × 14,500원 = 1,450,000원",
          stdLabel: "사내 계약 단가표 · 표준코드 볼트-A10",
          stdValue: "계약 단가 100개 × 12,000원 = 1,200,000원 (+25만 원 초과)",
          subject: "[정정 확인 요청] A상사 12월 3주 거래명세서 단가 확인 안내 (A볼트 10mm)",
          body: "안녕하세요, 구매관리팀입니다.\n\n보내주신 12월 3주 거래명세서(A볼트 10mm, 100개) 단가를 사내 계약 단가표와 대조한 결과 차액이 확인되어 정정 요청드립니다.\n\n- 청구 내역: 100개 × 14,500원 = 1,450,000원\n- 계약 단가: 100개 × 12,000원 = 1,200,000원 (단가 초과 +250,000원)\n\n확인 후 수정 명세서 회신 부탁드립니다. 감사합니다.",
        },
        {
          id: "v-b",
          vendor: "B유통",
          shortIssue: "중복 청구 68만 원",
          issueType: "danger",
          send: true,
          recipient: "B유통 정산팀 담당자 (사내 등록 수신처)",
          sourceLabel: "B유통_발주내역_첨부.xlsx · 거래번호 INV-2026-1184",
          sourceValue: "절연테이프 K-20 · 100개 × 6,800원 = 680,000원",
          stdLabel: "사내 매입 원장 대조 · 표준코드 테이프-K20",
          stdValue: "12월 14일 동일 거래번호(INV-2026-1184) 기청구 내역 확인됨",
          subject: "[정정 확인 요청] B유통 청구 내역 거래번호 중복 확인 안내 (INV-2026-1184)",
          body: "안녕하세요, 구매관리팀입니다.\n\n보내주신 발주·청구 내역 중 거래번호 INV-2026-1184(절연테이프 K-20, 100개 × 6,800원 = 680,000원) 건이 지난 12월 14일 청구분과 중복된 것으로 확인되었습니다.\n\n- 중복 내역: INV-2026-1184 · 680,000원\n\n원장 확인 후 해당 건 제외 재발행 부탁드립니다. 감사합니다.",
        },
        {
          id: "v-c",
          vendor: "C자재",
          shortIssue: "수량 누락 18만 원",
          issueType: "warn",
          send: false,
          recipient: "C자재 출고담당자 (사내 등록 수신처)",
          sourceLabel: "C자재_납품청구서.xlsx · 1행",
          sourceValue: "안전장갑 M · 수량 공란 (단가 6,000원 기재)",
          stdLabel: "사내 발주서 대조 · 표준코드 안전장갑-M",
          stdValue: "발주 기준 30개 × 6,000원 = 예상 180,000원 (입고 확인 필요)",
          subject: "[보완 확인 요청] C자재 납품청구서 수량 기재 누락 확인 안내 (안전장갑 M)",
          body: "안녕하세요, 구매관리팀입니다.\n\n보내주신 납품청구서 중 ‘안전장갑 M’ 항목에 단가(6,000원)만 기재되어 있고 수량 칸이 비어 있어 확인 요청드립니다.\n\n- 사내 발주 기준: 30개 × 6,000원 (예상 180,000원)\n\n실제 출고 수량 확인 후 보완 회신 부탁드립니다. 감사합니다.",
        },
      ];
    }

    const STATEMENT_ROWS = [
      {
        vendor: "A상사",
        item: "A볼트 10mm",
        itemSub: "볼트-A10",
        qtyText: "100",
        unitText: "14,500원",
        amountText: "1,450,000원",
        stdText: "계약 12,000원 (1,200,000원)",
        issueId: "v-a",
        badgeText: "단가 초과 +25만 원",
        badgeType: "danger",
      },
      {
        vendor: "A상사",
        item: "스텐 와셔 M10",
        itemSub: "STD-B204",
        qtyText: "200",
        unitText: "2,200원",
        amountText: "440,000원",
        stdText: "계약 2,200원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "A상사",
        item: "육각 너트 M10",
        itemSub: "STD-N110",
        qtyText: "300",
        unitText: "1,700원",
        amountText: "510,000원",
        stdText: "계약 1,700원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "A상사",
        item: "스프링 와셔 M10",
        itemSub: "STD-S115",
        qtyText: "200",
        unitText: "1,500원",
        amountText: "300,000원",
        stdText: "계약 1,500원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "B유통",
        item: "절연테이프 K-20",
        itemSub: "INV-2026-1184",
        qtyText: "100",
        unitText: "6,800원",
        amountText: "680,000원",
        stdText: "12/14 기청구 중복",
        issueId: "v-b",
        badgeText: "중복 청구 68만 원",
        badgeType: "danger",
      },
      {
        vendor: "B유통",
        item: "케이블 타이 중형",
        itemSub: "STD-C310",
        qtyText: "50",
        unitText: "7,500원",
        amountText: "375,000원",
        stdText: "계약 7,500원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "B유통",
        item: "수축 튜브 12mm",
        itemSub: "STD-T205",
        qtyText: "80",
        unitText: "4,500원",
        amountText: "360,000원",
        stdText: "계약 4,500원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "C자재",
        item: "안전장갑 M",
        itemSub: "안전장갑-M",
        qtyText: "공란",
        unitText: "6,000원",
        amountText: "미기재",
        stdText: "발주 30개 (예상 180,000원)",
        issueId: "v-c",
        badgeText: "수량 누락 18만 원",
        badgeType: "warn",
      },
      {
        vendor: "C자재",
        item: "방진 마스크 1급",
        itemSub: "STD-S108",
        qtyText: "100",
        unitText: "2,900원",
        amountText: "290,000원",
        stdText: "계약 2,900원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
      {
        vendor: "C자재",
        item: "보호 보안경 투명",
        itemSub: "STD-G220",
        qtyText: "60",
        unitText: "4,000원",
        amountText: "240,000원",
        stdText: "계약 4,000원",
        issueId: "",
        badgeText: "일치",
        badgeType: "ok",
      },
    ];

    const ERP_ROWS = [
      { date: "2026-12-22", vendor: "A상사", code: "STD-B204", item: "스텐 와셔 M10", qty: 200, unitPrice: 2200 },
      { date: "2026-12-22", vendor: "A상사", code: "STD-N110", item: "육각 너트 M10", qty: 300, unitPrice: 1700 },
      { date: "2026-12-22", vendor: "A상사", code: "STD-S115", item: "스프링 와셔 M10", qty: 200, unitPrice: 1500 },
      { date: "2026-12-22", vendor: "B유통", code: "STD-C310", item: "케이블 타이 중형", qty: 50, unitPrice: 7500 },
      { date: "2026-12-22", vendor: "B유통", code: "STD-T205", item: "수축 튜브 12mm", qty: 80, unitPrice: 4500 },
      { date: "2026-12-22", vendor: "C자재", code: "STD-S108", item: "방진 마스크 1급", qty: 100, unitPrice: 2900 },
      { date: "2026-12-22", vendor: "C자재", code: "STD-G220", item: "보호 보안경 투명", qty: 60, unitPrice: 4000 },
    ];

    const docState = {
      step1Done: false,
      step2Done: false,
      ruleMode: "none", // "none" | "applied" | "reverted"
      activeTab: "sheet", // "sheet" | "mail" | "erp"
      selectedVendorId: "v-a",
      executedTime: "",
      busy: false,
      animStep: 0, // 0 | 1 | 2 | 3
      animSubStage: 0, // 0 | 1 | 2 | 3 (for Click 1 checklist)
      animProgress: 0, // 0..100
      scannedRowCount: 0, // 0..10 during Click 1 row scan
      scanningRowIndex: -1, // -1 or 0..9 during Click 1 row scan
      justRevealedErp: false,
      justRevealedRule: false,
      timeInit: formatSlackClock(),
      timeStep1User: "",
      timeStep1Ai: "",
      timeStep2User: "",
      timeStep2Ai: "",
      timeStep3User: "",
      timeStep3Ai: "",
      enteredMsgKeys: new Set(["init"]),
      vendors: createInitialVendors(),
    };

    let docAnimTimers = [];

    function scheduleDocTimer(fn, delayMs) {
      const timerId = window.setTimeout(() => {
        docAnimTimers = docAnimTimers.filter((id) => id !== timerId);
        fn();
      }, delayMs);
      docAnimTimers.push(timerId);
      return timerId;
    }

    function clearDocAnimTimers() {
      while (docAnimTimers.length > 0) {
        window.clearTimeout(docAnimTimers.pop());
      }
      docState.busy = false;
      docState.animStep = 0;
      docState.animSubStage = 0;
      docState.animProgress = 0;
      docState.scannedRowCount = 0;
      docState.scanningRowIndex = -1;
      docState.justRevealedErp = false;
      docState.justRevealedRule = false;
    }

    cancelDocAiAnimations = function abortDocAnimationsOnLeave() {
      const wasBusy = docState.busy || docAnimTimers.length > 0;
      clearDocAnimTimers();
      if (wasBusy) {
        syncDocWorkspace();
      }
    };

    // DOM Elements
    const docChatStatusPill = document.getElementById("docChatStatusPill");
    const docChatFeed = document.getElementById("docChatFeed");
    const btnDocChatAction = document.getElementById("btnDocChatAction");
    const btnDocChatResetSub = document.getElementById("btnDocChatResetSub");

    const docStagePane = document.getElementById("docStagePane");
    const docStageTabs = viewDemoDocAi.querySelectorAll("[data-doc-stage-tab]");
    const docStageMeta = document.getElementById("docStageMeta");
    const docStageBody = document.getElementById("docStageBody");

    const docStageModal = document.getElementById("docStageModal");
    const docStageModalBackdrop = document.getElementById("docStageModalBackdrop");
    const btnCloseDocStageModal = document.getElementById("btnCloseDocStageModal");
    const docModalTabs = viewDemoDocAi.querySelectorAll("[data-doc-modal-tab]");
    const docStageModalBody = document.getElementById("docStageModalBody");
    let docModalReturnEl = null;
    let docModalReturnSelector = "";
    let docModalReturnIndex = -1;
    let docLastInputKeyboard = false;

    window.addEventListener(
      "keydown",
      (e) => {
        if (
          e.key === "Tab" ||
          e.key === "Escape" ||
          e.key === "Enter" ||
          e.key === " " ||
          e.key.startsWith("Arrow")
        ) {
          docLastInputKeyboard = true;
        }
      },
      true
    );
    const markDocPointerInput = () => {
      docLastInputKeyboard = false;
    };
    window.addEventListener("pointerdown", markDocPointerInput, true);
    window.addEventListener("mousedown", markDocPointerInput, true);
    window.addEventListener("touchstart", markDocPointerInput, true);
    if (docStageModalBackdrop) {
      docStageModalBackdrop.tabIndex = -1;
    }

    // Demo 2 Tour Elements
    const docTourLayer = document.getElementById("docTourLayer");
    const docTourClickShield = document.getElementById("docTourClickShield");
    const docTourSpotlight = document.getElementById("docTourSpotlight");
    const docTourCard = document.getElementById("docTourCard");
    const docTourProgress = document.getElementById("docTourProgress");
    const docTourTitle = document.getElementById("docTourTitle");
    const docTourDesc = document.getElementById("docTourDesc");
    const docTourDots = document.getElementById("docTourDots");
    const btnDocTourSkip = document.getElementById("btnDocTourSkip");
    const btnDocTourNext = document.getElementById("btnDocTourNext");
    const replayDocTourBtns = viewDemoDocAi.querySelectorAll("[data-replay-doc-tour]");
    const DOC_TOUR_SESSION_KEY = "gox2_doc_ai_tour_done_v1";
    let docTourPrevFocusEl = null;
    if (docTourClickShield) {
      docTourClickShield.tabIndex = -1;
    }
    if (docTourCard) {
      docTourCard.tabIndex = -1;
    }

    function getCounts() {
      const sendCount = docState.vendors.filter((v) => v.send).length;
      const holdCount = docState.vendors.length - sendCount;
      return { sendCount, holdCount };
    }

    function resetDocAiState() {
      clearDocAnimTimers();
      docState.step1Done = false;
      docState.step2Done = false;
      docState.ruleMode = "none";
      docState.activeTab = "sheet";
      docState.selectedVendorId = "v-a";
      docState.executedTime = "";
      docState.timeInit = formatSlackClock();
      docState.timeStep1User = "";
      docState.timeStep1Ai = "";
      docState.timeStep2User = "";
      docState.timeStep2Ai = "";
      docState.timeStep3User = "";
      docState.timeStep3Ai = "";
      docState.enteredMsgKeys = new Set(["init"]);
      docState.vendors = createInitialVendors();
      syncDocWorkspace();
    }

    function getSheetSubText() {
      if (docState.step1Done) {
        return "<strong>규칙 코드 대조 완료:</strong> <span>오류 3건(빨강·주황) 분리 · 정상 7건(초록) 통과</span>";
      }
      if (docState.animStep === 1) {
        return `<strong>사내 단가표·규칙 코드 실시간 검산 중:</strong> <span>순차 대조 (${docState.scannedRowCount}/${STATEMENT_ROWS.length}건)</span>`;
      }
      return "<strong>받은 거래처 명세서 3건 통합 표:</strong> <span>A상사(4건) · B유통(3건) · C자재(3건)</span>";
    }

    function getStatementRowVisual(row, idx) {
      const isError = Boolean(row.issueId);
      const isScanning = docState.animStep === 1 && idx === docState.scanningRowIndex;
      const isSettled =
        docState.step1Done || (docState.animStep === 1 && idx < docState.scannedRowCount);

      const rowClassParts = [];
      if (isScanning) {
        rowClassParts.push("is-row-scanning");
      } else if (isSettled && isError) {
        rowClassParts.push(row.badgeType === "warn" ? "is-row-warn" : "is-row-danger");
        if (docState.step1Done) {
          rowClassParts.push("is-row-clickable");
        }
      }

      let badgeHtml;
      if (isScanning) {
        badgeHtml = '<span class="doc-status-badge doc-status-badge--scan">검산 중...</span>';
      } else if (isSettled) {
        badgeHtml = `<span class="doc-status-badge doc-status-badge--${row.badgeType}">${escapeHtml(row.badgeText)}</span>`;
      } else {
        badgeHtml = '<span class="doc-status-badge doc-status-badge--wait">대기</span>';
      }

      return { isError, isSettled, rowClass: rowClassParts.join(" "), badgeHtml };
    }

    function buildStageHtml(tabKey) {
      const ruleBannerClass = docState.justRevealedRule
        ? "doc-rule-live-banner is-entering"
        : "doc-rule-live-banner";
      const ruleBannerHtml =
        docState.step2Done && docState.ruleMode === "applied"
          ? `
          <div class="${ruleBannerClass}" role="status">
            <span class="doc-rule-live-dot" aria-hidden="true"></span>
            <span><strong>규칙 v1.1 적용 중:</strong> 50만 원 미만 지연 건은 메일 초안 제외 · 표에만 유지 (예: E부품 32만 원)</span>
          </div>
        `
          : "";

      if (tabKey === "sheet") {
        const subText = getSheetSubText();

        const rowsHtml = STATEMENT_ROWS.map((row, idx) => {
          const { isError, rowClass, badgeHtml } = getStatementRowVisual(row, idx);
          const rowAttr =
            docState.step1Done && isError
              ? ` data-jump-vendor="${escapeHtml(row.issueId)}" title="누르면 해당 거래처 정정 메일 초안을 확인합니다"`
              : "";

          return `
            <tr data-stmt-row="${idx}" class="${rowClass}"${rowAttr}>
              <td class="doc-vendor-cell">${escapeHtml(row.vendor)}</td>
              <td><strong>${escapeHtml(row.item)}</strong><span class="doc-item-sub">${escapeHtml(row.itemSub)}</span></td>
              <td class="is-num">${escapeHtml(row.qtyText)}</td>
              <td class="is-num">${escapeHtml(row.unitText)}</td>
              <td class="is-num is-num-gap">${escapeHtml(row.amountText)}</td>
              <td class="doc-std-note">${escapeHtml(row.stdText)}</td>
              <td data-stmt-badge>${badgeHtml}</td>
            </tr>
          `;
        }).join("");

        return `
          ${ruleBannerHtml}
          <div class="doc-stage-subbar">
            <span class="doc-stage-subbar-main" data-sheet-submain>${subText}</span>
            <span class="doc-stage-subbar-meta">전자 발행 PDF 1건 · 첨부 엑셀 2건</span>
          </div>
          <p class="doc-mobile-table-hint">↔ 좌우로 밀어 단가·사내 기준·검산 상태를 모두 확인하세요</p>
          <div class="doc-table-scroll-wrap">
            <div class="doc-table-scroll">
              <table class="doc-work-table" aria-label="거래처 명세서 10건 대조 표">
                <thead>
                  <tr>
                    <th scope="col">거래처</th>
                    <th scope="col">품목명 (표준 매핑)</th>
                    <th scope="col" class="is-num">수량</th>
                    <th scope="col" class="is-num">청구 단가</th>
                    <th scope="col" class="is-num is-num-gap">청구 금액</th>
                    <th scope="col">사내 단가표·원장 기준</th>
                    <th scope="col">상태</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </div>
        `;
      }

      if (tabKey === "mail") {
        if (!docState.step1Done) {
          return `
            <div class="doc-stage-empty-guide">
              <strong>대조 전 대기 중입니다</strong>
              <p>AI 업무 비서 대화창에서 1번 대조 버튼을 누르면 오류 거래처 3곳의 정정 요청 메일 초안이 원본 근거와 함께 자동 작성됩니다.</p>
            </div>
          `;
        }

        const activeVendor =
          docState.vendors.find((v) => v.id === docState.selectedVendorId) || docState.vendors[0];

        const vendorTabsHtml = docState.vendors
          .map((v) => {
            const statusWord = !v.send
              ? "보류"
              : docState.step2Done
                ? "발송됨"
                : "발송";
            return `
              <button
                type="button"
                class="doc-mail-vendor-tab"
                data-select-mail-vendor="${escapeHtml(v.id)}"
                aria-pressed="${String(v.id === activeVendor.id)}"
              >
                ${escapeHtml(v.vendor)} (${statusWord})
              </button>
            `;
          })
          .join("");

        let statePillClass = "doc-ai-pill doc-ai-pill--blue";
        let statePillText = "승인 시 발송 예정";
        if (!activeVendor.send) {
          statePillClass = "doc-ai-pill doc-ai-pill--warn";
          statePillText = "발송 보류 · 미발송 보관";
        } else if (docState.step2Done) {
          statePillClass = "doc-ai-pill doc-ai-pill--ok";
          statePillText = "정정 메일 발송 완료";
        }

        return `
          ${ruleBannerHtml}
          <div class="doc-mail-vendor-tabs" role="group" aria-label="거래처별 정정 메일 초안 선택">
            ${vendorTabsHtml}
          </div>
          <div class="doc-mail-card${activeVendor.send ? "" : " is-held"}">
            <div class="doc-mail-top">
              <span>수신: ${escapeHtml(activeVendor.recipient)}</span>
              <span class="${statePillClass}">${statePillText}</span>
            </div>
            <div class="doc-mail-evidence-grid">
              <div class="doc-mail-evidence-box">
                <span class="doc-mail-evidence-label">${escapeHtml(activeVendor.sourceLabel)}</span>
                <span class="doc-mail-evidence-val">${escapeHtml(activeVendor.sourceValue)}</span>
              </div>
              <div class="doc-mail-evidence-box doc-mail-evidence-box--std">
                <span class="doc-mail-evidence-label">${escapeHtml(activeVendor.stdLabel)}</span>
                <span class="doc-mail-evidence-val">${escapeHtml(activeVendor.stdValue)}</span>
              </div>
            </div>
            <div class="doc-mail-subject">${escapeHtml(activeVendor.subject)}</div>
            <div class="doc-mail-body">${escapeHtml(activeVendor.body)}</div>
          </div>
        `;
      }

      // tabKey === "erp"
      if (!docState.step1Done) {
        return `
          <div class="doc-stage-empty-guide">
            <strong>회계 엑셀 변환 대기 중입니다</strong>
            <p>AI 업무 비서 대화창에서 명세서 대조와 승인을 진행하면 정상 통과한 7건만 회계/ERP 업로드 양식으로 자동 합산·정리됩니다.</p>
          </div>
        `;
      }

      const totalCount = ERP_ROWS.length;
      const totalQty = ERP_ROWS.reduce((acc, r) => acc + r.qty, 0);
      const totalSupply = ERP_ROWS.reduce((acc, r) => acc + r.qty * r.unitPrice, 0);
      const rowStatusLabel = docState.step2Done ? "단가 일치 확정" : "단가 일치 (변환 대기)";
      const shouldStaggerErp = Boolean(docState.justRevealedErp);

      const erpRowsHtml = ERP_ROWS.map((row, idx) => {
        const supply = row.qty * row.unitPrice;
        const rowAnimAttr = shouldStaggerErp
          ? ` class="doc-erp-row-reveal" style="--erp-idx: ${idx};"`
          : "";
        return `
          <tr${rowAnimAttr}>
            <td>${escapeHtml(row.date)}</td>
            <td class="doc-vendor-cell">${escapeHtml(row.vendor)}</td>
            <td>${escapeHtml(row.code)}</td>
            <td><strong>${escapeHtml(row.item)}</strong></td>
            <td class="is-num">${row.qty.toLocaleString("ko-KR")}</td>
            <td class="is-num is-num-gap">${supply.toLocaleString("ko-KR")}원</td>
            <td><span class="doc-status-badge doc-status-badge--ok">${rowStatusLabel}</span></td>
          </tr>
        `;
      }).join("");

      const tfootAnimAttr = shouldStaggerErp
        ? ` class="doc-erp-row-reveal" style="--erp-idx: ${ERP_ROWS.length};"`
        : "";

      return `
        ${ruleBannerHtml}
        <div class="doc-stage-subbar">
          <strong>정상 확정 7건 (A상사 3건 · B유통 2건 · C자재 2건)</strong>
          <span class="doc-erp-format-badge">이카운트·더존 등 주요 회계/ERP 업로드 양식 변환 완료</span>
        </div>
        <p class="doc-mobile-table-hint">↔ 좌우로 밀어 표준코드·수량·공급가액 전체 열을 확인하세요</p>
        <div class="doc-table-scroll-wrap">
          <div class="doc-table-scroll">
            <table class="doc-work-table" aria-label="회계 및 ERP 업로드용 엑셀 변환 7건 표">
              <thead>
                <tr>
                  <th scope="col">일자</th>
                  <th scope="col">거래처</th>
                  <th scope="col">표준코드</th>
                  <th scope="col">표준품목명</th>
                  <th scope="col" class="is-num">수량</th>
                  <th scope="col" class="is-num is-num-gap">공급가액</th>
                  <th scope="col">검산 상태</th>
                </tr>
              </thead>
              <tbody>${erpRowsHtml}</tbody>
              <tfoot>
                <tr${tfootAnimAttr}>
                  <th scope="row" colspan="4">합계 (총 ${totalCount}건)</th>
                  <td class="is-num">${totalQty.toLocaleString("ko-KR")}</td>
                  <td class="is-num is-num-gap">${totalSupply.toLocaleString("ko-KR")}원</td>
                  <td>코드 자동 합산</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      `;
    }

    function syncTableScrollFades(rootEl) {
      if (!rootEl) return;
      rootEl.querySelectorAll(".doc-table-scroll").forEach((scrollEl) => {
        const wrapEl = scrollEl.closest(".doc-table-scroll-wrap");
        if (!wrapEl) return;
        const update = () => {
          const hasRight =
            scrollEl.scrollWidth > scrollEl.clientWidth + 2 &&
            scrollEl.scrollLeft + scrollEl.clientWidth < scrollEl.scrollWidth - 4;
          wrapEl.classList.toggle("has-right-overflow", hasRight);
        };
        if (!scrollEl.dataset.fadeBound) {
          scrollEl.dataset.fadeBound = "1";
          scrollEl.addEventListener("scroll", update, { passive: true });
        }
        update();
        requestAnimationFrame(update);
      });
    }

    function bindStageContainerEvents(containerEl) {
      if (!containerEl) return;

      containerEl.querySelectorAll("[data-select-mail-vendor]").forEach((btn) => {
        btn.addEventListener("click", () => {
          docState.selectedVendorId = btn.dataset.selectMailVendor;
          renderStagePanels();
          renderChatPane();
        });
      });

      containerEl.querySelectorAll("[data-jump-vendor]").forEach((tr) => {
        tr.addEventListener("click", () => {
          const vId = tr.dataset.jumpVendor;
          if (!vId) return;
          docState.selectedVendorId = vId;
          docState.activeTab = "mail";
          renderStagePanels();
          renderChatPane();
        });
      });

      syncTableScrollFades(containerEl);
    }

    function renderStagePanels() {
      const { sendCount, holdCount } = getCounts();
      const erpTabLabel = docState.step1Done ? "회계 엑셀 (7건)" : "회계 엑셀";

      docStageTabs.forEach((tab) => {
        const active = tab.dataset.docStageTab === docState.activeTab;
        tab.setAttribute("aria-selected", String(active));
        if (tab.dataset.docStageTab === "erp") {
          tab.textContent = erpTabLabel;
        }
        if (active && docStageBody) {
          docStageBody.setAttribute("aria-labelledby", tab.id);
        }
      });

      docModalTabs.forEach((tab) => {
        const active = tab.dataset.docModalTab === docState.activeTab;
        tab.setAttribute("aria-selected", String(active));
        if (tab.dataset.docModalTab === "erp") {
          tab.textContent = erpTabLabel;
        }
      });

      if (docStageMeta) {
        if (docState.activeTab === "sheet") {
          docStageMeta.textContent = docState.step1Done
            ? "오류 3건 · 정상 7건"
            : docState.animStep === 1
              ? `검산 진행 중 (${docState.scannedRowCount}/${STATEMENT_ROWS.length}건)`
              : "거래처 3곳 · 총 10건";
        } else if (docState.activeTab === "mail") {
          docStageMeta.textContent = docState.step1Done
            ? `발송 ${sendCount}곳 · 보류 ${holdCount}곳`
            : "대조 후 자동 생성";
        } else {
          docStageMeta.textContent = docState.step1Done
            ? "정상 7건 · 2,515,000원"
            : "대조 후 자동 집계";
        }
      }

      const html = buildStageHtml(docState.activeTab);
      docState.justRevealedErp = false;
      docState.justRevealedRule = false;
      if (docStageBody) {
        docStageBody.innerHTML = html;
        bindStageContainerEvents(docStageBody);
      }
      if (docStageModal && !docStageModal.hidden && docStageModalBody) {
        docStageModalBody.innerHTML = html;
        bindStageContainerEvents(docStageModalBody);
      }
    }

    function updateWorkingProgressInPlace() {
      if (!docChatFeed) return;
      const ratio = Math.max(0, Math.min(1, docState.animProgress / 100));
      docChatFeed.querySelectorAll(".doc-work-progress-fill").forEach((bar) => {
        bar.style.transform = `scaleX(${ratio.toFixed(3)})`;
      });
    }

    function updateSheetScanInPlace() {
      if (docState.activeTab !== "sheet") return;
      if (docStageMeta) {
        docStageMeta.textContent = `검산 진행 중 (${docState.scannedRowCount}/${STATEMENT_ROWS.length}건)`;
      }
      const subText = getSheetSubText();
      [docStageBody, docStageModal && !docStageModal.hidden ? docStageModalBody : null].forEach(
        (root) => {
          if (!root) return;
          const subMain = root.querySelector("[data-sheet-submain]");
          if (subMain) subMain.innerHTML = subText;
          STATEMENT_ROWS.forEach((row, idx) => {
            const tr = root.querySelector(`tr[data-stmt-row="${idx}"]`);
            if (!tr) return;
            const { rowClass, badgeHtml } = getStatementRowVisual(row, idx);
            tr.className = rowClass;
            const badgeTd = tr.querySelector("[data-stmt-badge]");
            if (badgeTd) badgeTd.innerHTML = badgeHtml;
          });
        }
      );
    }

    function openDocStageModal(tabKey, triggerEl) {
      if (!docStageModal) return;
      if (tabKey) {
        docState.activeTab = tabKey;
      }
      docModalReturnEl = triggerEl instanceof HTMLElement ? triggerEl : document.activeElement;
      docModalReturnSelector = "";
      docModalReturnIndex = -1;
      if (docModalReturnEl instanceof HTMLElement && docChatFeed.contains(docModalReturnEl)) {
        if (docModalReturnEl.hasAttribute("data-open-doc-modal")) {
          docModalReturnSelector = "[data-open-doc-modal]";
          docModalReturnIndex = [...docChatFeed.querySelectorAll("[data-open-doc-modal]")].indexOf(
            docModalReturnEl
          );
        } else if (docModalReturnEl.hasAttribute("data-focus-vendor")) {
          docModalReturnSelector = `[data-focus-vendor="${docModalReturnEl.dataset.focusVendor}"]`;
          docModalReturnIndex = 0;
        }
      }
      docStageModal.hidden = false;
      document.body.classList.add("is-modal-open");
      renderStagePanels();
      requestAnimationFrame(() => {
        if (btnCloseDocStageModal) {
          if (!docLastInputKeyboard && document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          btnCloseDocStageModal.focus({ preventScroll: true });
        }
      });
    }

    closeDocStageModal = function closeModal(restoreFocus = true) {
      if (!docStageModal || docStageModal.hidden) return;
      if (!docLastInputKeyboard && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      docStageModal.hidden = true;
      document.body.classList.remove("is-modal-open");
      if (restoreFocus) {
        let targetToFocus =
          docModalReturnEl && docModalReturnEl.isConnected ? docModalReturnEl : null;
        if (!targetToFocus && docModalReturnSelector && docModalReturnIndex >= 0) {
          const matches = docChatFeed.querySelectorAll(docModalReturnSelector);
          targetToFocus = matches[docModalReturnIndex] || matches[0] || null;
        }
        if (targetToFocus && typeof targetToFocus.focus === "function") {
          targetToFocus.focus({ preventScroll: true });
        }
      }
      docModalReturnEl = null;
      docModalReturnSelector = "";
      docModalReturnIndex = -1;
    };

    function consumeMsgEnterClass(msgKey) {
      if (docState.enteredMsgKeys.has(msgKey)) {
        return "";
      }
      docState.enteredMsgKeys.add(msgKey);
      return " doc-msg--enter";
    }

    function buildSlackUserMessageHtml(msgKey, timeLabel, text) {
      const enterClass = consumeMsgEnterClass(msgKey);
      return `
        <article class="doc-msg doc-msg--user${enterClass}">
          <div class="doc-msg-avatar doc-msg-avatar--user" aria-hidden="true">김</div>
          <div class="doc-msg-main">
            <div class="doc-msg-meta">
              <span class="doc-msg-author">김담당</span>
              <span class="doc-msg-time">${escapeHtml(timeLabel)}</span>
            </div>
            <p class="doc-msg-text">${escapeHtml(text)}</p>
          </div>
        </article>
      `;
    }

    function buildSlackBotMessageHtml({
      msgKey,
      timeLabel,
      typing = false,
      bodyText = "",
      attachmentHtml = "",
      reactionsHtml = "",
    }) {
      const enterClass = consumeMsgEnterClass(msgKey);
      const typingHtml = typing
        ? '<span class="doc-typing-pill" aria-label="AI 정산 비서 작업 중"><span></span><span></span><span></span></span>'
        : "";
      const bodyHtml = bodyText ? `<p class="doc-msg-text">${escapeHtml(bodyText)}</p>` : "";
      return `
        <article class="doc-msg doc-msg--bot${enterClass}">
          <div class="doc-msg-avatar doc-msg-avatar--bot" aria-hidden="true">AI</div>
          <div class="doc-msg-main">
            <div class="doc-msg-meta">
              <span class="doc-msg-author">AI 정산 비서</span>
              <span class="doc-slack-app-badge">APP</span>
              <span class="doc-msg-time">${escapeHtml(timeLabel)}</span>
              ${typingHtml}
            </div>
            ${bodyHtml}
            ${attachmentHtml}
            ${reactionsHtml}
          </div>
        </article>
      `;
    }

    const DOC_SLACK_ICONS = {
      spinner: '<span class="doc-work-spinner" aria-hidden="true"></span>',
      warnTriangle:
        '<svg class="doc-reaction-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M7.13 2.38a1 1 0 0 1 1.74 0l5.4 9.62A1 1 0 0 1 13.4 13.5H2.6a1 1 0 0 1-.87-1.5l5.4-9.62Z" fill="#F59E0B" stroke="#D97706" stroke-width="1"/><path d="M8 6.1v3.1M8 11.2h.01" stroke="#1E293B" stroke-width="1.6" stroke-linecap="round"/></svg>',
      checkCircle:
        '<svg class="doc-reaction-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#10B981" stroke="#08744D" stroke-width="1"/><path d="M5.1 8.2 7.1 10.2l3.9-4.1" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      mailEnvelope:
        '<svg class="doc-reaction-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="3.2" width="13" height="9.6" rx="2" fill="#1B64DA" stroke="#144EB3" stroke-width="1"/><path d="M2.4 4.3 8 8.4l5.6-4.1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      tableGrid:
        '<svg class="doc-reaction-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.8" y="2.2" width="12.4" height="11.6" rx="2" fill="#ECFDF5" stroke="#08744D" stroke-width="1.3"/><path d="M1.8 6.1h12.4M1.8 9.9h12.4M6.2 6.1v7.7" stroke="#08744D" stroke-width="1.2"/></svg>',
      gearCog:
        '<svg class="doc-reaction-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.8 1.8h2.4l.35 1.55c.34.12.66.3.94.53l1.5-.52 1.2 2.08-1.16 1.07c.08.32.08.66 0 .98l1.16 1.07-1.2 2.08-1.5-.52c-.28.23-.6.41-.94.53L9.2 12.2H6.8l-.35-1.55a4.1 4.1 0 0 1-.94-.53l-1.5.52-1.2-2.08 1.16-1.07a3.9 3.9 0 0 1 0-.98L2.81 5.44l1.2-2.08 1.5.52c.28-.23.6-.41.94-.53L6.8 1.8Z" transform="translate(0 1)" fill="#EAF2FE" stroke="#1B64DA" stroke-width="1.2" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.9" fill="#FFFFFF" stroke="#1B64DA" stroke-width="1.2"/></svg>',
    };

    function renderChatPane() {
      const { sendCount, holdCount } = getCounts();

      // Update top Slack channel status badge
      if (docState.animStep === 1) {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--blue";
        docChatStatusPill.textContent = "검산 중...";
      } else if (docState.animStep === 2) {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--blue";
        docChatStatusPill.textContent = "발송·정리 중...";
      } else if (docState.animStep === 3) {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--blue";
        docChatStatusPill.textContent = "규칙 반영 중...";
      } else if (!docState.step1Done) {
        docChatStatusPill.className = "doc-ai-pill";
        docChatStatusPill.textContent = "대조 대기";
      } else if (!docState.step2Done) {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--blue";
        docChatStatusPill.textContent = "사람 승인 대기";
      } else if (docState.ruleMode === "applied") {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--ok";
        docChatStatusPill.textContent = "규칙 v1.1 반영됨";
      } else {
        docChatStatusPill.className = "doc-ai-pill doc-ai-pill--ok";
        docChatStatusPill.textContent = "발송·회계 완료";
      }

      const messages = [];

      // 0. Initial Ready Bot Message
      messages.push(
        buildSlackBotMessageHtml({
          msgKey: "init",
          timeLabel: docState.timeInit,
          bodyText: "거래처 명세서 3건과 사내 단가표가 준비됐습니다. 대조를 시작할까요?",
          attachmentHtml: `
            <div class="doc-slack-att doc-slack-att--slate">
              <span class="doc-att-ready-meta">대기 파일: A상사 PDF · B유통 엑셀 · C자재 엑셀 <span class="faq-nowrap">(총 10품목)</span></span>
              <div class="doc-mobile-open-row">
                <button type="button" class="doc-mobile-open-btn" data-open-doc-modal="sheet">받은 명세서 3건(10품목) 미리보기</button>
              </div>
            </div>
          `,
        })
      );

      // 1. Step 1 Timeline (Working or Approval Ready)
      if (docState.animStep === 1 || docState.step1Done) {
        messages.push(
          buildSlackUserMessageHtml(
            "u1",
            docState.timeStep1User || docState.timeInit,
            "받은 명세서 3건, 우리 단가표랑 맞춰줘"
          )
        );

        if (docState.animStep === 1) {
          const ratio = Math.max(0, Math.min(1, docState.animProgress / 100));
          const s = docState.animSubStage;
          const step1Class = s === 1 ? " is-active" : " is-done";
          const step1Icon = s === 1 ? DOC_SLACK_ICONS.spinner : "✓";
          const step1Text =
            s === 1
              ? "A상사 PDF · B유통/C자재 엑셀 읽는 중..."
              : "파일 3건(10품목) 읽기 완료";

          const step2Class = s < 2 ? "" : s === 2 ? " is-active" : " is-done";
          const step2Icon = s < 2 ? "·" : s === 2 ? DOC_SLACK_ICONS.spinner : "✓";
          const step2Text =
            s < 2
              ? "사내 계약 단가표와 규칙 코드 검산 대기"
              : s === 2
                ? "사내 계약 단가표와 규칙 코드 검산 중..."
                : "규칙 코드 검산 완료";

          const step3Class = s < 3 ? "" : " is-done";
          const step3Icon = s < 3 ? "·" : "✓";
          const step3Text =
            s < 3
              ? "오류 분리 및 정정 메일 초안 준비 대기"
              : "오류 3건 포착 · 정정 메일 초안 준비 완료";

          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a1-work",
              timeLabel: docState.timeStep1User || docState.timeInit,
              typing: true,
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--blue" role="status">
                  <div class="doc-work-head">
                    <span class="doc-work-title">명세서 3건 · 사내 단가표 자동 대조 중</span>
                  </div>
                  <div class="doc-work-progress" aria-hidden="true">
                    <div class="doc-work-progress-fill" style="transform: scaleX(${ratio.toFixed(3)});"></div>
                  </div>
                  <ul class="doc-work-checklist">
                    <li class="doc-work-check-item${step1Class}">
                      <span class="doc-work-check-icon" aria-hidden="true">${step1Icon}</span>
                      <span>${step1Text}</span>
                    </li>
                    <li class="doc-work-check-item${step2Class}">
                      <span class="doc-work-check-icon" aria-hidden="true">${step2Icon}</span>
                      <span>${step2Text}</span>
                    </li>
                    <li class="doc-work-check-item${step3Class}">
                      <span class="doc-work-check-icon" aria-hidden="true">${step3Icon}</span>
                      <span>${step3Text}</span>
                    </li>
                  </ul>
                </div>
              `,
            })
          );
        } else {
          const isSettled = docState.step2Done;
          const approvalRowsHtml = docState.vendors
            .map((v) => {
              const isFocused = docState.activeTab === "mail" && docState.selectedVendorId === v.id;
              const issueClass =
                v.issueType === "warn"
                  ? "doc-approval-issue doc-approval-issue--warn"
                  : "doc-approval-issue";
              const switchClass = isSettled ? "doc-switch-btn is-settled" : "doc-switch-btn";
              return `
                <div class="doc-approval-row${isFocused ? " is-focused" : ""}${v.send ? "" : " is-held"}${isSettled ? " is-settled" : ""}">
                  <button
                    type="button"
                    class="doc-approval-select-btn"
                    data-focus-vendor="${escapeHtml(v.id)}"
                    aria-label="${escapeHtml(v.vendor)} 정정 메일 초안 확인"
                  >
                    <span>${escapeHtml(v.vendor)} ·</span>
                    <span class="${issueClass}">${escapeHtml(v.shortIssue)}</span>
                  </button>
                  <button
                    type="button"
                    class="${switchClass}"
                    data-toggle-vendor="${escapeHtml(v.id)}"
                    aria-pressed="${String(v.send)}"
                    aria-label="${escapeHtml(v.vendor)} 메일 발송 여부 전환"
                  >
                    ${v.send ? "발송 ✓" : "보류"}
                  </button>
                </div>
              `;
            })
            .join("");

          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a1-done",
              timeLabel: docState.timeStep1Ai || docState.timeStep1User || docState.timeInit,
              bodyText: "오류 3건(정상 7건 통과)을 찾았습니다. 보낼 거래처만 확인해 주세요.",
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--warn${isSettled ? " is-completed" : ""}">
                  <div class="doc-approval-card${isSettled ? " is-completed" : ""}" role="group" aria-label="오류 거래처 발송 및 보류 선택">
                    ${approvalRowsHtml}
                  </div>
                  <div class="doc-mobile-open-row doc-mobile-open-row--pair">
                    <button type="button" class="doc-mobile-open-btn" data-open-doc-modal="sheet">명세서 표 크게 보기</button>
                    <button type="button" class="doc-mobile-open-btn" data-open-doc-modal="mail">정정 메일 보기</button>
                  </div>
                </div>
              `,
              reactionsHtml: `
                <div class="doc-reaction-bar" aria-label="검산 요약: 오류 3건, 정상 7건">
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.warnTriangle}<strong>3</strong></span>
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.checkCircle}<strong>7</strong></span>
                </div>
              `,
            })
          );
        }
      }

      // 2. Step 2 Timeline (Working or Send/ERP Completed)
      if (docState.animStep === 2 || docState.step2Done) {
        const userStep2Text =
          sendCount > 0
            ? `선택한 ${sendCount}곳 정정 메일 보내고 회계 표 정리해 줘`
            : "전체 보류로 두고 정상 7건 회계 표 정리해 줘";

        messages.push(
          buildSlackUserMessageHtml(
            "u2",
            docState.timeStep2User || docState.timeInit,
            userStep2Text
          )
        );

        if (docState.animStep === 2) {
          const ratio = Math.max(0, Math.min(1, docState.animProgress / 100));
          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a2-work",
              timeLabel: docState.timeStep2User || docState.timeInit,
              typing: true,
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--blue" role="status">
                  <div class="doc-work-head">
                    <span class="doc-work-title">${DOC_SLACK_ICONS.spinner}<span>정정 메일 발송 및 회계 업로드 양식 생성 중...</span></span>
                  </div>
                  <div class="doc-work-progress" aria-hidden="true">
                    <div class="doc-work-progress-fill" style="transform: scaleX(${ratio.toFixed(3)});"></div>
                  </div>
                </div>
              `,
            })
          );
        } else {
          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a2-done",
              timeLabel: docState.timeStep2Ai || docState.timeStep2User || docState.timeInit,
              bodyText: `${sendCount}곳 발송 · ${holdCount}곳 보류 및 정상 7건 회계 엑셀 정리를 마쳤습니다.`,
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--ok">
                  <div class="doc-exec-summary">
                    <div class="doc-exec-meta-row">
                      <span>실행 시각 ${escapeHtml(docState.executedTime)}</span>
                      <span class="doc-cost-tag">AI 실비 수십~수백 원 수준</span>
                    </div>
                    <span class="doc-exec-sub">정상 7건 코드 합산: 수량 990 · 공급가액 2,515,000원</span>
                  </div>
                  <div class="doc-mobile-open-row">
                    <button type="button" class="doc-mobile-open-btn" data-open-doc-modal="erp">회계 엑셀 7건 보기</button>
                  </div>
                </div>
              `,
              reactionsHtml: `
                <div class="doc-reaction-bar" aria-label="실행 완료: 발송 ${sendCount}곳, 회계 7건, 승인 1건">
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.mailEnvelope}<strong>${sendCount}</strong></span>
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.tableGrid}<strong>7</strong></span>
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.checkCircle}<strong>1</strong></span>
                </div>
              `,
            })
          );
        }
      }

      // 3. Step 3 Timeline (Working, Applied v1.1, or Reverted v1.0 — strictly idempotent!)
      if (docState.step2Done && (docState.animStep === 3 || docState.ruleMode !== "none")) {
        messages.push(
          buildSlackUserMessageHtml(
            "u3",
            docState.timeStep3User || docState.timeInit,
            "앞으로 50만 원 미만은 메일 빼고 표에만 남겨줘"
          )
        );

        const ruleSafetyNoteHtml = `
          <div class="doc-rule-inline-note">
            <span>셀프 수정 허용: 문구·단가표·기준값·알림시간</span>
            <span>안전 보호 고정: 계산식·승인 권한 잠금</span>
          </div>
        `;

        if (docState.animStep === 3) {
          const ratio = Math.max(0, Math.min(1, docState.animProgress / 100));
          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a3-work",
              timeLabel: docState.timeStep3User || docState.timeInit,
              typing: true,
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--blue" role="status">
                  <div class="doc-work-head">
                    <span class="doc-work-title">${DOC_SLACK_ICONS.spinner}<span>업무 규칙서 v1.1 반영 및 샘플 테스트 중...</span></span>
                  </div>
                  <div class="doc-work-progress" aria-hidden="true">
                    <div class="doc-work-progress-fill" style="transform: scaleX(${ratio.toFixed(3)});"></div>
                  </div>
                </div>
              `,
            })
          );
        } else if (docState.ruleMode === "applied") {
          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a3-done",
              timeLabel: docState.timeStep3Ai || docState.timeStep3User || docState.timeInit,
              bodyText: "규칙 v1.1을 반영했습니다. (E부품 32만 원 건: 메일 제외 · 표 유지)",
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--blue">
                  ${ruleSafetyNoteHtml}
                  <button type="button" class="doc-rule-revert-btn" id="btnDocRuleRevert">이전 규칙으로 되돌리기</button>
                </div>
              `,
              reactionsHtml: `
                <div class="doc-reaction-bar" aria-label="업무 규칙 v1.1 적용됨">
                  <span class="doc-reaction-pill">${DOC_SLACK_ICONS.gearCog}<strong>v1.1</strong></span>
                </div>
              `,
            })
          );
        } else {
          messages.push(
            buildSlackBotMessageHtml({
              msgKey: "a3-done",
              timeLabel: docState.timeStep3Ai || docState.timeStep3User || docState.timeInit,
              bodyText: "이전 규칙(v1.0)으로 되돌렸습니다. (E부품 32만 원 건: 메일 포함 복구)",
              attachmentHtml: `
                <div class="doc-slack-att doc-slack-att--slate">
                  ${ruleSafetyNoteHtml}
                </div>
              `,
            })
          );
        }
      }

      docChatFeed.innerHTML = messages.join("");

      // Bind dynamic timeline controls
      docChatFeed.querySelectorAll("[data-focus-vendor]").forEach((btn) => {
        btn.addEventListener("click", () => {
          docState.selectedVendorId = btn.dataset.focusVendor;
          docState.activeTab = "mail";
          if (window.innerWidth <= 900) {
            openDocStageModal("mail", btn);
          } else {
            renderStagePanels();
            renderChatPane();
          }
        });
      });

      docChatFeed.querySelectorAll("[data-toggle-vendor]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = docState.vendors.find((v) => v.id === btn.dataset.toggleVendor);
          if (!target) return;
          target.send = !target.send;
          docState.selectedVendorId = target.id;

          // P1-1 State Integrity: retoggling switch cancels active timers & resets Step 2/3 completion
          if (docState.step2Done || docState.animStep === 2 || docState.animStep === 3) {
            clearDocAnimTimers();
            docState.step2Done = false;
            docState.executedTime = "";
            docState.ruleMode = "none";
            docState.timeStep2User = "";
            docState.timeStep2Ai = "";
            docState.timeStep3User = "";
            docState.timeStep3Ai = "";
            ["u2", "a2-work", "a2-done", "u3", "a3-work", "a3-done"].forEach((k) =>
              docState.enteredMsgKeys.delete(k)
            );
            if (docState.activeTab === "erp") {
              docState.activeTab = "mail";
            }
          }
          syncDocWorkspace();
        });
      });

      docChatFeed.querySelectorAll("[data-open-doc-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openDocStageModal(btn.dataset.openDocModal, btn);
        });
      });

      const btnDocRuleRevert = document.getElementById("btnDocRuleRevert");
      if (btnDocRuleRevert) {
        btnDocRuleRevert.addEventListener("click", () => {
          clearDocAnimTimers();
          docState.ruleMode = "reverted";
          docState.timeStep3Ai = formatSlackClock();
          syncDocWorkspace({ scrollChatToEnd: true });
        });
      }

      // Sync Bottom Slack Composer Single-Tap Button
      if (docState.busy) {
        btnDocChatAction.disabled = true;
        btnDocChatAction.className = "btn btn-blue doc-chat-primary-btn is-busy";
        btnDocChatAction.innerHTML =
          '<span class="doc-btn-spinner" aria-hidden="true"></span><span class="doc-chat-btn-text">처리 중...</span>';
        btnDocChatResetSub.hidden = !docState.step1Done && !docState.step2Done;
      } else if (!docState.step1Done) {
        btnDocChatAction.disabled = false;
        btnDocChatAction.className = "btn btn-blue doc-chat-primary-btn";
        btnDocChatAction.innerHTML =
          '<span class="doc-chat-btn-text">1. "받은 명세서 3건, 단가표랑 맞춰줘"</span><span class="doc-chat-send-chip" aria-hidden="true">➤</span>';
        btnDocChatResetSub.hidden = true;
      } else if (!docState.step2Done) {
        const step2Label =
          sendCount > 0
            ? `2. 선택한 ${sendCount}곳 메일 발송하기`
            : "2. 전체 보류로 확정하기";
        btnDocChatAction.disabled = false;
        btnDocChatAction.className = "btn btn-blue doc-chat-primary-btn";
        btnDocChatAction.innerHTML = `<span class="doc-chat-btn-text">${escapeHtml(step2Label)}</span><span class="doc-chat-send-chip" aria-hidden="true">➤</span>`;
        btnDocChatResetSub.hidden = false;
      } else if (docState.ruleMode !== "applied") {
        btnDocChatAction.disabled = false;
        btnDocChatAction.className = "btn btn-blue doc-chat-primary-btn";
        btnDocChatAction.innerHTML =
          '<span class="doc-chat-btn-text">3. "앞으로 50만 원 미만은 메일 빼고 표에만 남겨줘"</span><span class="doc-chat-send-chip" aria-hidden="true">➤</span>';
        btnDocChatResetSub.hidden = false;
      } else {
        btnDocChatAction.disabled = false;
        btnDocChatAction.className = "btn btn-soft doc-chat-primary-btn is-reset-mode";
        btnDocChatAction.innerHTML =
          '<span class="doc-chat-btn-text">처음부터 다시 체험하기</span><span class="doc-chat-send-chip" aria-hidden="true">↺</span>';
        btnDocChatResetSub.hidden = true;
      }
    }

    function syncChatFeedFade() {
      if (!docChatFeed) return;
      docChatFeed.classList.toggle("is-scrolled-top", docChatFeed.scrollTop > 4);
    }

    function scrollChatFeedToEnd() {
      if (!docChatFeed) return;
      const reduced = isDocReducedMotion();
      requestAnimationFrame(() => {
        if (reduced) {
          docChatFeed.scrollTop = docChatFeed.scrollHeight;
        } else {
          docChatFeed.scrollTo({
            top: docChatFeed.scrollHeight,
            behavior: "smooth",
          });
        }
        syncChatFeedFade();
      });
    }

    if (docChatFeed) {
      docChatFeed.addEventListener("scroll", syncChatFeedFade, { passive: true });
    }

    function syncDocWorkspace({ scrollChatToEnd = false } = {}) {
      renderChatPane();
      renderStagePanels();
      if (docChatFeed) {
        if (scrollChatToEnd) {
          scrollChatFeedToEnd();
        } else {
          if (!docState.step1Done && docState.animStep === 0) {
            docChatFeed.scrollTop = 0;
          }
          syncChatFeedFade();
        }
      }
    }

    function runDocStep1() {
      docState.timeStep1User = formatSlackClock();
      docState.activeTab = "sheet";

      if (isDocReducedMotion()) {
        docState.step1Done = true;
        docState.timeStep1Ai = formatSlackClock();
        syncDocWorkspace({ scrollChatToEnd: true });
        return;
      }

      clearDocAnimTimers();
      docState.busy = true;
      docState.animStep = 1;
      docState.animSubStage = 1;
      docState.animProgress = 30;
      docState.scannedRowCount = 0;
      docState.scanningRowIndex = -1;
      syncDocWorkspace({ scrollChatToEnd: true });

      // 420ms: Step 1 file read done -> Step 2 rule code row-by-row scan starts (10 rows * 65ms)
      scheduleDocTimer(() => {
        docState.animSubStage = 2;
        docState.animProgress = 35;
        docState.scanningRowIndex = 0;
        docState.scannedRowCount = 0;
        renderChatPane();
        updateSheetScanInPlace();
        scrollChatFeedToEnd();
      }, 420);

      for (let i = 1; i <= STATEMENT_ROWS.length; i += 1) {
        scheduleDocTimer(() => {
          docState.scannedRowCount = i;
          docState.scanningRowIndex = i < STATEMENT_ROWS.length ? i : -1;
          docState.animProgress = Math.min(86, 35 + Math.round((i / STATEMENT_ROWS.length) * 50));
          updateWorkingProgressInPlace();
          updateSheetScanInPlace();
        }, 420 + i * 65);
      }

      // 1150ms: Step 2 & Step 3 checklist done (100% progress)
      scheduleDocTimer(() => {
        docState.scannedRowCount = STATEMENT_ROWS.length;
        docState.scanningRowIndex = -1;
        docState.animSubStage = 3;
        docState.animProgress = 100;
        renderChatPane();
        updateSheetScanInPlace();
        scrollChatFeedToEnd();
      }, 1150);

      // 1450ms: Finalize into Slack Approval Attachment Card + Reactions
      scheduleDocTimer(() => {
        clearDocAnimTimers();
        docState.step1Done = true;
        docState.timeStep1Ai = formatSlackClock();
        syncDocWorkspace({ scrollChatToEnd: true });
      }, 1450);
    }

    function runDocStep2() {
      docState.timeStep2User = formatSlackClock();
      ["a2-work", "a2-done"].forEach((k) => docState.enteredMsgKeys.delete(k));

      if (isDocReducedMotion()) {
        docState.step2Done = true;
        docState.executedTime = formatShortTime();
        docState.timeStep2Ai = formatSlackClock();
        docState.activeTab = "erp";
        syncDocWorkspace({ scrollChatToEnd: true });
        return;
      }

      clearDocAnimTimers();
      docState.busy = true;
      docState.animStep = 2;
      docState.animProgress = 22;
      syncDocWorkspace({ scrollChatToEnd: true });

      scheduleDocTimer(() => {
        docState.animProgress = 68;
        updateWorkingProgressInPlace();
      }, 320);

      scheduleDocTimer(() => {
        docState.animProgress = 100;
        updateWorkingProgressInPlace();
      }, 720);

      // 950ms: Switch to ERP tab with staggered row reveal + Green Completion Card
      scheduleDocTimer(() => {
        clearDocAnimTimers();
        docState.step2Done = true;
        docState.executedTime = formatShortTime();
        docState.timeStep2Ai = formatSlackClock();
        docState.activeTab = "erp";
        docState.justRevealedErp = true;
        syncDocWorkspace({ scrollChatToEnd: true });
      }, 950);
    }

    function runDocStep3() {
      docState.timeStep3User = formatSlackClock();
      ["a3-work", "a3-done"].forEach((k) => docState.enteredMsgKeys.delete(k));

      if (isDocReducedMotion()) {
        docState.ruleMode = "applied";
        docState.timeStep3Ai = formatSlackClock();
        syncDocWorkspace({ scrollChatToEnd: true });
        return;
      }

      clearDocAnimTimers();
      docState.busy = true;
      docState.animStep = 3;
      docState.animProgress = 26;
      syncDocWorkspace({ scrollChatToEnd: true });

      scheduleDocTimer(() => {
        docState.animProgress = 74;
        updateWorkingProgressInPlace();
      }, 300);

      scheduleDocTimer(() => {
        docState.animProgress = 100;
        updateWorkingProgressInPlace();
      }, 650);

      // 850ms: Slide in Rule v1.1 banner + Blue Rule Card
      scheduleDocTimer(() => {
        clearDocAnimTimers();
        docState.ruleMode = "applied";
        docState.timeStep3Ai = formatSlackClock();
        docState.justRevealedRule = true;
        syncDocWorkspace({ scrollChatToEnd: true });
      }, 850);
    }

    // Bottom Primary Button Click Handler (Steps 1 -> 2 -> 3 -> Reset)
    btnDocChatAction.addEventListener("click", () => {
      if (docState.busy) return;

      if (docTourIndex !== -1) {
        closeDocTour(true, false);
      }

      if (!docState.step1Done) {
        runDocStep1();
        return;
      }

      if (!docState.step2Done) {
        runDocStep2();
        return;
      }

      if (docState.ruleMode !== "applied") {
        runDocStep3();
        return;
      }

      resetDocAiState();
    });

    if (btnDocChatResetSub) {
      btnDocChatResetSub.addEventListener("click", () => {
        resetDocAiState();
      });
    }

    // Desktop Stage Tabs
    docStageTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        docState.activeTab = tab.dataset.docStageTab;
        renderStagePanels();
        renderChatPane();
      });
    });

    // Mobile Modal Stage Tabs & Close Controls
    docModalTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        docState.activeTab = tab.dataset.docModalTab;
        renderStagePanels();
        renderChatPane();
      });
    });

    if (btnCloseDocStageModal) {
      btnCloseDocStageModal.addEventListener("click", () => closeDocStageModal(true));
    }
    if (docStageModalBackdrop) {
      docStageModalBackdrop.addEventListener("click", () => closeDocStageModal(true));
    }

    window.addEventListener("keydown", (e) => {
      if (!docStageModal || docStageModal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeDocStageModal(true);
      } else if (e.key === "Tab") {
        const focusables = Array.from(
          docStageModal.querySelectorAll("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    });

    // Demo 2 2-Step Spotlight Tour
    const DOC_TOUR_STEPS = [
      {
        getTarget: () => btnDocChatAction,
        title: "1단계: 파란 버튼만 순서대로 눌러 보세요",
        desc: "타이핑이나 파일 업로드 없이, 아래 파란 지시 버튼만 누르면 단가 대조부터 승인 발송까지 진행됩니다.",
        descFallback:
          "타이핑이나 파일 업로드 없이, 강조된 파란 지시 버튼만 누르면 단가 대조부터 승인 발송까지 진행됩니다.",
        nextLabel: "다음",
      },
      {
        getTarget: () => {
          if (window.innerWidth <= 900) {
            return (
              docChatFeed.querySelector(".doc-mobile-open-btn") ||
              docChatFeed
            );
          }
          return docStagePane;
        },
        title: "2단계: 대조 표와 메일·회계 결과를 바로 확인합니다",
        desc: "오른쪽 결과 화면에서 명세서 대조 표와 정정 메일 초안, 회계 엑셀 결과를 실시간으로 확인합니다.",
        descMobile:
          "대화창 안의 미리보기·결과 보기 버튼을 누르면 대조 표와 메일·회계 엑셀 전체 화면을 바로 확인합니다.",
        nextLabel: "시작하기",
      },
    ];

    isDocTourDone = function checkDocTourDone() {
      try {
        return sessionStorage.getItem(DOC_TOUR_SESSION_KEY) === "1";
      } catch {
        return false;
      }
    };

    function markDocTourDone() {
      try {
        sessionStorage.setItem(DOC_TOUR_SESSION_KEY, "1");
      } catch {
        // Ignore private browsing storage limits
      }
    }

    function positionDocTourStep() {
      if (docTourIndex < 0 || !docTourLayer || docTourLayer.hidden) return;
      const stepDef = DOC_TOUR_STEPS[docTourIndex];
      const target = stepDef && stepDef.getTarget();
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const pad = docTourIndex === 0 ? 4 : 8;
      const spotTop = Math.max(8, rect.top - pad);
      const spotLeft = Math.max(8, rect.left - pad);
      const spotWidth = Math.min(window.innerWidth - 16, rect.width + pad * 2);
      const spotHeight = Math.min(window.innerHeight - 16, rect.height + pad * 2);

      docTourSpotlight.style.top = `${spotTop}px`;
      docTourSpotlight.style.left = `${spotLeft}px`;
      docTourSpotlight.style.width = `${spotWidth}px`;
      docTourSpotlight.style.height = `${spotHeight}px`;

      const cardRect = docTourCard.getBoundingClientRect();
      const cardW = cardRect.width || Math.min(360, window.innerWidth - 32);
      const cardH = cardRect.height || 205;
      const gap = 14;
      const margin = 16;

      let cardTop;
      let cardLeft;

      if (window.innerWidth > 900 && docTourIndex === 0) {
        cardLeft = spotLeft + (spotWidth - cardW) / 2;
        if (spotTop >= cardH + gap + margin) {
          cardTop = spotTop - cardH - gap;
        } else {
          cardLeft = spotLeft + spotWidth + gap;
          cardTop = spotTop - cardH + spotHeight;
        }
      } else if (window.innerWidth > 900 && docTourIndex === 1) {
        cardLeft = Math.max(margin, spotLeft - cardW - gap);
        cardTop = spotTop + 24;
      } else {
        const spaceAbove = spotTop;
        const spaceBelow = window.innerHeight - (spotTop + spotHeight);
        if (spaceBelow >= cardH + gap + margin) {
          cardTop = spotTop + spotHeight + gap;
        } else if (spaceAbove >= cardH + gap + margin) {
          cardTop = spotTop - cardH - gap;
        } else {
          cardTop = margin + 64;
        }
        cardLeft = spotLeft;
      }

      cardTop = Math.max(margin, Math.min(cardTop, window.innerHeight - cardH - margin));
      cardLeft = Math.max(margin, Math.min(cardLeft, window.innerWidth - cardW - margin));

      docTourCard.style.top = `${cardTop}px`;
      docTourCard.style.left = `${cardLeft}px`;

      if (docTourDesc) {
        if (docTourIndex === 0) {
          const isCardStrictlyAbove = cardTop + cardH <= spotTop + 4;
          docTourDesc.textContent = isCardStrictlyAbove
            ? stepDef.desc
            : stepDef.descFallback;
        } else if (docTourIndex === 1) {
          docTourDesc.textContent =
            window.innerWidth <= 900 && stepDef.descMobile
              ? stepDef.descMobile
              : stepDef.desc;
        }
      }
    }

    function renderDocTourStep(idx) {
      if (!docTourLayer) return;
      docTourIndex = idx;
      const stepDef = DOC_TOUR_STEPS[idx];
      if (!stepDef) {
        closeDocTour(true);
        return;
      }

      docTourProgress.textContent = `${idx + 1} / ${DOC_TOUR_STEPS.length}`;
      docTourTitle.textContent = stepDef.title;
      docTourDesc.textContent = stepDef.desc;
      btnDocTourNext.textContent = stepDef.nextLabel;

      if (docTourDots) {
        [...docTourDots.children].forEach((dot, i) => {
          dot.classList.toggle("is-active", i === idx);
        });
      }

      docTourLayer.hidden = false;
      const target = stepDef.getTarget();
      if (target) {
        const r = target.getBoundingClientRect();
        if (r.top < 64 || r.bottom > window.innerHeight - 16) {
          target.scrollIntoView({ behavior: "instant", block: "center" });
        }
      }

      requestAnimationFrame(() => {
        positionDocTourStep();
        if (!docLastInputKeyboard && docTourCard) {
          docTourCard.focus({ preventScroll: true });
        } else if (btnDocTourNext) {
          btnDocTourNext.focus({ preventScroll: true });
        }
      });
    }

    startDocTour = function openDocTour() {
      if (viewDemoDocAi.hidden) return;
      closeDocStageModal(false);
      if (docTourIndex === -1 && document.activeElement instanceof HTMLElement) {
        docTourPrevFocusEl = document.activeElement;
      }
      renderDocTourStep(0);
    };

    closeDocTour = function dismissDocTour(persist = true, restoreFocus = true) {
      const wasOpen = docTourIndex !== -1 || (docTourLayer && !docTourLayer.hidden);
      docTourIndex = -1;
      if (!docLastInputKeyboard && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      if (docTourLayer) docTourLayer.hidden = true;
      if (persist) markDocTourDone();
      if (wasOpen && restoreFocus) {
        const visibleReplay = [...replayDocTourBtns].find(
          (el) => el.isConnected && el.offsetParent !== null
        );
        const fallback =
          (docTourPrevFocusEl &&
          docTourPrevFocusEl.isConnected &&
          docTourPrevFocusEl.offsetParent !== null
            ? docTourPrevFocusEl
            : visibleReplay) || docAiHeading;
        if (fallback && typeof fallback.focus === "function") {
          fallback.focus({ preventScroll: true });
        }
      }
      docTourPrevFocusEl = null;
    };

    if (btnDocTourNext) {
      btnDocTourNext.addEventListener("click", () => {
        if (docTourIndex + 1 < DOC_TOUR_STEPS.length) {
          renderDocTourStep(docTourIndex + 1);
        } else {
          closeDocTour(true);
        }
      });
    }

    if (btnDocTourSkip) {
      btnDocTourSkip.addEventListener("click", () => closeDocTour(true));
    }

    if (docTourClickShield) {
      docTourClickShield.addEventListener("click", () => closeDocTour(true));
    }

    replayDocTourBtns.forEach((btn) => {
      btn.addEventListener("click", () => startDocTour());
    });

    window.addEventListener("keydown", (e) => {
      if (docTourIndex === -1 || !docTourLayer || docTourLayer.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeDocTour(true);
      } else if (e.key === "Tab") {
        const focusables = [btnDocTourSkip, btnDocTourNext].filter(
          (el) => el && !el.disabled && el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === docTourCard)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        } else if (!docTourCard.contains(document.activeElement)) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    });

    window.addEventListener("resize", () => {
      positionDocTourStep();
      syncTableScrollFades(docStageBody);
      if (docStageModal && !docStageModal.hidden) {
        syncTableScrollFades(docStageModalBody);
      }
      if (window.innerWidth > 900 && docStageModal && !docStageModal.hidden) {
        closeDocStageModal(false);
      }
    });
    window.addEventListener("scroll", positionDocTourStep, { passive: true });

    syncDocWorkspace();
  }

  applyRoute(false);
})();
