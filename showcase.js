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
    home: "정기 보고서 자동화 사례와 데모를 보고 문의드립니다.\n자동화하고 싶은 업무(예: 월간 보고서 엑셀 정리와 PDF 발송): \n희망 방식(가벼운 프로그램 / 시스템 구축 / 상담 후 결정): ",
    demo: "정기 보고서 자동화 사례와 데모를 보고 문의드립니다.\n자동화하고 싶은 업무(예: 월간 보고서 엑셀 정리와 PDF 발송): \n희망 방식(가벼운 프로그램 / 시스템 구축 / 상담 후 결정): ",
    case: "정기 보고서 자동화 사례와 데모를 보고 문의드립니다.\n자동화하고 싶은 업무(예: 월간 보고서 엑셀 정리와 PDF 발송): \n희망 방식(가벼운 프로그램 / 시스템 구축 / 상담 후 결정): ",
    hub: "정기 보고서 자동화 사례와 데모를 보고 문의드립니다.\n자동화하고 싶은 업무(예: 월간 보고서 엑셀 정리와 PDF 발송): \n희망 방식(가벼운 프로그램 / 시스템 구축 / 상담 후 결정): ",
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
    const ctx = btn.dataset.copyConsult || (document.getElementById("view-demo-report") ? "demo" : "case");
    let timer = null;

    btn.addEventListener("click", async () => {
      const useCompactLabel =
        isShort || window.innerWidth <= 680 || (btn.offsetWidth > 0 && btn.offsetWidth < 220);
      const copyText = CONSULT_COPY_TEXT[ctx] || CONSULT_COPY_TEXT.demo;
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
  if (!viewCatalog || !viewDemoReport) return;

  const catalogHeading = document.getElementById("catalogHeading");
  const demoHeading = document.getElementById("demoHeading");

  function applyRoute(userTriggered = false) {
    const hash = window.location.hash || "#catalog";
    const isReportDemo = hash === "#demo/report-automation";

    document.body.classList.toggle("is-demo-route", isReportDemo);
    viewCatalog.hidden = isReportDemo;
    viewDemoReport.hidden = !isReportDemo;
    document.title = isReportDemo
      ? "정기 보고서 자동화 | Go×2 Maker"
      : "Go×2 Maker | 업무 자동화 및 맞춤 프로그램 쇼케이스";

    updateMobileStickyCtaVisibility();

    if (!isReportDemo) {
      closeTour(false, false);
    }

    if (userTriggered) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "instant";
      window.scrollTo({ top: 0, behavior });
      const targetHeading = isReportDemo ? demoHeading : catalogHeading;
      if (targetHeading) targetHeading.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll("[data-open-demo]").forEach((el) => {
    const open = () => {
      window.location.hash = `#demo/${el.dataset.openDemo}`;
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
        postSendDesc.textContent = allDone
          ? "따로 기획서를 준비하지 않으셔도 지금 쓰시는 엑셀이나 보고서 양식 캡처만 보내주시면 가벼운 프로그램(20만 원~)과 시스템 구축(500만 원~) 중 알맞은 제작 방식과 견적을 안내해 드립니다. 문의 문구를 복사해 숨고 채팅창에 편하게 남겨 주세요."
          : "따로 기획서를 준비하지 않으셔도 지금 쓰시는 엑셀이나 보고서 양식 캡처만 보내주시면 견적을 안내해 드립니다. 가벼운 프로그램(20만 원~)과 시스템 구축(500만 원~) 중 우리 회사에 맞는 제작 방식을 함께 안내해 드립니다.";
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

  // Initialize
  selectSite("alpha", { initialStep: 1 });
  applyRoute(false);
})();
