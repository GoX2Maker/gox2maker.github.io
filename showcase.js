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
    "demo-quote-contract":
      "1:1 AI 비서 대화와 자동 검산 규칙으로 만드는 견적서·계약서 발행 AI 자동화 데모를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② AI 대화 정리·자동 검산 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    "demo-attendance":
      "출퇴근 관리·근무일지 엑셀 집계 데모를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 출결·보정·엑셀 집계 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n직원 수·간단한 업무 설명(선택): ",
    case: "D사 정기 보고서 자동화 구축 사례를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 정기 보고서·발송 시스템 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    "case-quote":
      "견적서·계약서 발행 AI 자동화 사례를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② AI 대화 정리·자동 검산 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n간단한 업무 설명(선택): ",
    "case-attendance":
      "L사 출퇴근·근무일지 자동 집계 구축 사례를 보고 문의드립니다.\n희망 진행 번호(① 반복 작업 하나부터 우선 자동화 / ② 출결·보정·엑셀 집계 화면 맞춤 구성 / ③ 채팅으로 범위부터 같이 정리): \n직원 수·간단한 업무 설명(선택): ",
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
      if (btn.closest("#view-demo-attendance")) {
        rawCtx = "demo-attendance";
      } else if (btn.closest("#view-demo-quote-contract")) {
        rawCtx = "demo-quote-contract";
      } else if (btn.closest("#view-demo-doc-ai")) {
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
    let lightboxPushedHistory = false;
    let pendingHistoryBackCount = 0;

    if (
      lightbox.hidden &&
      window.history.state &&
      typeof window.history.state === "object" &&
      window.history.state.__g2Lightbox
    ) {
      const cleanBootState = { ...window.history.state };
      delete cleanBootState.__g2Lightbox;
      try {
        window.history.replaceState(cleanBootState, "", window.location.href);
      } catch {
        // Ignore history state errors
      }
    }

    if (lightboxImg) {
      lightboxImg.setAttribute("draggable", "false");
    }

    function ensureLightboxHistoryEntry() {
      if (lightboxPushedHistory || pendingHistoryBackCount > 0) return;
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      try {
        if (currentState.__g2Lightbox) {
          window.history.replaceState(
            { ...currentState, __g2Lightbox: true },
            "",
            window.location.href
          );
          lightboxPushedHistory = true;
        } else {
          window.history.pushState(
            { ...currentState, __g2Lightbox: true },
            "",
            window.location.href
          );
          lightboxPushedHistory = true;
        }
      } catch {
        // Ignore history state errors
      }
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

      ensureLightboxHistoryEntry();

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

    function closeLightbox({ fromPopstate = false } = {}) {
      if (lightbox.hidden) {
        if (fromPopstate) {
          lightboxPushedHistory = false;
        }
        return;
      }
      setLightboxZoom(false);
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
      document.body.classList.remove("is-modal-open");
      if (lightboxTriggerEl && typeof lightboxTriggerEl.focus === "function") {
        lightboxTriggerEl.focus({ preventScroll: true });
      }
      lightboxTriggerEl = null;

      if (fromPopstate) {
        lightboxPushedHistory = false;
      } else if (lightboxPushedHistory) {
        lightboxPushedHistory = false;
        pendingHistoryBackCount += 1;
        try {
          window.history.back();
        } catch {
          pendingHistoryBackCount = Math.max(0, pendingHistoryBackCount - 1);
        }
      }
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

    btnCloseLightbox.addEventListener("click", () => closeLightbox());
    if (lightboxBackdrop) {
      lightboxBackdrop.addEventListener("click", () => closeLightbox());
    }

    window.addEventListener("popstate", () => {
      if (pendingHistoryBackCount > 0) {
        pendingHistoryBackCount -= 1;
        if (pendingHistoryBackCount === 0 && !lightbox.hidden && !lightboxPushedHistory) {
          ensureLightboxHistoryEntry();
        }
        return;
      }
      if (!lightbox.hidden) {
        closeLightbox({ fromPopstate: true });
      }
    });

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
  const viewDemoQuoteContract = document.getElementById("view-demo-quote-contract");
  const viewDemoAttendance = document.getElementById("view-demo-attendance");
  if (!viewCatalog || !viewDemoReport) return;

  const catalogHeading = document.getElementById("catalogHeading");
  const demoHeading = document.getElementById("demoHeading");
  const docAiHeading = document.getElementById("docAiHeading");
  const qcHeading = document.getElementById("qcHeading");
  const attHeading = document.getElementById("attHeading");

  var cancelAttAnimations = () => {};
  var closeAttCalendarModal = () => {};
  var closeAttTour = () => {};

  function applyRoute(userTriggered = false) {
    const hash = window.location.hash || "#catalog";
    const isReportDemo = hash === "#demo/report-automation" || hash === "#demo-report";
    const isDocAiDemo = Boolean(
      viewDemoDocAi && (hash === "#demo-doc-ai" || hash === "#demo/doc-automation")
    );
    const isQcDemo = Boolean(
      viewDemoQuoteContract &&
        (hash === "#demo/quote-contract" || hash === "#demo-quote-contract")
    );
    const isAttDemo = Boolean(
      viewDemoAttendance &&
        (hash === "#demo/attendance-excel" || hash === "#demo-attendance-excel")
    );
    const isCatalog = !isReportDemo && !isDocAiDemo && !isQcDemo && !isAttDemo;

    document.body.classList.toggle("is-demo-route", isReportDemo);
    document.body.classList.toggle("is-doc-ai-route", isDocAiDemo);
    document.body.classList.toggle("is-quote-contract-route", isQcDemo);
    document.body.classList.toggle("is-attendance-route", isAttDemo);
    viewCatalog.hidden = !isCatalog;
    viewDemoReport.hidden = !isReportDemo;
    if (viewDemoDocAi) {
      viewDemoDocAi.hidden = !isDocAiDemo;
    }
    if (viewDemoQuoteContract) {
      viewDemoQuoteContract.hidden = !isQcDemo;
    }
    if (viewDemoAttendance) {
      viewDemoAttendance.hidden = !isAttDemo;
    }

    document.title = isReportDemo
      ? "정기 보고서 자동화 | Gox2Maker"
      : isDocAiDemo
        ? "거래처 명세서 AI 자동 대조 | Gox2Maker"
        : isQcDemo
          ? "견적서·계약서 자동 발행 | Gox2Maker"
          : isAttDemo
            ? "출퇴근 관리·근무일지 엑셀 집계 | Gox2Maker"
            : "업무 자동화 체험 데모 | Gox2Maker";

    updateMobileStickyCtaVisibility();

    if (!isReportDemo) {
      closeTour(false, false);
    }

    if (!isDocAiDemo) {
      cancelDocAiAnimations();
      closeDocStageModal(false);
      closeDocTour(false, false);
    }

    if (!isQcDemo) {
      cancelQcAnimations();
      closeQcTour(false, false);
    }

    if (!isAttDemo) {
      cancelAttAnimations();
      closeAttCalendarModal(false);
      closeAttTour(false, false);
    }

    if (userTriggered) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "instant";
      window.scrollTo({ top: 0, behavior });
      const targetHeading = isReportDemo
        ? demoHeading
        : isDocAiDemo
          ? docAiHeading
          : isQcDemo
            ? qcHeading
            : isAttDemo
              ? attHeading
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

  /* =========================================================
     6. DEMO 3 (v4): 1:1 AI DOCUMENT ASSISTANT CHAT <-> LIVE A4 CANVAS (#view-demo-quote-contract)
     ========================================================= */
  var qcTourIndex = -1;
  var cancelQcAnimations = () => {};
  var closeQcTour = () => {};
  var isQcTourDone = () => true;
  var startQcTour = () => {};

  function initQuoteContractDemo() {
    if (!viewDemoQuoteContract) return;

    const QC_SUPPLIER = {
      name: "예시 제작사 (가상)",
      phone: "010-0000-0000",
      bankAccount: "예시은행 DEMO-0000 (예금주 예시 제작사)",
      issuedOn: "2026년 12월 24일",
      validUntil: "2027년 01월 07일",
      contractDate: "2026년 12월 24일",
    };

    const QC_RATIOS = {
      "30-40-30": {
        key: "30-40-30",
        label: "30 / 40 / 30%",
        shortCode: "30/40/30",
        shortPct: "30/40/30%",
        orderLabel: '"30/40/30%로"',
        steps: [
          { name: "착수금", short: "착수금", percent: 30, timing: "계약 체결 후 3영업일 이내" },
          { name: "중도금", short: "중도금", percent: 40, timing: "중간 화면 시연 확인 후" },
          { name: "잔금", short: "잔금", percent: 30, timing: "최종 검수 및 납품 완료 후" },
        ],
      },
      "50-50": {
        key: "50-50",
        label: "50 / 50%",
        shortCode: "50/50",
        shortPct: "50/50%",
        orderLabel: '"50/50%로"',
        steps: [
          { name: "착수금", short: "착수금", percent: 50, timing: "계약 체결 후 3영업일 이내" },
          { name: "잔금", short: "잔금", percent: 50, timing: "최종 검수 및 납품 완료 후" },
        ],
      },
      "33-34-33": {
        key: "33-34-33",
        label: "33 / 34 / 33%",
        shortCode: "33/34/33",
        shortPct: "33/34/33%",
        orderLabel: '"33/34/33%로"',
        steps: [
          { name: "착수금", short: "착수금", percent: 33, timing: "계약 체결 후 3영업일 이내" },
          { name: "중도금", short: "중도금", percent: 34, timing: "중간 화면 시연 확인 후" },
          { name: "잔금", short: "잔금", percent: 33, timing: "최종 검수 및 납품 완료 후" },
        ],
      },
    };

    const QC_PRESET_ORDER = ["facility", "interior", "logistics"];

    const QC_PRESETS = {
      facility: {
        id: "facility",
        chipName: "한빛설비",
        chipAmount: "700만 원",
        sourceFile: "한빛설비_상담메모.txt",
        sourceDesc: "한빛설비 상담 메모",
        sourceLines: [
          "수신 (주)한빛설비 김도현 팀장 · 현장 설비 정기점검 및 월간 PDF 자동화",
          "공수 설계 0.5 · 개발 1.0 · 검수 0.5 · 기간 4주 · 착수금 30 / 중도금 40 / 잔금 30%",
        ],
        recipient: "(주)한빛설비 김도현 팀장",
        projectName: "현장 설비 정기점검 및 보고서 자동화 프로그램",
        target: "현장 설비 점검표 입력·검산 및 월간 보고서 PDF 발행 업무",
        features: "점검표 누락 검증, 설비별 A4 결과 보고서 자동 생성, 담당자 권한 구분",
        duration: "착수일로부터 4주 (설계 1주 · 개발 2주 · 검수 1주)",
        basisNote: "단계별 투입 공수(MM) × 기준 단가 산정 (원 미만 반올림)",
        defaultRatio: "30-40-30",
        phases: [
          {
            key: "design",
            name: "설계",
            summary: "현장 점검 양식 분석 및 화면·데이터 구조 설계",
            effort: 0.5,
            rateWon: 4000000,
            tasks: [{ name: "점검 항목 표준화 및 화면 흐름 설계", baseEffort: 0.5 }],
          },
          {
            key: "dev",
            name: "개발",
            summary: "점검표 검증, 설비별 A4 PDF 생성, 권한 관리",
            effort: 1.0,
            rateWon: 4000000,
            tasks: [
              { name: "현장 점검표 입력 및 필수값 누락 검증", baseEffort: 0.4 },
              { name: "설비별 A4 결과 보고서 PDF 자동 생성", baseEffort: 0.35 },
              { name: "담당자 권한 구분 및 발행 이력 보관", baseEffort: 0.25 },
            ],
          },
          {
            key: "qa",
            name: "검수",
            summary: "실제 양식 대조 검수, 사용자 안내 및 안정화",
            effort: 0.5,
            rateWon: 2000000,
            tasks: [{ name: "실제 보고서 양식 대조 검수 및 사용 안내", baseEffort: 0.5 }],
          },
        ],
        schedule: [
          { when: "1주 차", item: "요구사항·양식 설계", output: "화면·항목 구성표", check: "점검표 필수 항목 및 출력 서식 확정" },
          { when: "2~3주 차", item: "핵심 자동화 구현", output: "중간 실행 화면·샘플 PDF", check: "누락 차단 및 설비별 PDF 시연 확인" },
          { when: "4주 차", item: "검수·납품·안내", output: "실행 프로그램·매뉴얼", check: "실제 데이터 대조 통과 및 6개월 무상 A/S 개시" },
        ],
      },
      interior: {
        id: "interior",
        chipName: "서연인테리어",
        chipAmount: "165만 원",
        sourceFile: "서연인테리어_요청정리.txt",
        sourceDesc: "서연인테리어 요청 정리",
        sourceLines: [
          "수신 서연인테리어 박지은 실장 · 시공 자재 단가 검산 및 A4 견적서 도구",
          "공수 설계 0.15 · 개발 0.35 · 검수 0.1 · 기간 1주 · 착수금 50 / 잔금 50%",
        ],
        recipient: "서연인테리어 박지은 실장",
        projectName: "시공 자재 견적 검산 및 A4 견적서 자동 발행 도구",
        target: "공정별 시공 자재 단가 검산 및 고객 제출용 A4 견적서 작성 업무",
        features: "자재 단가·수량 원 단위 검산, 한글 금액 자동 표기, A4 견적서 PDF 출력",
        duration: "착수일로부터 1주 (설계 1일 · 개발 4일 · 검수 2일)",
        basisNote: "단일 PC 실행형 가벼운 프로그램 기준 산정 (원 미만 반올림)",
        defaultRatio: "50-50",
        phases: [
          {
            key: "design",
            name: "설계",
            summary: "자재 단가표 구조 및 견적 양식 항목 매핑",
            effort: 0.15,
            rateWon: 3000000,
            tasks: [{ name: "자재 단가표 및 견적 서식 항목 기준 정리", baseEffort: 0.15 }],
          },
          {
            key: "dev",
            name: "개발",
            summary: "공정별 단가 자동 검산 및 A4 견적서 PDF 변환",
            effort: 0.35,
            rateWon: 3000000,
            tasks: [
              { name: "공정별 자재 단가·부가세·한글 금액 자동 검산", baseEffort: 0.2 },
              { name: "고객 제출용 A4 견적서 페이지 나눔 및 PDF 출력", baseEffort: 0.15 },
            ],
          },
          {
            key: "qa",
            name: "검수",
            summary: "샘플 견적 10건 검산 대조 및 담당자 PC 설치",
            effort: 0.1,
            rateWon: 1500000,
            tasks: [{ name: "실제 견적서 양식 대조 검수 및 PC 설치", baseEffort: 0.1 }],
          },
        ],
        schedule: [
          { when: "1~2일 차", item: "단가표·서식 매핑", output: "입력 엑셀·출력 시안", check: "공정 분류 및 표지·내역 표 구성 확인" },
          { when: "3~5일 차", item: "검산·PDF 도구 구현", output: "PC 실행 파일·샘플 PDF", check: "반올림·한글 금액·페이지 나눔 시연 확인" },
          { when: "6~7일 차", item: "설치 및 사용 안내", output: "최종 프로그램·가이드", check: "담당자 PC 단독 실행 확인 및 6개월 무상 A/S" },
        ],
      },
      logistics: {
        id: "logistics",
        chipName: "다온물류",
        chipAmount: "419만 원",
        sourceFile: "다온물류_단가및일정.txt",
        sourceDesc: "다온물류 단가·일정 자료",
        sourceLines: [
          "수신 (주)다온물류 정우성 과장 · 화주사별 발주 집계 및 월간 정산 PDF",
          "공수 설계 0.35 · 개발 0.75 · 검수 0.25 · 기간 3주 · 착수금 33 / 중도금 34 / 잔금 33%",
        ],
        recipient: "(주)다온물류 정우성 과장",
        projectName: "화주사별 발주 집계 및 월간 정산서 자동 발행 프로그램",
        target: "화주사별 출고·운임 발주서 집계 및 월간 정산 PDF 발행 업무",
        features: "화주사별 운임 단가 대조, 누락 건 사전 차단, 월간 정산서 A4 PDF 생성",
        duration: "착수일로부터 3주 (설계 4일 · 개발 2주 · 검수 3일)",
        basisNote: "단계별 투입 공수(MM) × 기준 단가 산정 (원 미만 반올림)",
        defaultRatio: "33-34-33",
        phases: [
          {
            key: "design",
            name: "설계",
            summary: "화주사별 운임 기준표 및 정산 양식 규칙 설계",
            effort: 0.35,
            rateWon: 3400000,
            tasks: [{ name: "화주사별 운임표 및 정산 항목 규칙 설계", baseEffort: 0.35 }],
          },
          {
            key: "dev",
            name: "개발",
            summary: "발주 내역 자동 집계 및 화주사별 정산 PDF 생성",
            effort: 0.75,
            rateWon: 3400000,
            tasks: [
              { name: "화주사별 발주 집계 및 운임 단가 자동 검산", baseEffort: 0.4 },
              { name: "월간 정산서 A4 PDF 일괄 발행 및 버전 보호", baseEffort: 0.35 },
            ],
          },
          {
            key: "qa",
            name: "검수",
            summary: "과거 정산 내역 교차 검증 및 담당자 인수 안내",
            effort: 0.25,
            rateWon: 1800000,
            tasks: [{ name: "전월 정산 금액 교차 검증 및 운영 안내", baseEffort: 0.25 }],
          },
        ],
        schedule: [
          { when: "1주 차", item: "운임표·정산서 설계", output: "검산 규칙·양식 정의서", check: "화주사별 운임 조건 및 예외 기준 확정" },
          { when: "2주 차", item: "집계·PDF 생성 구현", output: "중간 시연 화면·정산 PDF", check: "누락 차단 및 정산 금액 일치 확인" },
          { when: "3주 차", item: "교차 검수 및 납품", output: "최종 프로그램·운영 문서", check: "실제 발주 파일 대조 통과 및 6개월 무상 A/S" },
        ],
      },
    };

    // Pure Function 1: Integer Won -> Formal Korean Financial Words ("일금 칠백만 원정")
    function toKoreanWon(amount) {
      const n = Math.round(Number(amount) || 0);
      if (n <= 0) return "일금 영 원정";
      const digits = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
      const smallUnits = ["", "십", "백", "천"];
      const bigUnits = ["", "만", "억", "조"];

      let remaining = n;
      let groupIndex = 0;
      const parts = [];

      while (remaining > 0 && groupIndex < bigUnits.length) {
        const chunk = remaining % 10000;
        if (chunk > 0) {
          let chunkWords = "";
          let temp = chunk;
          let pos = 0;
          while (temp > 0) {
            const d = temp % 10;
            if (d > 0) {
              chunkWords = `${digits[d]}${smallUnits[pos]}${chunkWords}`;
            }
            temp = Math.floor(temp / 10);
            pos += 1;
          }
          parts.unshift(`${chunkWords}${bigUnits[groupIndex]}`);
        }
        remaining = Math.floor(remaining / 10000);
        groupIndex += 1;
      }

      return `일금 ${parts.join("")} 원정`;
    }

    function formatWon(n) {
      return Math.round(Number(n) || 0).toLocaleString("ko-KR");
    }

    function formatEffort(val) {
      const rounded = Math.round(Number(val) * 100) / 100;
      if (Number.isInteger(rounded)) return rounded.toFixed(1);
      const s = rounded.toFixed(2);
      return s.endsWith("0") ? s.slice(0, -1) : s;
    }

    // Pure Function 2: Exact Won Rounding & Cumulative Split Payment Math (0-won discrepancy guaranteed)
    function computeQuoteContractMath(preset, ratioKey, vatPercent = 10) {
      const ratioDef = QC_RATIOS[ratioKey] || QC_RATIOS["30-40-30"];

      const computedPhases = preset.phases.map((phase) => {
        const safeEffort = phase.effort;
        const amountWon = Math.round(safeEffort * phase.rateWon);

        const baseSum = phase.tasks.reduce((acc, t) => acc + t.baseEffort, 0) || 1;
        let cumWeight = 0;
        let prevTaskWon = 0;
        let prevTaskEffort = 0;

        const computedTasks = phase.tasks.map((task, idx) => {
          const isLast = idx === phase.tasks.length - 1;
          cumWeight += task.baseEffort / baseSum;
          const cumTaskWon = isLast ? amountWon : Math.round(amountWon * cumWeight);
          const taskWon = cumTaskWon - prevTaskWon;
          prevTaskWon = cumTaskWon;

          const cumEffortRounded = isLast
            ? Math.round(safeEffort * 100) / 100
            : Math.round(safeEffort * cumWeight * 100) / 100;
          const taskEffort = Math.max(0, Math.round((cumEffortRounded - prevTaskEffort) * 100) / 100);
          prevTaskEffort = cumEffortRounded;

          return {
            name: task.name,
            effort: taskEffort,
            amountWon: taskWon,
          };
        });

        return {
          ...phase,
          effort: safeEffort,
          amountWon,
          tasks: computedTasks,
        };
      });

      const totalEffort =
        Math.round(computedPhases.reduce((sum, p) => sum + p.effort, 0) * 100) / 100;
      const netWon = computedPhases.reduce((sum, p) => sum + p.amountWon, 0);
      const vatWon = Math.round((netWon * vatPercent) / 100);
      const grossWon = netWon + vatWon;
      const ratioPercentSum = ratioDef.steps.reduce((sum, s) => sum + s.percent, 0);

      let cumPercent = 0;
      let prevCumWon = 0;
      const payments = ratioDef.steps.map((step) => {
        cumPercent += step.percent;
        const cumWon = Math.round((netWon * cumPercent) / 100);
        const stepWon = cumWon - prevCumWon;
        prevCumWon = cumWon;
        return {
          ...step,
          amountWon: stepWon,
        };
      });

      const paymentSumWon = payments.reduce((sum, p) => sum + p.amountWon, 0);

      return {
        phases: computedPhases,
        totalEffort,
        netWon,
        vatWon,
        grossWon,
        vatPercent,
        netInWords: toKoreanWon(netWon),
        ratioDef,
        ratioPercentSum,
        payments,
        paymentSumWon,
      };
    }

    // Pure Function 3: Live Clause Numbering & Cross-Reference Alignment
    function computeContractClauses({ ndaOn, privacyOn }) {
      let nextNum = 12;
      const ndaNum = ndaOn ? nextNum++ : null;
      const privacyNum = privacyOn ? nextNum++ : null;
      const disputeNum = nextNum;

      const list = [
        {
          num: 10,
          title: "하자보수 및 무상 A/S",
          isAdded: false,
          isShifted: false,
          tag: "",
          bodyHtml:
            "수행자는 최종 검수 완료일로부터 6개월간 계약 범위 내 계산·서식 오류를 무상 수정하며, 세부 기능 범위는 확정 견적서(v1.0) 기준을 따른다.",
        },
        {
          num: 11,
          title: "산출물 귀속 및 권리",
          isAdded: false,
          isShifted: ndaOn || privacyOn,
          tag: ndaOn || privacyOn ? `참조 번호 자동 갱신 (→ 제${disputeNum}조)` : "",
          bodyHtml: `대금 완납과 동시에 납품 산출물의 사용권은 발주자에게 귀속되며, 계약 해석에 관한 이견은 <span class="qc-xref-pill">제${disputeNum}조</span>의 절차에 따른다.`,
        },
      ];

      if (ndaOn) {
        list.push({
          num: ndaNum,
          title: "비밀유지",
          isAdded: true,
          isShifted: false,
          tag: "선택 조항 추가됨",
          bodyHtml:
            "양 당사자는 본 계약 수행 과정에서 알게 된 상대방의 단가 기준, 거래처 정보, 영업 비밀을 상대방 서면 동의 없이 제3자에게 공개하거나 목적 외로 사용하지 아니한다.",
        });
      }

      if (privacyOn) {
        list.push({
          num: privacyNum,
          title: "개인정보 처리",
          isAdded: true,
          isShifted: false,
          tag: "선택 조항 추가됨",
          bodyHtml:
            "수행자는 용역 수행을 위해 전달받은 담당자 연락처 등 개인정보를 위탁 목적 범위 내에서만 안전하게 처리하며, 계약 종료 및 납품 완료 시 지체 없이 파기한다.",
        });
      }

      list.push({
        num: disputeNum,
        title: "분쟁 해결 및 준거법",
        isAdded: false,
        isShifted: ndaOn || privacyOn,
        tag: ndaOn || privacyOn ? `제12조 → 제${disputeNum}조 자동 정렬` : "기본 마지막 조항",
        bodyHtml: `본 계약에 명시되지 아니한 사항은 상호 협의하여 결정하며, 제1조부터 <span class="qc-xref-pill">제${disputeNum - 1}조</span>까지의 해석상 분쟁이 발생할 경우 대한민국 법령 및 관할 법원의 판단에 따른다.`,
      });

      return {
        totalCount: disputeNum,
        ndaNum,
        privacyNum,
        disputeNum,
        clauses: list,
      };
    }

    const SPARK_SVG_MINI = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L9.55 6.45L14.5 8L9.55 9.55L8 14.5L6.45 9.55L1.5 8L6.45 6.45L8 1.5Z" fill="currentColor"/></svg>`;

    let nextMessageSeq = 1;
    function nextMsgId() {
      return `qcm-${nextMessageSeq++}`;
    }

    const qcState = {
      presetId: "facility",
      step: 1, // 1 | 2 | 3
      status: "draft", // draft | quote_confirmed | contract_ready | contract_mismatch | contract_issued
      quoteConfirmed: false,
      contractIssued: false,
      mismatchActive: false,
      ratioKey: "30-40-30",
      clauses: {
        nda: false,
        privacy: false,
      },
      docPage: 1, // 1 | 2
      mobileTab: "chat", // "chat" | "doc" (모바일 <=680px 전용 표시 탭, PC 무관)
      docHasUnread: false, // 새 문서 생성/수정/차단/발행 시 true, 결과물 탭 진입 시 false
      busy: false,
      busyMode: "", // "s1" | "s2b" | ""
      typingText: "",
      composerMemoOpen: false,
      messages: [],
    };

    const QC_SEND_ICON_SVG = `<svg class="qc-send-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 12.75V3.5M8 3.5L3.75 7.75M8 3.5L12.25 7.75" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const QC_BUSY_SPINNER_HTML = `<svg class="qc-send-spinner" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-opacity="0.28" stroke-width="2.2"/><path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="qc-send-dots-static" aria-hidden="true">···</span>`;
    const QC_ARTIFACT_ICON_OK_SVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.25 2h5.1l2.9 2.9v9.1A1.25 1.25 0 0 1 11 15.25H4.25A1.25 1.25 0 0 1 3 14V3.25A1.25 1.25 0 0 1 4.25 2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.75 9.5l1.6 1.6 3.15-3.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const QC_ARTIFACT_ICON_BLUE_SVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.25 2h5.1l2.9 2.9v9.1A1.25 1.25 0 0 1 11 15.25H4.25A1.25 1.25 0 0 1 3 14V3.25A1.25 1.25 0 0 1 4.25 2Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M9.25 2.25V5h2.75M5.5 8h5M5.5 10.75h3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
    const QC_ARTIFACT_ICON_DANGER_SVG = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M8 5v3.5M8 11h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

    let qcAnimTimers = [];
    let qcDraftTimers = [];
    let qcNudgeTimers = [];
    let sheetPulseTimer = null;
    let qcDraftTargetText = "";
    let qcDraftTypingActive = false;
    let qcSendBtnIconMode = "ready";

    function isQcReducedMotion() {
      return Boolean(
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
    }

    function scheduleQcTimer(fn, delayMs) {
      const id = window.setTimeout(fn, delayMs);
      qcAnimTimers.push(id);
      return id;
    }

    // DOM Elements
    const qcPresetChips = document.getElementById("qcPresetChips");
    const qcMobilePresetSelect = document.getElementById("qcMobilePresetSelect");
    const qcStepTabs = viewDemoQuoteContract.querySelectorAll("[data-qc-step]");
    const qcAppShell = document.getElementById("qcAppShell");
    const qcMobileModeBar = document.getElementById("qcMobileModeBar");
    const btnQcMobileTabChat = document.getElementById("btnQcMobileTabChat");
    const btnQcMobileTabDoc = document.getElementById("btnQcMobileTabDoc");
    const qcMobileDocBadge = document.getElementById("qcMobileDocBadge");
    const qcMobileDocDot = document.getElementById("qcMobileDocDot");

    const qcChatStatusDot = document.getElementById("qcChatStatusDot");
    const qcChatStatusLabel = document.getElementById("qcChatStatusLabel");
    const btnQcNewChat = document.getElementById("btnQcNewChat");
    const qcChatFeed = document.getElementById("qcChatFeed");
    const qcChatComposer = document.getElementById("qcChatComposer");
    const qcComposerMemo = document.getElementById("qcComposerMemo");
    const qcComposerNudge = document.getElementById("qcComposerNudge");
    const qcSuggestChipsWrap = document.getElementById("qcSuggestChipsWrap");
    const qcSuggestChips = document.getElementById("qcSuggestChips");
    const qcComposerShell = document.getElementById("qcComposerShell");
    const qcComposerAttachRow = document.getElementById("qcComposerAttachRow");
    const btnQcAttachMemo = document.getElementById("btnQcAttachMemo");
    const qcComposerAttachName = document.getElementById("qcComposerAttachName");
    const qcComposerAttachToggle = document.getElementById("qcComposerAttachToggle");
    const qcComposerField = document.getElementById("qcComposerField");
    const qcComposerText = document.getElementById("qcComposerText");
    const qcComposerCaret = document.getElementById("qcComposerCaret");
    const qcComposerPlaceholder = document.getElementById("qcComposerPlaceholder");
    const btnQcSendPrimary = document.getElementById("btnQcSendPrimary");
    const qcComposerLocked = document.getElementById("qcComposerLocked");
    const btnQcLockedIssue = document.getElementById("btnQcLockedIssue");
    const btnQcRestoreMatch = document.getElementById("btnQcRestoreMatch");
    const qcComposerIssued = document.getElementById("qcComposerIssued");
    const btnQcCycleNext = document.getElementById("btnQcCycleNext");

    const qcStagePanel = document.getElementById("qcStagePanel");
    const btnQcPage1 = document.getElementById("btnQcPage1");
    const btnQcPage2 = document.getElementById("btnQcPage2");
    const qcStageHint = document.getElementById("qcStageHint");
    const qcStagePill = document.getElementById("qcStagePill");
    const qcPaperSheet = document.getElementById("qcPaperSheet");
    const qcPostSendConsult = document.getElementById("qcPostSendConsult");
    const qcMobileDocBar = document.getElementById("qcMobileDocBar");
    const printFullQuoteContract = document.getElementById("printFullQuoteContract");

    const qcTourLayer = document.getElementById("qcTourLayer");
    const qcTourClickShield = document.getElementById("qcTourClickShield");
    const qcTourSpotlight = document.getElementById("qcTourSpotlight");
    const qcTourCard = document.getElementById("qcTourCard");
    const qcTourProgress = document.getElementById("qcTourProgress");
    const qcTourTitle = document.getElementById("qcTourTitle");
    const qcTourDesc = document.getElementById("qcTourDesc");
    const qcTourDots = document.getElementById("qcTourDots");
    const btnQcTourSkip = document.getElementById("btnQcTourSkip");
    const btnQcTourNext = document.getElementById("btnQcTourNext");
    const replayQcTourBtns = viewDemoQuoteContract.querySelectorAll("[data-replay-qc-tour]");

    function clearQcDraftTimers() {
      while (qcDraftTimers.length > 0) {
        window.clearTimeout(qcDraftTimers.pop());
      }
      qcDraftTypingActive = false;
      if (qcComposerCaret) {
        qcComposerCaret.classList.remove("qc-caret--solid");
      }
    }

    function clearQcNudgeState() {
      while (qcNudgeTimers.length > 0) {
        window.clearTimeout(qcNudgeTimers.pop());
      }
      if (qcComposerNudge) {
        qcComposerNudge.hidden = true;
      }
      if (btnQcSendPrimary) {
        btnQcSendPrimary.classList.remove("is-nudged");
      }
    }

    cancelQcAnimations = function clearAllQcTimers() {
      while (qcAnimTimers.length > 0) {
        window.clearTimeout(qcAnimTimers.pop());
      }
      clearQcDraftTimers();
      clearQcNudgeState();
      if (sheetPulseTimer) {
        window.clearTimeout(sheetPulseTimer);
        sheetPulseTimer = null;
      }
      qcState.busy = false;
      qcState.busyMode = "";
      qcState.typingText = "";
    };

    function setSendBtnVisualMode(mode) {
      if (!btnQcSendPrimary) return;
      if (qcSendBtnIconMode !== mode) {
        qcSendBtnIconMode = mode;
        btnQcSendPrimary.innerHTML = mode === "busy" ? QC_BUSY_SPINNER_HTML : QC_SEND_ICON_SVG;
      }
    }

    function startDraftTyping(fullText) {
      if (!qcComposerText || !qcComposerCaret || !qcComposerPlaceholder) return;
      clearQcDraftTimers();
      qcDraftTargetText = fullText;
      qcComposerPlaceholder.hidden = true;
      qcComposerCaret.hidden = false;

      if (!fullText || isQcReducedMotion()) {
        qcComposerText.textContent = fullText;
        qcComposerCaret.classList.remove("qc-caret--solid");
        if (btnQcSendPrimary && !qcState.busy) {
          btnQcSendPrimary.classList.add("qc-send-btn--ready");
        }
        return;
      }

      qcDraftTypingActive = true;
      qcComposerText.textContent = "";
      qcComposerCaret.classList.add("qc-caret--solid");
      if (btnQcSendPrimary) {
        btnQcSendPrimary.classList.remove("qc-send-btn--ready");
      }

      const len = fullText.length;
      const stepSize = Math.max(1, Math.ceil(len / 18));
      const totalTicks = Math.max(1, Math.ceil(len / stepSize));
      const intervalMs = Math.max(16, Math.min(22, Math.round(315 / totalTicks)));

      for (let tick = 1; tick <= totalTicks; tick += 1) {
        const sliceEnd = Math.min(len, tick * stepSize);
        const isLast = sliceEnd >= len || tick === totalTicks;
        const timerId = scheduleQcTimer(() => {
          if (!qcDraftTypingActive) return;
          qcComposerText.textContent = fullText.slice(0, isLast ? len : sliceEnd);
          if (isLast) {
            qcDraftTypingActive = false;
            qcComposerCaret.classList.remove("qc-caret--solid");
            if (btnQcSendPrimary && !qcState.busy) {
              btnQcSendPrimary.classList.add("qc-send-btn--ready");
            }
          }
        }, tick * intervalMs);
        qcDraftTimers.push(timerId);
      }
    }

    function triggerComposerNudge() {
      if (qcState.busy || !qcComposerShell || qcComposerShell.hidden || !btnQcSendPrimary) return;
      clearQcNudgeState();

      btnQcSendPrimary.classList.remove("is-nudged");
      void btnQcSendPrimary.offsetWidth;
      btnQcSendPrimary.classList.add("is-nudged");
      btnQcSendPrimary.focus({ preventScroll: true });

      const nudgeBtnTimer = scheduleQcTimer(() => {
        if (btnQcSendPrimary) {
          btnQcSendPrimary.classList.remove("is-nudged");
        }
      }, 420);
      qcNudgeTimers.push(nudgeBtnTimer);

      if (qcComposerNudge) {
        qcComposerNudge.hidden = false;
        const nudgeMsgTimer = scheduleQcTimer(() => {
          if (qcComposerNudge) {
            qcComposerNudge.hidden = true;
          }
        }, 1800);
        qcNudgeTimers.push(nudgeMsgTimer);
      }
    }

    function getActivePreset() {
      return QC_PRESETS[qcState.presetId] || QC_PRESETS.facility;
    }

    function createWelcomeMessage() {
      return {
        id: nextMsgId(),
        role: "ai",
        text: "안녕하세요! 프로젝트 자료를 첨부하고 조건을 말씀해 주시면, 제가 내용을 정리하고 자동 검산 규칙으로 1원 오차 없는 A4 견적서와 계약서를 만들어 드립니다.",
      };
    }

    function applyPresetDefaults(presetId) {
      cancelQcAnimations();
      const preset = QC_PRESETS[presetId] || QC_PRESETS.facility;
      qcState.presetId = preset.id;
      qcState.step = 1;
      qcState.status = "draft";
      qcState.quoteConfirmed = false;
      qcState.contractIssued = false;
      qcState.mismatchActive = false;
      qcState.ratioKey = preset.defaultRatio;
      qcState.clauses = {
        nda: false,
        privacy: false,
      };
      qcState.docPage = 1;
      qcState.mobileTab = "chat";
      qcState.docHasUnread = false;
      qcState.composerMemoOpen = false;
      qcState.messages = [createWelcomeMessage()];
      if (qcPaperSheet) {
        qcPaperSheet.classList.remove("is-updated");
      }
    }

    function scrollChatToBottom() {
      if (!qcChatFeed) return;
      requestAnimationFrame(() => {
        if (window.innerWidth > 680) {
          if (isQcReducedMotion()) {
            qcChatFeed.scrollTop = qcChatFeed.scrollHeight;
          } else {
            qcChatFeed.scrollTo({ top: qcChatFeed.scrollHeight, behavior: "smooth" });
          }
          return;
        }

        if (qcState.mobileTab !== "chat") return;
        const totalItems = qcChatFeed.children.length;
        if (totalItems <= 1) {
          if (qcAppShell && qcAppShell.getBoundingClientRect().top < 110) {
            window.scrollTo({ top: 0, behavior: isQcReducedMotion() ? "auto" : "smooth" });
          }
          return;
        }

        const lastEl = qcChatFeed.lastElementChild;
        if (!lastEl || !qcChatComposer) return;
        const lastRect = lastEl.getBoundingClientRect();
        const composerRect = qcChatComposer.getBoundingClientRect();
        const safeBottom = (composerRect.height > 0 ? composerRect.top : window.innerHeight) - 14;
        const delta = lastRect.bottom - safeBottom;
        if (delta > 4) {
          window.scrollBy({
            top: delta,
            behavior: isQcReducedMotion() ? "auto" : "smooth",
          });
        }
      });
    }

    function triggerSheetUpdatePulse() {
      if (!qcPaperSheet || isQcReducedMotion()) return;
      qcPaperSheet.classList.remove("is-updated");
      void qcPaperSheet.offsetWidth;
      qcPaperSheet.classList.add("is-updated");
      if (sheetPulseTimer) window.clearTimeout(sheetPulseTimer);
      sheetPulseTimer = window.setTimeout(() => {
        qcPaperSheet.classList.remove("is-updated");
        sheetPulseTimer = null;
      }, 340);
    }

    function buildQuotePage1Html(preset, calc) {
      const recipientText = preset.recipient;
      const projectText = preset.projectName;
      const paymentItemsHtml = calc.payments
        .map(
          (p) =>
            `<span class="qc-cond-pay-item"><strong>${escapeHtml(p.name)}(${p.percent}%)</strong> ${formatWon(p.amountWon)}원</span>`
        )
        .join("");

      const rowsHtml = calc.phases
        .map(
          (ph, idx) => `
          <tr>
            <td class="qc-center">${idx + 1}</td>
            <td class="qc-strong">${escapeHtml(ph.name)}</td>
            <td>${escapeHtml(ph.summary)}</td>
            <td class="qc-center">${formatEffort(ph.effort)}</td>
            <td class="qc-num">${formatWon(ph.rateWon)}</td>
            <td class="qc-num qc-strong">${formatWon(ph.amountWon)}</td>
          </tr>`
        )
        .join("");

      return `
        <header class="qc-mast">
          <span>소프트웨어 개발 견적서</span>
          <span>버전 v1.0 · 예시 데이터</span>
        </header>
        <h2 class="qc-doc-title">견적서</h2>

        <div class="qc-parties">
          <dl class="qc-recipient-dl">
            <div><dt>수신</dt><dd><strong>${escapeHtml(recipientText)}</strong><small>귀하</small></dd></div>
            <div><dt>건명</dt><dd>${escapeHtml(projectText)}</dd></div>
            <div><dt>견적일자</dt><dd><span class="faq-nowrap">${QC_SUPPLIER.issuedOn}</span> <small class="faq-nowrap">(유효 ${QC_SUPPLIER.validUntil})</small></dd></div>
          </dl>
          <div class="qc-supplier-box">
            <strong class="qc-supplier-label">공급자</strong>
            <dl class="qc-supplier-dl">
              <div><dt>상호</dt><dd><strong>${escapeHtml(QC_SUPPLIER.name)}</strong></dd></div>
              <div><dt>연락처</dt><dd>${escapeHtml(QC_SUPPLIER.phone)}</dd></div>
            </dl>
          </div>
        </div>

        <div class="qc-amount-bar">
          <div class="qc-amount-label">
            <strong>견적금액</strong>
            <small class="faq-nowrap">공급가액 · 부가세 별도</small>
          </div>
          <div class="qc-amount-val">
            <strong>${escapeHtml(calc.netInWords)}</strong>
            <span>(₩${formatWon(calc.netWon)})</span>
          </div>
        </div>

        <div>
          <p class="qc-mobile-scroll-hint" aria-hidden="true">← 좌우로 밀어 전체 항목 확인 →</p>
          <div class="qc-table-scroll qc-table-scroll--wide">
            <table class="qc-table" aria-label="항목별 견적금액">
              <thead>
                <tr>
                  <th class="qc-center">No.</th>
                  <th>단계</th>
                  <th>주요 작업 내용</th>
                  <th class="qc-center">공수(MM)</th>
                  <th class="qc-num">단가(원)</th>
                  <th class="qc-num">금액(원)</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
              <tfoot>
                <tr>
                  <td colspan="3" class="qc-center">합계 (부가세 별도)</td>
                  <td class="qc-center">${formatEffort(calc.totalEffort)}</td>
                  <td></td>
                  <td class="qc-num">${formatWon(calc.netWon)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div class="qc-tax-notes">
          <span>단계별 세부 내역 및 일정은 2쪽 참조</span>
          <span>부가세(${calc.vatPercent}%) ${formatWon(calc.vatWon)}원 · 부가세 포함 <strong>${formatWon(calc.grossWon)}원</strong></span>
        </div>

        <div class="qc-table-scroll">
          <table class="qc-table qc-cond-table qc-table--compact" aria-label="견적 조건">
            <tbody>
              <tr><th scope="row">수행 기간</th><td>${escapeHtml(preset.duration)}</td></tr>
              <tr>
                <th scope="row">지급 조건</th>
                <td>
                  <div class="qc-cond-pay-list">
                    <span class="qc-cond-vat-tag">부가세 별도</span>
                    ${paymentItemsHtml}
                  </div>
                </td>
              </tr>
              <tr><th scope="row">입금 계좌</th><td>${escapeHtml(QC_SUPPLIER.bankAccount)}</td></tr>
            </tbody>
          </table>
        </div>

        <footer class="qc-doc-foot">
          <span>${escapeHtml(projectText)} 견적서</span>
          <span>1 / 2쪽</span>
        </footer>
      `;
    }

    function buildQuotePage2Html(preset, calc) {
      const projectText = preset.projectName;

      const detailRowsHtml = calc.phases
        .map((ph) => {
          const isDev = ph.key === "dev";
          const phaseHeadRow = `
            <tr class="qc-phase-row ${isDev ? "qc-phase-row--dev" : ""}">
              <td>${escapeHtml(ph.name)} 단계 소계</td>
              <td>${escapeHtml(ph.summary)}</td>
              <td class="qc-center">${formatEffort(ph.effort)}</td>
              <td class="qc-num">${formatWon(ph.amountWon)}</td>
            </tr>`;
          const subRows = ph.tasks
            .map(
              (task) => `
              <tr class="qc-sub-row">
                <td class="qc-sub-task">${escapeHtml(ph.name)} 세부</td>
                <td>${escapeHtml(task.name)}</td>
                <td class="qc-center">${formatEffort(task.effort)}</td>
                <td class="qc-num">${formatWon(task.amountWon)}</td>
              </tr>`
            )
            .join("");
          return phaseHeadRow + subRows;
        })
        .join("");

      const scheduleRowsHtml = preset.schedule
        .map(
          (row) => `
          <tr>
            <td class="qc-center qc-strong">${escapeHtml(row.when)}</td>
            <td class="qc-strong">${escapeHtml(row.item)}</td>
            <td>${escapeHtml(row.output)}</td>
            <td>${escapeHtml(row.check)}</td>
          </tr>`
        )
        .join("");

      return `
        <header class="qc-mast">
          <span>소프트웨어 개발 견적서 · 상세 안내</span>
          <span>버전 v1.0 · 자동 페이지 정리</span>
        </header>
        <h2 class="qc-doc-title qc-doc-title--detail">상세 작업 내역 및 일정</h2>

        <div class="qc-sec-head"><span class="qc-sec-num">1</span><span>개요 및 산정 기준</span></div>
        <div class="qc-table-scroll">
          <table class="qc-table qc-cond-table qc-table--compact" aria-label="개요">
            <tbody>
              <tr><th scope="row">구축 대상</th><td>${escapeHtml(preset.target)}</td></tr>
              <tr><th scope="row">핵심 범위</th><td>${escapeHtml(preset.features)}</td></tr>
              <tr><th scope="row">산정 기준</th><td>${escapeHtml(preset.basisNote)} · 총 ${formatEffort(calc.totalEffort)} MM</td></tr>
            </tbody>
          </table>
        </div>

        <div class="qc-sec-head"><span class="qc-sec-num">2</span><span>단계별 세부 내역</span></div>
        <div>
          <p class="qc-mobile-scroll-hint" aria-hidden="true">← 좌우로 밀어 전체 항목 확인 →</p>
          <div class="qc-table-scroll qc-table-scroll--wide">
            <table class="qc-table" aria-label="견적 상세 내역">
              <thead>
                <tr>
                  <th>구분</th>
                  <th>세부 작업 항목</th>
                  <th class="qc-center">공수(MM)</th>
                  <th class="qc-num">금액(원)</th>
                </tr>
              </thead>
              <tbody>${detailRowsHtml}</tbody>
              <tfoot>
                <tr>
                  <td colspan="2" class="qc-center">합계 (부가세 별도 · 원 단위 검산 일치)</td>
                  <td class="qc-center">${formatEffort(calc.totalEffort)}</td>
                  <td class="qc-num">${formatWon(calc.netWon)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div class="qc-sec-head"><span class="qc-sec-num">3</span><span>진행 일정 및 완료 기준</span></div>
        <div class="qc-table-scroll">
          <table class="qc-table" aria-label="진행 일정표">
            <thead>
              <tr>
                <th class="qc-center">시점</th>
                <th>단계</th>
                <th>공유·납품물</th>
                <th>확인·완료 기준</th>
              </tr>
            </thead>
            <tbody>${scheduleRowsHtml}</tbody>
          </table>
        </div>

        <footer class="qc-doc-foot">
          <span>${escapeHtml(projectText)} 견적서</span>
          <span>2 / 2쪽</span>
        </footer>
      `;
    }

    function buildContractPage1Html(preset, calc, clauseInfo) {
      const recipientText = preset.recipient;
      const projectText = preset.projectName;
      const isMismatch = qcState.mismatchActive;
      const displayedNetWon = isMismatch ? Math.max(0, calc.netWon - 1) : calc.netWon;
      const displayedWords = toKoreanWon(displayedNetWon);
      const displayedGrossWon = displayedNetWon + calc.vatWon;

      const paymentRowsHtml = calc.payments
        .map((p, idx) => {
          const isLastAndMismatch = isMismatch && idx === calc.payments.length - 1;
          const shownAmt = isLastAndMismatch ? Math.max(0, p.amountWon - 1) : p.amountWon;
          return `
            <tr class="${isLastAndMismatch ? "qc-row-mismatch" : ""}">
              <td class="qc-strong qc-pay-col-type">
                <span>${escapeHtml(p.name)}</span>
                <span class="qc-pay-timing-mobile">${escapeHtml(p.timing)}</span>
              </td>
              <td class="qc-pay-col-timing">${escapeHtml(p.timing)}</td>
              <td class="qc-center qc-pay-col-pct">${p.percent}%</td>
              <td class="qc-num qc-strong qc-pay-col-amt">${formatWon(shownAmt)}원</td>
            </tr>`;
        })
        .join("");

      return `
        <header class="qc-mast">
          <span>소프트웨어 개발 용역 계약서</span>
          <span>참조 견적 v1.0 · 총 ${clauseInfo.totalCount}개 조항</span>
        </header>
        <h2 class="qc-doc-title qc-doc-title--contract">소프트웨어 개발 용역 계약서</h2>

        <div class="qc-contract-parties">
          <div>발주자</div>
          <div>${escapeHtml(recipientText)}</div>
          <div>수행자</div>
          <div>${escapeHtml(QC_SUPPLIER.name)}</div>
        </div>

        <div class="qc-contract-summary">
          <div class="qc-summary-row">
            <div>용역 건명</div>
            <div><strong>${escapeHtml(projectText)}</strong></div>
          </div>
          <div class="qc-summary-row">
            <div>계약 기간</div>
            <div>${escapeHtml(preset.duration)}</div>
          </div>
          <div class="qc-summary-row qc-summary-row--amount ${isMismatch ? "qc-row-mismatch" : ""}">
            <div>계약 금액</div>
            <div>
              <strong>${escapeHtml(displayedWords)} (₩${formatWon(displayedNetWon)})</strong>
              ${
                isMismatch
                  ? `<span class="qc-mismatch-badge">-1원 오차 감지 · 발행 차단</span>`
                  : `<span class="qc-match-badge">확정 견적 v1.0 일치</span>`
              }
              <div style="margin-top: 2px; font-size: 0.73rem; color: ${isMismatch ? "#991b1b" : "var(--qc-doc-muted)"};">
                ${
                  isMismatch
                    ? `확정 견적서(v1.0) 공급가액 ${formatWon(calc.netWon)}원 대비 AI 계약 초안에 -1원 오차가 감지되어 발행이 잠겼습니다.`
                    : `공급가액 기준(부가세 별도) · 부가세(${calc.vatPercent}%) 포함 시 ${formatWon(displayedGrossWon)}원`
                }
              </div>
            </div>
          </div>
          <div class="qc-summary-row">
            <div>참조 견적서</div>
            <div>견적서 v1.0 (${QC_SUPPLIER.issuedOn} 확정본 · 덮어쓰기 보호됨)</div>
          </div>
        </div>

        <div class="qc-sec-head"><span class="qc-sec-num">1</span><span>대금 분할 지급 조건 (합계 ${calc.ratioPercentSum}%)</span></div>
        <div class="qc-table-scroll qc-table-scroll--payment">
          <table class="qc-table qc-table--payment" aria-label="계약 대금 지급표">
            <thead>
              <tr>
                <th class="qc-pay-col-type">구분</th>
                <th class="qc-pay-col-timing">지급 시점</th>
                <th class="qc-center qc-pay-col-pct">비율</th>
                <th class="qc-num qc-pay-col-amt">지급 금액<span class="qc-hide-mobile">(부가세 별도)</span></th>
              </tr>
            </thead>
            <tbody>${paymentRowsHtml}</tbody>
            <tfoot>
              <tr class="${isMismatch ? "qc-row-mismatch" : ""}">
                <td class="qc-pay-col-type">
                  <span>합계</span>
                  <span class="qc-pay-timing-mobile">${isMismatch ? "견적 대조 불일치 (-1원)" : "확정 견적 v1.0 일치"}</span>
                </td>
                <td class="qc-pay-col-timing">${isMismatch ? "견적 대조 불일치 (-1원)" : "확정 견적 v1.0과 1원 오차 없음"}</td>
                <td class="qc-center qc-pay-col-pct">${calc.ratioPercentSum}%</td>
                <td class="qc-num qc-pay-col-amt">${formatWon(displayedNetWon)}원</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div class="qc-clause-item">
          <h3><span>제1조 ~ 제9조 (목적 · 범위 · 검수 · 지체상금 등 표준 조항)</span><span class="qc-clause-tag">표준 본문 포함</span></h3>
          <p>발주자와 수행자는 참조 견적서(v1.0)에 명시된 범위와 일정에 따라 용역을 수행하며, 하자보수·특약 선택 조항 및 서명란은 2쪽에 이어진다.</p>
        </div>

        <footer class="qc-doc-foot">
          <span>${escapeHtml(projectText)} 계약서</span>
          <span>1 / 2쪽</span>
        </footer>
      `;
    }

    function buildContractPage2Html(preset, clauseInfo) {
      const recipientText = preset.recipient;
      const projectText = preset.projectName;
      const isIssued = qcState.status === "contract_issued";

      const clausesHtml = clauseInfo.clauses
        .map(
          (cl) => `
          <article class="qc-clause-item ${cl.isAdded ? "is-added" : ""} ${cl.isShifted ? "is-shifted" : ""}">
            <h3>
              <span>제${cl.num}조 (${escapeHtml(cl.title)})</span>
              ${cl.tag ? `<span class="qc-clause-tag">${escapeHtml(cl.tag)}</span>` : ""}
            </h3>
            <p>${cl.bodyHtml}</p>
          </article>`
        )
        .join("");

      return `
        <header class="qc-mast">
          <span>소프트웨어 개발 용역 계약서 · 주요 조항 및 서명</span>
          <span>제1조~제${clauseInfo.totalCount}조 번호·참조 자동 정렬됨</span>
        </header>

        <div class="qc-clause-doc-list">
          ${clausesHtml}
        </div>

        <p class="qc-sign-date">${QC_SUPPLIER.contractDate}</p>

        <div class="qc-sign-grid" aria-label="계약 당사자 서명란">
          <div class="qc-sign-col">
            <div class="qc-sign-head">발주자</div>
            <div class="qc-sign-body">
              <span><strong>${escapeHtml(recipientText)}</strong></span>
              <span class="qc-sign-stamp ${isIssued ? "qc-sign-stamp--issued" : ""}">${isIssued ? "서명 준비 완료" : "(서명 / 인)"}</span>
            </div>
          </div>
          <div class="qc-sign-col">
            <div class="qc-sign-head">수행자</div>
            <div class="qc-sign-body">
              <span><strong>${escapeHtml(QC_SUPPLIER.name)}</strong><br /><small style="color: var(--qc-doc-muted);">연락처 ${escapeHtml(QC_SUPPLIER.phone)}</small></span>
              <span class="qc-sign-stamp ${isIssued ? "qc-sign-stamp--issued" : ""}">${isIssued ? "발행 인감 확인" : "(서명 / 인)"}</span>
            </div>
          </div>
        </div>

        <footer class="qc-doc-foot">
          <span>${escapeHtml(projectText)} 계약서</span>
          <span>2 / 2쪽</span>
        </footer>
      `;
    }

    function renderPresetBar() {
      if (!qcPresetChips || !qcMobilePresetSelect) return;
      qcPresetChips.innerHTML = "";
      qcMobilePresetSelect.innerHTML = "";

      QC_PRESET_ORDER.forEach((id) => {
        const preset = QC_PRESETS[id];
        const isActive = id === qcState.presetId;
        const dotClass =
          isActive && qcState.contractIssued
            ? "q-dot--sent"
            : isActive && qcState.quoteConfirmed
              ? "q-dot--stored"
              : "q-dot--pending";
        const stateLabel =
          isActive && qcState.contractIssued
            ? "발행 완료"
            : isActive && qcState.quoteConfirmed
              ? "견적 확정"
              : preset.chipAmount;
        const stateClass =
          isActive && qcState.contractIssued
            ? "q-state--sent"
            : isActive && qcState.quoteConfirmed
              ? "q-state--stored"
              : "";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "queue-chip";
        btn.dataset.qcPreset = id;
        btn.setAttribute("aria-pressed", String(isActive));
        btn.innerHTML = `
          <span class="q-dot ${dotClass}" aria-hidden="true"></span>
          <span>${escapeHtml(preset.chipName)}</span>
          <span class="q-state ${stateClass}">${escapeHtml(stateLabel)}</span>
        `;
        btn.addEventListener("click", () => {
          applyPresetDefaults(id);
          renderQcAll({ scrollFeed: true });
        });
        qcPresetChips.appendChild(btn);

        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = `${preset.chipName} · ${preset.chipAmount}`;
        opt.selected = isActive;
        qcMobilePresetSelect.appendChild(opt);
      });
    }

    function renderStepper() {
      qcStepTabs.forEach((tab) => {
        const s = Number(tab.dataset.qcStep);
        const isCurrent = s === qcState.step;
        const isDone =
          (s === 1 && qcState.quoteConfirmed) ||
          (s === 2 && (qcState.step === 3 || qcState.contractIssued)) ||
          (s === 3 && qcState.contractIssued);

        tab.setAttribute("aria-current", isCurrent ? "step" : "false");
        tab.classList.toggle("is-done", !isCurrent && isDone);
        tab.disabled = qcState.busy || (s > 1 && !qcState.quoteConfirmed);

        const numEl = tab.querySelector(".step-num");
        if (numEl) {
          numEl.textContent = !isCurrent && isDone ? "✓" : String(s);
        }
      });
    }

    function renderChatHeader() {
      if (!qcChatStatusDot || !qcChatStatusLabel) return;
      if (qcState.busy) {
        qcChatStatusDot.className = "qc-status-dot qc-status-dot--busy";
        qcChatStatusLabel.textContent = "검산 중...";
      } else if (qcState.status === "contract_mismatch") {
        qcChatStatusDot.className = "qc-status-dot qc-status-dot--danger";
        qcChatStatusLabel.textContent = "1원 오차 차단";
      } else if (
        qcState.status === "quote_confirmed" ||
        qcState.status === "contract_issued" ||
        qcState.quoteConfirmed
      ) {
        qcChatStatusDot.className = "qc-status-dot qc-status-dot--ok";
        qcChatStatusLabel.textContent =
          qcState.step === 1 && !qcState.quoteConfirmed ? "대화 준비됨" : "검산 완료";
      } else {
        qcChatStatusDot.className = "qc-status-dot qc-status-dot--ok";
        qcChatStatusLabel.textContent = "대화 준비됨";
      }
    }

    function buildArtifactCardHtml(artifact) {
      if (!artifact) return "";
      const tone =
        artifact.tone === "ok" || artifact.tone === "danger" ? artifact.tone : "blue";
      const iconSvg =
        tone === "ok"
          ? QC_ARTIFACT_ICON_OK_SVG
          : tone === "danger"
            ? QC_ARTIFACT_ICON_DANGER_SVG
            : QC_ARTIFACT_ICON_BLUE_SVG;
      const page = artifact.page === 2 ? 2 : 1;
      const docKind = artifact.docKind === "contract" ? "contract" : "quote";

      return `
        <button
          type="button"
          class="qc-artifact-card qc-artifact-card--${tone}"
          data-qc-open-doc="${page}"
          data-qc-doc-kind="${docKind}"
        >
          <span class="qc-artifact-icon" aria-hidden="true">${iconSvg}</span>
          <span class="qc-artifact-body">
            <strong class="qc-artifact-title">${escapeHtml(artifact.title || "")}</strong>
            <span class="qc-artifact-meta">${escapeHtml(artifact.meta || "")}</span>
          </span>
          <span class="qc-artifact-cta">${escapeHtml(artifact.ctaLabel || "결과물 보기 →")}</span>
        </button>`;
    }

    function renderChatFeed() {
      if (!qcChatFeed) return;

      const itemsHtml = qcState.messages
        .map((msg) => {
          if (msg.role === "user") {
            const attachHtml = msg.attachFile
              ? `
                <button type="button" class="qc-attach-chip" data-toggle-memo="${escapeHtml(msg.id)}" aria-expanded="${String(Boolean(msg.memoExpanded))}">
                  <span>📎 ${escapeHtml(msg.attachFile)}</span>
                  <span>${msg.memoExpanded ? "접기" : "보기"}</span>
                </button>
                <div class="qc-attach-preview" ${msg.memoExpanded ? "" : "hidden"}>
                  ${(msg.attachLines || []).map((ln) => `<div>${escapeHtml(ln)}</div>`).join("")}
                </div>`
              : "";
            return `
              <div class="qc-msg qc-msg--user" data-msg-id="${escapeHtml(msg.id)}">
                <div class="qc-bubble qc-bubble--user">
                  ${attachHtml}
                  <p>${escapeHtml(msg.text)}</p>
                </div>
              </div>`;
          }

          if (msg.role === "alert") {
            const artifactHtml = msg.artifact ? buildArtifactCardHtml(msg.artifact) : "";
            return `
              <div class="qc-msg qc-msg--alert" data-msg-id="${escapeHtml(msg.id)}">
                <span class="qc-ai-badge qc-ai-badge--alert" aria-hidden="true">!</span>
                <div class="qc-bubble qc-bubble--alert">
                  <strong class="qc-alert-title">자동 검산이 계약서 발행을 차단했습니다</strong>
                  <div class="qc-alert-diff">
                    <div class="qc-alert-diff-row">
                      <span>확정 견적 (v1.0)</span>
                      <strong>${formatWon(msg.quoteWon)}원</strong>
                    </div>
                    <div class="qc-alert-diff-row qc-alert-diff-row--err">
                      <span>AI 계약 초안</span>
                      <strong>${formatWon(msg.draftWon)}원 (-1원 오차)</strong>
                    </div>
                  </div>
                  <p class="qc-alert-desc">AI가 실수로 1원 다르게 적어도, 금액을 맞추기 전까지 자동 검산 규칙이 발행을 자동으로 잠급니다.</p>
                  ${artifactHtml}
                </div>
              </div>`;
          }

          // role === "ai"
          const verifyHtml = msg.verifyLabel
            ? `<span class="qc-verify-pill qc-verify-pill--${msg.verifyTone === "blue" ? "blue" : "ok"}">${escapeHtml(msg.verifyLabel)}</span>`
            : "";
          const printHtml = msg.showPrintBtn
            ? `<button type="button" class="btn btn-soft-blue btn-sm qc-inline-print-btn" data-qc-action="print">A4 인쇄 · PDF 저장</button>`
            : "";
          const artifactHtml = msg.artifact ? buildArtifactCardHtml(msg.artifact) : "";

          return `
            <div class="qc-msg qc-msg--ai" data-msg-id="${escapeHtml(msg.id)}">
              <span class="qc-ai-badge">${SPARK_SVG_MINI}</span>
              <div class="qc-bubble qc-bubble--ai">
                <p>${escapeHtml(msg.text)}</p>
                ${verifyHtml}
                ${printHtml}
                ${artifactHtml}
              </div>
            </div>`;
        })
        .join("");

      const typingHtml = qcState.busy
        ? `
          <div class="qc-msg qc-msg--typing">
            <span class="qc-ai-badge">${SPARK_SVG_MINI}</span>
            <div class="qc-bubble qc-bubble--ai">
              <span class="qc-typing-row">
                <span class="qc-typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>
                <span>${escapeHtml(qcState.typingText || "자동 검산 규칙으로 확인 중...")}</span>
              </span>
            </div>
          </div>`
        : "";

      qcChatFeed.innerHTML = itemsHtml + typingHtml;
    }

    function renderChatComposer(preset, calc, clauseInfo, { animateDraft = false } = {}) {
      if (!qcSuggestChips || !qcComposerShell || !btnQcSendPrimary || !qcComposerLocked || !qcComposerIssued) {
        return;
      }

      // Mobile & desktop keep natural chat-above / A4-below order in all steps (no app-shell--step2 swap!)
      if (qcAppShell) {
        qcAppShell.classList.remove("app-shell--step2");
      }

      const isS0 = !qcState.busy && qcState.step === 1 && !qcState.quoteConfirmed;

      // Composer pre-send memo preview (S0 only)
      const showComposerMemo = isS0 && qcState.composerMemoOpen;
      if (qcComposerMemo) {
        qcComposerMemo.hidden = !showComposerMemo;
        if (showComposerMemo) {
          qcComposerMemo.innerHTML = `
            <strong>📎 ${escapeHtml(preset.sourceFile)} (가상 첨부 메모)</strong>
            ${preset.sourceLines.map((ln) => `<p>${escapeHtml(ln)}</p>`).join("")}
          `;
        }
      }

      // Top row: Contextual quick suggestion chips (.qc-suggest-chips)
      // S0, busy (S1/S2b), and S4 keep suggestion chips empty/hidden per v4 SSOT
      if (qcState.busy || isS0 || qcState.status === "contract_mismatch") {
        qcSuggestChips.innerHTML = "";
        qcSuggestChips.hidden = true;
      } else if (qcState.step === 1 && qcState.quoteConfirmed) {
        qcSuggestChips.hidden = false;
        qcSuggestChips.innerHTML = `
          <button type="button" class="qc-suggest-chip" data-qc-action="print">견적서 인쇄</button>`;
      } else if (qcState.step === 2) {
        qcSuggestChips.hidden = false;
        const ratioChipsHtml = ["30-40-30", "50-50", "33-34-33"]
          .map((rk) => {
            const def = QC_RATIOS[rk];
            const active = qcState.ratioKey === rk;
            return `<button type="button" class="qc-suggest-chip" data-qc-ratio="${rk}" aria-pressed="${String(active)}">${escapeHtml(def.orderLabel)}</button>`;
          })
          .join("");
        qcSuggestChips.innerHTML =
          ratioChipsHtml +
          `<button type="button" class="qc-suggest-chip" data-qc-action="print">견적서 인쇄</button>`;
      } else {
        // S3 (contract_ready) or S5 (contract_issued — Non-Dead-End, NEVER disabled!)
        qcSuggestChips.hidden = false;
        const isSettled = qcState.status === "contract_issued";
        const settledCls = isSettled ? " is-settled" : "";
        const ndaLabel = qcState.clauses.nda
          ? `✓ 비밀유지 제${clauseInfo.ndaNum}조`
          : "비밀유지 조항 추가";
        const privLabel = qcState.clauses.privacy
          ? `✓ 개인정보 제${clauseInfo.privacyNum}조`
          : "개인정보 조항 추가";
        const printChipHtml = isSettled
          ? `<button type="button" class="qc-suggest-chip" data-qc-action="print">계약서 인쇄</button>`
          : "";

        qcSuggestChips.innerHTML = `
          <button type="button" class="qc-suggest-chip qc-chip--guard${settledCls}" data-qc-action="trigger-mismatch">1원 다르게 적으면?</button>
          <button type="button" class="qc-suggest-chip${settledCls}" data-qc-clause="nda" aria-pressed="${String(qcState.clauses.nda)}">${escapeHtml(ndaLabel)}</button>
          <button type="button" class="qc-suggest-chip${settledCls}" data-qc-clause="privacy" aria-pressed="${String(qcState.clauses.privacy)}">${escapeHtml(privLabel)}</button>
          ${printChipHtml}`;
      }

      syncSuggestChipsFade();
      requestAnimationFrame(syncSuggestChipsFade);

      // [Mode B] S4 1-Won Mismatch Locked Composer Bar (Single Primary Restore CTA)
      if (!qcState.busy && qcState.step === 3 && qcState.status === "contract_mismatch") {
        clearQcDraftTimers();
        clearQcNudgeState();
        qcComposerShell.hidden = true;
        qcComposerIssued.hidden = true;
        qcComposerLocked.hidden = false;
        if (btnQcLockedIssue) btnQcLockedIssue.disabled = true;
        return;
      }

      // [Mode C] S5 Issued Composer Bar (Non-Dead-End 2-Action Bar)
      if (!qcState.busy && qcState.step === 3 && qcState.status === "contract_issued") {
        clearQcDraftTimers();
        clearQcNudgeState();
        qcComposerShell.hidden = true;
        qcComposerLocked.hidden = true;
        qcComposerIssued.hidden = false;
        return;
      }

      // [Mode A] Default Real Chat Input Shell (S0, S1/S2b busy, S1 confirmed, S2, S3)
      qcComposerLocked.hidden = true;
      qcComposerIssued.hidden = true;
      qcComposerShell.hidden = false;
      if (btnQcLockedIssue) btnQcLockedIssue.disabled = true;

      if (qcState.busy) {
        clearQcDraftTimers();
        clearQcNudgeState();
        if (qcComposerAttachRow) qcComposerAttachRow.hidden = true;
        qcComposerShell.classList.remove("has-attach");
        if (qcComposerText) qcComposerText.textContent = "";
        if (qcComposerCaret) {
          qcComposerCaret.hidden = true;
          qcComposerCaret.classList.remove("qc-caret--solid");
        }
        if (qcComposerPlaceholder) qcComposerPlaceholder.hidden = false;
        btnQcSendPrimary.disabled = true;
        btnQcSendPrimary.classList.remove("qc-send-btn--ready", "is-nudged");
        btnQcSendPrimary.setAttribute("aria-label", "AI 검산 진행 중");
        btnQcSendPrimary.setAttribute("title", "AI 검산 진행 중");
        setSendBtnVisualMode("busy");
        return;
      }

      // Active Mode A (S0, S1 confirmed, S2, S3)
      if (qcComposerAttachRow) {
        qcComposerAttachRow.hidden = !isS0;
      }
      qcComposerShell.classList.toggle("has-attach", isS0);
      if (isS0) {
        if (qcComposerAttachName) qcComposerAttachName.textContent = preset.sourceFile;
        if (qcComposerAttachToggle) {
          qcComposerAttachToggle.textContent = qcState.composerMemoOpen ? "닫기" : "미리보기";
        }
        if (btnQcAttachMemo) {
          btnQcAttachMemo.setAttribute("aria-expanded", String(qcState.composerMemoOpen));
        }
      }

      let draftText = "";
      let sendLabel = "메시지 전송";
      if (isS0) {
        draftText = `이 자료로 ${calc.ratioDef.shortCode} 조건 견적서 만들어줘`;
        sendLabel = "견적서 작성 지시 전송";
      } else if (qcState.step === 1 && qcState.quoteConfirmed) {
        draftText = "확정 견적서(v1.0) 조건 확인으로 이동해줘";
        sendLabel = "견적 조건 확인으로 이동";
      } else if (qcState.step === 2) {
        draftText = "확정 견적서(v1.0) 기준으로 계약서 만들어줘";
        sendLabel = "계약서 작성 지시 전송";
      } else {
        draftText = "검산 완료된 계약서 최종 발행해줘";
        sendLabel = "계약서 최종 발행 지시 전송";
      }

      btnQcSendPrimary.disabled = false;
      btnQcSendPrimary.setAttribute("aria-label", sendLabel);
      btnQcSendPrimary.setAttribute("title", sendLabel);
      setSendBtnVisualMode("ready");

      if (qcComposerPlaceholder) qcComposerPlaceholder.hidden = true;
      if (qcComposerCaret) qcComposerCaret.hidden = false;

      if (animateDraft && !isS0) {
        startDraftTyping(draftText);
      } else if (qcDraftTypingActive && qcDraftTargetText === draftText) {
        // Let ongoing typing finish undisturbed
      } else {
        clearQcDraftTimers();
        qcDraftTargetText = draftText;
        if (qcComposerText) qcComposerText.textContent = draftText;
        if (qcComposerCaret) qcComposerCaret.classList.remove("qc-caret--solid");
        btnQcSendPrimary.classList.add("qc-send-btn--ready");
      }
    }

    function renderStageAndPrint(preset, calc, clauseInfo) {
      const inContract = !qcState.busy && qcState.step === 3;

      btnQcPage1.textContent = inContract ? "1p 계약 요약·지급표" : "1p 요약 표지";
      btnQcPage2.textContent = inContract ? "2p 주요 조항·서명란" : "2p 세부 내역·일정";
      btnQcPage1.setAttribute("aria-pressed", String(qcState.docPage === 1));
      btnQcPage2.setAttribute("aria-pressed", String(qcState.docPage === 2));

      if (qcState.busy) {
        qcStageHint.hidden = true;
        qcStagePill.hidden = false;
        qcStagePill.className = "step2-saved-pill qc-stage-pill qc-stage-pill--blue";
        qcStagePill.textContent =
          qcState.busyMode === "s1" ? "원 단위 자동 검산 중..." : "견적 v1.0 대조 중...";
      } else if (qcState.step === 1) {
        qcStageHint.hidden = false;
        qcStageHint.textContent = qcState.quoteConfirmed
          ? "견적 v1.0 확정본 미리보기"
          : "AI 대화 대기 · 초안 미리보기";
        qcStagePill.hidden = true;
      } else if (qcState.step === 2) {
        qcStageHint.hidden = true;
        qcStagePill.hidden = false;
        qcStagePill.className = "step2-saved-pill qc-stage-pill qc-stage-pill--ok";
        qcStagePill.textContent = "견적서 v1.0 확정됨";
      } else if (qcState.status === "contract_mismatch") {
        qcStageHint.hidden = true;
        qcStagePill.hidden = false;
        qcStagePill.className = "step2-saved-pill qc-stage-pill qc-stage-pill--danger";
        qcStagePill.textContent = "1원 불일치 · 발행 잠김";
      } else if (qcState.status === "contract_issued") {
        qcStageHint.hidden = true;
        qcStagePill.hidden = false;
        qcStagePill.className = "step2-saved-pill qc-stage-pill qc-stage-pill--ok";
        qcStagePill.textContent = "계약서 v1.0 발행 완료";
      } else {
        qcStageHint.hidden = true;
        qcStagePill.hidden = false;
        qcStagePill.className = "step2-saved-pill qc-stage-pill qc-stage-pill--blue";
        qcStagePill.textContent = "견적 v1.0 대조 일치";
      }

      if (!inContract) {
        qcPaperSheet.innerHTML =
          qcState.docPage === 1
            ? buildQuotePage1Html(preset, calc)
            : buildQuotePage2Html(preset, calc);
      } else {
        qcPaperSheet.innerHTML =
          qcState.docPage === 1
            ? buildContractPage1Html(preset, calc, clauseInfo)
            : buildContractPage2Html(preset, clauseInfo);
      }

      if (qcPostSendConsult) {
        const showConsult = !qcState.busy && qcState.step === 3 && qcState.status === "contract_issued";
        qcPostSendConsult.hidden = !showConsult;
      }

      // Render 2-page print container for @media print
      if (printFullQuoteContract) {
        const p1 = inContract
          ? buildContractPage1Html(preset, calc, clauseInfo)
          : buildQuotePage1Html(preset, calc);
        const p2 = inContract
          ? buildContractPage2Html(preset, clauseInfo)
          : buildQuotePage2Html(preset, calc);
        printFullQuoteContract.innerHTML = `
          <div class="qc-print-page"><div class="paper-sheet qc-paper-sheet">${p1}</div></div>
          <div class="qc-print-page"><div class="paper-sheet qc-paper-sheet">${p2}</div></div>
        `;
      }
    }

    function syncSuggestChipsFade() {
      if (!qcSuggestChipsWrap || !qcSuggestChips) return;
      const isHidden = qcSuggestChips.hidden || qcSuggestChips.children.length === 0;
      qcSuggestChipsWrap.hidden = isHidden;
      if (isHidden || window.innerWidth > 680) {
        qcSuggestChipsWrap.classList.remove("has-right-fade");
        return;
      }
      const hasMoreRight =
        qcSuggestChips.scrollWidth - qcSuggestChips.clientWidth - qcSuggestChips.scrollLeft > 4;
      qcSuggestChipsWrap.classList.toggle("has-right-fade", hasMoreRight);
    }

    function renderMobileModeBar() {
      const tab = qcState.mobileTab === "doc" ? "doc" : "chat";
      if (qcAppShell) {
        qcAppShell.setAttribute("data-mobile-tab", tab);
      }
      if (btnQcMobileTabChat) {
        btnQcMobileTabChat.setAttribute("aria-selected", String(tab === "chat"));
      }
      if (btnQcMobileTabDoc) {
        btnQcMobileTabDoc.setAttribute("aria-selected", String(tab === "doc"));
      }

      let badgeText = "초안";
      let badgeTone = "neutral";
      let showDot = false;
      let dangerDot = false;

      if (qcState.busy) {
        badgeText = "검산 중";
        badgeTone = "blue";
      } else if (!qcState.quoteConfirmed) {
        badgeText = "초안";
        badgeTone = "neutral";
      } else if (qcState.step <= 2) {
        badgeText = "견적 v1.0";
        badgeTone = "ok";
        showDot = qcState.docHasUnread;
      } else if (qcState.status === "contract_mismatch") {
        badgeText = "차단됨";
        badgeTone = "danger";
        showDot = qcState.docHasUnread;
        dangerDot = true;
      } else if (qcState.status === "contract_issued") {
        badgeText = "발행 완료";
        badgeTone = "ok";
        showDot = qcState.docHasUnread;
      } else {
        badgeText = "계약 v1.0";
        badgeTone = "blue";
        showDot = qcState.docHasUnread;
      }

      if (qcMobileDocBadge) {
        qcMobileDocBadge.textContent = badgeText;
        qcMobileDocBadge.className = `qc-mode-badge qc-mode-badge--${badgeTone}`;
      }

      if (qcMobileDocDot) {
        qcMobileDocDot.hidden = !showDot;
        qcMobileDocDot.classList.toggle("qc-mode-dot--danger", Boolean(showDot && dangerDot));
      }
    }

    function renderMobileDocBar() {
      if (!qcMobileDocBar) return;

      qcMobileDocBar.classList.remove("is-split-main-left", "is-split-main-right");

      if (qcState.busy) {
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-soft qc-doc-bar-btn" data-qc-docbar-action="go-chat">← AI 대화로 돌아가기 (검산 중...)</button>`;
        return;
      }

      if (qcState.step === 1 && !qcState.quoteConfirmed) {
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-blue qc-doc-bar-btn" data-qc-docbar-action="go-chat">← AI 대화에서 견적서 요청하기</button>`;
        return;
      }

      if (qcState.step === 1 && qcState.quoteConfirmed) {
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-blue qc-doc-bar-btn" data-qc-docbar-action="go-chat">← 대화에서 견적 조건 확인하기</button>`;
        return;
      }

      if (qcState.step === 2) {
        qcMobileDocBar.classList.add("is-split-main-left");
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-blue qc-doc-bar-btn" data-qc-docbar-action="go-chat">← 대화에서 계약서 요청하기</button>
          <button type="button" class="btn btn-soft qc-doc-bar-btn" data-qc-docbar-action="print">인쇄 · PDF</button>`;
        return;
      }

      if (qcState.status === "contract_mismatch") {
        qcMobileDocBar.classList.add("is-split-main-right");
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-soft qc-doc-bar-btn" data-qc-docbar-action="go-chat">← 대화 보기</button>
          <button type="button" class="btn btn-blue qc-doc-bar-btn" id="btnQcDocBarRestore" data-qc-docbar-action="restore-match">견적서 기준으로 맞추기</button>`;
        return;
      }

      if (qcState.status === "contract_issued") {
        qcMobileDocBar.classList.add("is-split-main-right");
        qcMobileDocBar.innerHTML = `
          <button type="button" class="btn btn-soft qc-doc-bar-btn" data-qc-docbar-action="go-chat">← 대화 보기</button>
          <button type="button" class="btn btn-blue qc-doc-bar-btn" data-qc-docbar-action="print">A4 인쇄 · PDF 저장</button>`;
        return;
      }

      qcMobileDocBar.innerHTML = `
        <button type="button" class="btn btn-blue qc-doc-bar-btn" data-qc-docbar-action="go-chat">← 대화에서 조항·발행 계속하기</button>`;
    }

    function setMobileTab(nextTab, { docPage = null, docKind = null, scrollTop = true } = {}) {
      if (nextTab !== "chat" && nextTab !== "doc") return;

      if (!qcState.busy) {
        if (docKind === "quote" && qcState.quoteConfirmed) {
          qcState.step = 2;
          qcState.status = "quote_confirmed";
        } else if (docKind === "contract" && qcState.quoteConfirmed) {
          qcState.step = 3;
          qcState.status = qcState.mismatchActive
            ? "contract_mismatch"
            : qcState.contractIssued
              ? "contract_issued"
              : "contract_ready";
        }

        if (docPage === 1 || docPage === 2) {
          qcState.docPage = docPage;
        }
      }

      qcState.mobileTab = nextTab;
      if (nextTab === "doc") {
        qcState.docHasUnread = false;
      }

      renderQcAll({
        pulseSheet: nextTab === "doc",
        scrollFeed: nextTab === "chat",
      });

      if (window.innerWidth <= 680 && nextTab === "doc" && scrollTop && qcAppShell) {
        requestAnimationFrame(() => {
          const barHeight = qcMobileModeBar ? qcMobileModeBar.getBoundingClientRect().height : 54;
          const stickyBottom = 56 + barHeight;
          const shellRect = qcAppShell.getBoundingClientRect();
          if (shellRect.top < stickyBottom - 8 || shellRect.top > window.innerHeight * 0.55) {
            const targetY = Math.max(0, window.scrollY + shellRect.top - stickyBottom - 8);
            window.scrollTo({
              top: targetY,
              behavior: isQcReducedMotion() ? "auto" : "smooth",
            });
          }
        });
      }
    }

    function renderQcAll({ scrollFeed = false, pulseSheet = false, animateDraft = false } = {}) {
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      const clauseInfo = computeContractClauses({
        ndaOn: qcState.clauses.nda,
        privacyOn: qcState.clauses.privacy,
      });

      renderPresetBar();
      renderStepper();
      renderMobileModeBar();
      renderChatHeader();
      renderChatFeed();
      renderChatComposer(preset, calc, clauseInfo, { animateDraft });
      renderStageAndPrint(preset, calc, clauseInfo);
      renderMobileDocBar();

      if (scrollFeed) {
        scrollChatToBottom();
      }
      if (pulseSheet) {
        triggerSheetUpdatePulse();
      }
    }

    function finalizeStep1ToStep2() {
      cancelQcAnimations();
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      qcState.quoteConfirmed = true;
      qcState.step = 2;
      qcState.status = "quote_confirmed";
      qcState.docPage = 1;
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: `첨부하신 ${preset.sourceDesc}를 정리해 A4 2쪽 견적서(v1.0)를 완성했습니다. 공급가액은 ${formatWon(calc.netWon)}원(${calc.netInWords}), 부가세 포함 ${formatWon(calc.grossWon)}원입니다.`,
        verifyLabel: "✓ 자동 검산 통과 · 1원 오차 없음",
        verifyTone: "ok",
        artifact: {
          tone: "ok",
          title: "견적서 v1.0 생성됨",
          meta: `${formatWon(calc.netWon)}원 (부가세 포함 ${formatWon(calc.grossWon)}원)`,
          ctaLabel: "결과물 보기 →",
          docKind: "quote",
          page: 1,
        },
      });
      renderQcAll({ scrollFeed: true, pulseSheet: true, animateDraft: true });
    }

    function handleConfirmQuote() {
      if (qcState.busy) return;
      if (qcTourIndex !== -1) closeQcTour(true, false);

      if (qcState.quoteConfirmed) {
        qcState.step = 2;
        qcState.status = "quote_confirmed";
        qcState.docPage = 1;
        renderQcAll({ pulseSheet: true, animateDraft: true });
        return;
      }

      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      qcState.composerMemoOpen = false;
      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: `이 자료로 ${calc.ratioDef.shortCode} 조건 견적서 만들어줘`,
        attachFile: preset.sourceFile,
        attachLines: preset.sourceLines,
        memoExpanded: false,
      });

      if (isQcReducedMotion()) {
        finalizeStep1ToStep2();
        return;
      }

      cancelQcAnimations();
      qcState.busy = true;
      qcState.busyMode = "s1";
      qcState.typingText = "첨부 자료 읽고 자동 검산 규칙으로 확인 중...";
      renderQcAll({ scrollFeed: true });

      scheduleQcTimer(() => {
        qcState.typingText = "원 단위 반올림·한글 금액·A4 2쪽 확인 중...";
        renderChatFeed();
        scrollChatToBottom();
      }, 400);

      scheduleQcTimer(() => {
        finalizeStep1ToStep2();
      }, 800);
    }

    function handleRatioChipClick(nextRatioKey) {
      if (qcState.busy || !QC_RATIOS[nextRatioKey]) return;
      qcState.ratioKey = nextRatioKey;
      qcState.contractIssued = false;
      qcState.mismatchActive = false;
      qcState.docPage = 1;

      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      const breakdown = calc.payments
        .map((p) => `${p.name} ${formatWon(p.amountWon)}원`)
        .join(", ");

      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: `지급 조건을 ${calc.ratioDef.shortPct}로 바꿔줘`,
      });
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: `${breakdown}으로 다시 검산해 오른쪽 견적서에 반영했습니다.`,
        verifyLabel: "✓ 분할 지급 합계 100% · 1원 오차 없음",
        verifyTone: "ok",
        artifact: {
          tone: "blue",
          title: `견적서 v1.0 · ${calc.ratioDef.shortPct} 반영`,
          meta: "분할 지급 합계 100% · 1원 오차 없음",
          ctaLabel: "결과물 보기 →",
          docKind: "quote",
          page: 1,
        },
      });

      renderQcAll({ scrollFeed: true, pulseSheet: true });
    }

    function finalizeStep2ToStep3() {
      cancelQcAnimations();
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      const clauseInfo = computeContractClauses({
        ndaOn: qcState.clauses.nda,
        privacyOn: qcState.clauses.privacy,
      });
      qcState.step = 3;
      qcState.mismatchActive = false;
      qcState.status = qcState.contractIssued ? "contract_issued" : "contract_ready";
      qcState.docPage = 1;
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: `확정 견적서(v1.0) 기준으로 A4 2쪽 계약서를 만들었습니다. 공급가액 ${formatWon(calc.netWon)}원과 지급 비율 합계 ${calc.ratioPercentSum}%가 1원 단위까지 일치합니다.`,
        verifyLabel: "✓ 확정 견적 v1.0 대조 일치",
        verifyTone: "blue",
        artifact: {
          tone: "blue",
          title: "용역 계약서 v1.0 생성됨",
          meta: `총 ${clauseInfo.totalCount}개 조항 · 견적 v1.0 대조 일치`,
          ctaLabel: "결과물 보기 →",
          docKind: "contract",
          page: 1,
        },
      });
      renderQcAll({ scrollFeed: true, pulseSheet: true, animateDraft: !qcState.contractIssued });
    }

    function handleGoContract() {
      if (qcState.busy || !qcState.quoteConfirmed) return;

      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: "확정 견적서(v1.0) 기준으로 계약서 만들어줘",
      });

      if (isQcReducedMotion()) {
        finalizeStep2ToStep3();
        return;
      }

      cancelQcAnimations();
      qcState.busy = true;
      qcState.busyMode = "s2b";
      qcState.typingText = "확정 견적서 v1.0 금액·지급 조건 대조 중...";
      renderQcAll({ scrollFeed: true });

      scheduleQcTimer(() => {
        qcState.typingText = "표준 계약 조항·서명란 A4 2쪽 서식 정리 중...";
        renderChatFeed();
        scrollChatToBottom();
      }, 275);

      scheduleQcTimer(() => {
        finalizeStep2ToStep3();
      }, 550);
    }

    function cycleNextPreset() {
      const idx = QC_PRESET_ORDER.indexOf(qcState.presetId);
      const nextId = QC_PRESET_ORDER[(idx + 1) % QC_PRESET_ORDER.length];
      applyPresetDefaults(nextId);
      renderQcAll({ scrollFeed: true, pulseSheet: true });
    }

    function handleIssueOrCycleContract() {
      if (qcState.busy || qcState.status === "contract_mismatch") return;
      if (qcState.status === "contract_issued") {
        cycleNextPreset();
        return;
      }
      cancelQcAnimations();
      if (qcComposerText) qcComposerText.textContent = "";
      const clauseInfo = computeContractClauses({
        ndaOn: qcState.clauses.nda,
        privacyOn: qcState.clauses.privacy,
      });
      qcState.contractIssued = true;
      qcState.status = "contract_issued";
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: "검산 완료된 계약서 최종 발행해줘",
      });
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: `계약서(v1.0) 발행을 완료했습니다. 총 ${clauseInfo.totalCount}개 조항과 서명란을 정리했고, 아래 추천 칩으로 다른 조항이나 1원 차단을 다시 시험해 보실 수 있습니다.`,
        verifyLabel: "✓ 계약서 v1.0 발행 완료",
        verifyTone: "ok",
        showPrintBtn: true,
        artifact: {
          tone: "ok",
          title: "견적서·계약서 발행 완료",
          meta: `총 ${clauseInfo.totalCount}개 조항 · A4 2쪽 PDF 준비`,
          ctaLabel: "결과물 · 인쇄 →",
          docKind: "contract",
          page: 1,
        },
      });
      renderQcAll({ scrollFeed: true, pulseSheet: true });
      if (
        window.innerWidth > 680 &&
        window.innerWidth <= 960 &&
        qcPostSendConsult &&
        !qcPostSendConsult.hidden
      ) {
        requestAnimationFrame(() => {
          const behavior = isQcReducedMotion() ? "auto" : "smooth";
          qcPostSendConsult.scrollIntoView({ behavior, block: "nearest" });
        });
      }
    }

    function triggerMismatchDemo() {
      if (qcState.busy) return;
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      const draftWon = Math.max(0, calc.netWon - 1);
      qcState.step = 3;
      qcState.mismatchActive = true;
      qcState.contractIssued = false;
      qcState.status = "contract_mismatch";
      qcState.docPage = 1; // Force focus on Contract Page 1 amount row
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: "AI가 계약서 금액을 1원 다르게 적으면 어떻게 막혀?",
      });
      qcState.messages.push({
        id: nextMsgId(),
        role: "alert",
        quoteWon: calc.netWon,
        draftWon,
        artifact: {
          tone: "danger",
          title: "계약서 1원 불일치 차단",
          meta: `AI 초안 ${formatWon(draftWon)}원 (-1원 오차)`,
          ctaLabel: "오류 위치 보기 →",
          docKind: "contract",
          page: 1,
        },
      });
      renderQcAll({ scrollFeed: true, pulseSheet: true });
    }

    function restoreMatchFromQuote() {
      if (qcState.busy) return;
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      qcState.mismatchActive = false;
      qcState.contractIssued = false;
      qcState.status = "contract_ready";
      qcState.docPage = 1;
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      } else {
        qcState.docHasUnread = false;
      }
      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: "확정 견적서 기준으로 금액 맞춰줘",
      });
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: `확정 견적서(v1.0) 기준 ${formatWon(calc.netWon)}원으로 복구해 대조 일치를 다시 확인했습니다.`,
        verifyLabel: "✓ 확정 견적 v1.0 대조 일치 복구됨",
        verifyTone: "ok",
        artifact: {
          tone: "ok",
          title: "계약서 v1.0 대조 일치 복구",
          meta: `확정 견적 기준 ${formatWon(calc.netWon)}원 일치`,
          ctaLabel: "결과물 보기 →",
          docKind: "contract",
          page: 1,
        },
      });
      renderQcAll({ scrollFeed: true, pulseSheet: true, animateDraft: true });
    }

    function handleClauseToggle(clauseKey) {
      if (qcState.busy || (clauseKey !== "nda" && clauseKey !== "privacy")) return;
      const wasIssued = qcState.status === "contract_issued";
      qcState.clauses[clauseKey] = !qcState.clauses[clauseKey];
      // Non-Dead-End: if already issued, toggling a clause transitions back to contract_ready on 2p so user can inspect & re-issue!
      if (wasIssued) {
        qcState.contractIssued = false;
        qcState.status = "contract_ready";
      }
      const clauseInfo = computeContractClauses({
        ndaOn: qcState.clauses.nda,
        privacyOn: qcState.clauses.privacy,
      });
      const isOn = qcState.clauses[clauseKey];
      const clauseTitle = clauseKey === "nda" ? "비밀유지" : "개인정보 처리";
      const addedNum = clauseKey === "nda" ? clauseInfo.ndaNum : clauseInfo.privacyNum;
      if (qcState.mobileTab === "chat") {
        qcState.docHasUnread = true;
      }

      qcState.messages.push({
        id: nextMsgId(),
        role: "user",
        text: isOn ? `${clauseTitle} 조항도 넣어줘` : `${clauseTitle} 조항은 빼줘`,
      });
      qcState.messages.push({
        id: nextMsgId(),
        role: "ai",
        text: isOn
          ? `2쪽에 제${addedNum}조(${clauseTitle})를 추가하고 뒤쪽 조항 번호(총 ${clauseInfo.totalCount}개)와 참조를 자동으로 맞췄습니다.`
          : `${clauseTitle} 조항을 제외하고 전체 조항 번호(총 ${clauseInfo.totalCount}개)와 참조를 자동으로 다시 정렬했습니다.`,
        verifyLabel: `✓ 제1조~제${clauseInfo.totalCount}조 번호·참조 자동 정렬`,
        verifyTone: "blue",
        artifact: {
          tone: "blue",
          title: "계약서 2쪽 · 조항 번호 재정렬",
          meta: `제1조~제${clauseInfo.totalCount}조 자동 정렬 완료`,
          ctaLabel: "2쪽 조항 보기 →",
          docKind: "contract",
          page: 2,
        },
      });

      if (!qcState.mismatchActive) {
        qcState.docPage = 2;
      }
      renderQcAll({ scrollFeed: true, pulseSheet: true, animateDraft: wasIssued });
    }

    // Event Listeners
    if (qcMobilePresetSelect) {
      qcMobilePresetSelect.addEventListener("change", (e) => {
        applyPresetDefaults(e.target.value);
        renderQcAll({ scrollFeed: true });
      });
    }

    if (btnQcNewChat) {
      btnQcNewChat.addEventListener("click", () => {
        applyPresetDefaults(qcState.presetId);
        renderQcAll({ scrollFeed: true });
      });
    }

    qcStepTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (qcState.busy) return;
        const targetStep = Number(tab.dataset.qcStep);
        if (targetStep > 1 && !qcState.quoteConfirmed) return;

        qcState.step = targetStep;
        if (targetStep === 1) {
          qcState.docPage = 1;
        } else if (targetStep === 2) {
          qcState.status = "quote_confirmed";
          qcState.docPage = 1;
        } else if (targetStep === 3) {
          qcState.status = qcState.mismatchActive
            ? "contract_mismatch"
            : qcState.contractIssued
              ? "contract_issued"
              : "contract_ready";
          qcState.docPage = 1;
        }
        renderQcAll();
      });
    });

    if (btnQcMobileTabChat) {
      btnQcMobileTabChat.addEventListener("click", () => {
        setMobileTab("chat");
      });
    }

    if (btnQcMobileTabDoc) {
      btnQcMobileTabDoc.addEventListener("click", () => {
        setMobileTab("doc");
      });
    }

    if (qcMobileModeBar) {
      qcMobileModeBar.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        const targetTab = e.target.closest("[data-qc-mobile-tab]");
        if (!targetTab) return;
        e.preventDefault();
        const next = qcState.mobileTab === "chat" ? "doc" : "chat";
        setMobileTab(next);
        const nextBtn = next === "doc" ? btnQcMobileTabDoc : btnQcMobileTabChat;
        if (nextBtn) nextBtn.focus({ preventScroll: true });
      });
    }

    if (qcMobileDocBar) {
      qcMobileDocBar.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-qc-docbar-action]");
        if (!btn) return;
        const act = btn.dataset.qcDocbarAction;
        if (act === "go-chat") {
          setMobileTab("chat");
        } else if (act === "restore-match") {
          restoreMatchFromQuote();
        } else if (act === "print") {
          window.print();
        }
      });
    }

    if (qcChatFeed) {
      qcChatFeed.addEventListener("click", (e) => {
        const artifactBtn = e.target.closest("[data-qc-open-doc]");
        if (artifactBtn) {
          if (qcState.busy) return;
          const rawPage = Number.parseInt(artifactBtn.dataset.qcOpenDoc, 10);
          const docPage = rawPage === 2 ? 2 : 1;
          const docKind = artifactBtn.dataset.qcDocKind || null;
          setMobileTab("doc", { docPage, docKind, scrollTop: true });
          return;
        }

        const memoBtn = e.target.closest("[data-toggle-memo]");
        if (memoBtn) {
          const msgId = memoBtn.dataset.toggleMemo;
          const msg = qcState.messages.find((m) => m.id === msgId);
          if (msg) {
            msg.memoExpanded = !msg.memoExpanded;
            renderChatFeed();
          }
          return;
        }

        const actionBtn = e.target.closest("[data-qc-action]");
        if (!actionBtn) return;
        const act = actionBtn.dataset.qcAction;
        if (act === "print") {
          window.print();
        }
      });
    }

    function toggleComposerMemoPreview() {
      if (qcState.busy) return;
      qcState.composerMemoOpen = !qcState.composerMemoOpen;
      const preset = getActivePreset();
      const calc = computeQuoteContractMath(preset, qcState.ratioKey, 10);
      const clauseInfo = computeContractClauses({
        ndaOn: qcState.clauses.nda,
        privacyOn: qcState.clauses.privacy,
      });
      renderChatComposer(preset, calc, clauseInfo);
    }

    if (btnQcAttachMemo) {
      btnQcAttachMemo.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleComposerMemoPreview();
      });
    }

    if (qcComposerField) {
      qcComposerField.addEventListener("click", () => {
        triggerComposerNudge();
      });
    }

    if (qcSuggestChips) {
      qcSuggestChips.addEventListener("scroll", syncSuggestChipsFade, { passive: true });
      qcSuggestChips.addEventListener("click", (e) => {
        const chip = e.target.closest("button");
        if (!chip || qcState.busy) return;

        if (chip.dataset.qcRatio) {
          handleRatioChipClick(chip.dataset.qcRatio);
          return;
        }

        if (chip.dataset.qcClause) {
          handleClauseToggle(chip.dataset.qcClause);
          return;
        }

        const act = chip.dataset.qcAction;
        if (act === "toggle-composer-memo") {
          toggleComposerMemoPreview();
        } else if (act === "trigger-mismatch") {
          triggerMismatchDemo();
        } else if (act === "print") {
          window.print();
        }
      });
    }

    if (btnQcSendPrimary) {
      btnQcSendPrimary.addEventListener("click", () => {
        if (qcState.busy) return;
        if (qcState.step === 1) {
          handleConfirmQuote();
        } else if (qcState.step === 2) {
          handleGoContract();
        } else {
          handleIssueOrCycleContract();
        }
      });
    }

    if (btnQcRestoreMatch) {
      btnQcRestoreMatch.addEventListener("click", restoreMatchFromQuote);
    }

    if (btnQcCycleNext) {
      btnQcCycleNext.addEventListener("click", cycleNextPreset);
    }

    if (btnQcPage1) {
      btnQcPage1.addEventListener("click", () => {
        qcState.docPage = 1;
        renderQcAll();
      });
    }
    if (btnQcPage2) {
      btnQcPage2.addEventListener("click", () => {
        qcState.docPage = 2;
        renderQcAll();
      });
    }

    // 2-Step Interactive Spotlight Tour (#qcTourLayer, Manual Click Only)
    const QC_TOUR_SESSION_KEY = "gox2_qc_tour_done_v3";
    let qcTourPrevFocusEl = null;

    const QC_TOUR_STEPS = [
      {
        getTarget: () =>
          window.innerWidth <= 680 ? qcChatComposer : qcComposerShell || qcChatComposer,
        getTitle: () => "1단계: AI 문서 비서에게 자료를 보내 대화로 지시해 보세요",
        getDesc: () =>
          "직접 타자를 칠 필요 없이, 채팅 입력창에 준비된 내용을 보고 오른쪽 파란 전송 버튼(↑)만 누르면 1:1 대화처럼 견적서와 계약서 작성이 이어집니다.",
        nextLabel: "다음",
      },
      {
        getTarget: () => {
          if (window.innerWidth <= 680) {
            if (btnQcMobileTabDoc) {
              const r = btnQcMobileTabDoc.getBoundingClientRect();
              if (r.width > 0 && r.height > 0) return btnQcMobileTabDoc;
            }
            return qcMobileModeBar || qcAppShell;
          }
          return qcStagePanel;
        },
        getTitle: () =>
          window.innerWidth <= 680
            ? "2단계: 완성된 A4 문서는 상단 '결과물 (A4)' 탭에서 확인하세요"
            : "2단계: 대화할 때마다 오른쪽 A4 문서가 실시간 검산됩니다",
        getDesc: () =>
          window.innerWidth <= 680
            ? "대화할 때마다 답변 아래 결과물 카드가 생기고, 상단 '결과물 (A4)' 탭을 누르면 지급 비율 변경·1원 오차 차단·조항 번호 정렬이 반영된 A4 문서를 크게 확인할 수 있습니다."
            : "지급 비율 변경, AI 1원 오차 발행 차단, 선택 조항 번호 자동 정렬까지 자동 검산 규칙이 A4 서식에 맞춰 바로 반영하는 과정을 확인해 보세요.",
        nextLabel: "시작하기",
      },
    ];

    isQcTourDone = function checkQcTourDone() {
      try {
        return sessionStorage.getItem(QC_TOUR_SESSION_KEY) === "1";
      } catch {
        return false;
      }
    };

    function markQcTourDone() {
      try {
        sessionStorage.setItem(QC_TOUR_SESSION_KEY, "1");
      } catch {
        // Ignore storage limits
      }
    }

    function positionQcTourStep() {
      if (qcTourIndex < 0 || !qcTourLayer || qcTourLayer.hidden) return;
      const stepDef = QC_TOUR_STEPS[qcTourIndex];
      if (!stepDef) return;

      qcTourTitle.textContent = stepDef.getTitle();
      qcTourDesc.textContent = stepDef.getDesc();

      let target = stepDef.getTarget();
      if (!target) return;

      let rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        const fallbackEl =
          window.innerWidth <= 680 ? qcMobileModeBar || qcAppShell : qcStagePanel || qcAppShell;
        if (fallbackEl) {
          target = fallbackEl;
          rect = target.getBoundingClientRect();
        }
      }
      if (rect.width === 0 || rect.height === 0) return;

      const pad = 8;
      const spotTop = Math.max(8, rect.top - pad);
      const spotLeft = Math.max(8, rect.left - pad);
      const spotWidth = Math.min(window.innerWidth - 16, rect.width + pad * 2);
      const spotHeight = Math.min(window.innerHeight - 16, rect.height + pad * 2);

      qcTourSpotlight.style.top = `${spotTop}px`;
      qcTourSpotlight.style.left = `${spotLeft}px`;
      qcTourSpotlight.style.width = `${spotWidth}px`;
      qcTourSpotlight.style.height = `${spotHeight}px`;

      const cardRect = qcTourCard.getBoundingClientRect();
      const cardW = cardRect.width || Math.min(360, window.innerWidth - 32);
      const cardH = cardRect.height || 205;
      const gap = 14;
      const margin = 16;

      let cardTop;
      let cardLeft;

      if (window.innerWidth > 960 && qcTourIndex === 0) {
        cardLeft = spotLeft + spotWidth + gap;
        cardTop = Math.max(margin, spotTop - cardH + spotHeight);
      } else if (window.innerWidth > 960 && qcTourIndex === 1) {
        cardLeft = Math.max(margin, spotLeft - cardW - gap);
        cardTop = spotTop + 20;
      } else {
        const spaceBelow = window.innerHeight - (spotTop + spotHeight);
        if (spaceBelow >= cardH + gap + margin) {
          cardTop = spotTop + spotHeight + gap;
        } else if (spotTop >= cardH + gap + margin) {
          cardTop = spotTop - cardH - gap;
        } else {
          cardTop = margin + 62;
        }
        cardLeft = spotLeft;
      }

      cardTop = Math.max(margin, Math.min(cardTop, window.innerHeight - cardH - margin));
      cardLeft = Math.max(margin, Math.min(cardLeft, window.innerWidth - cardW - margin));

      qcTourCard.style.top = `${cardTop}px`;
      qcTourCard.style.left = `${cardLeft}px`;
    }

    function renderQcTourStep(idx) {
      if (!qcTourLayer) return;
      qcTourIndex = idx;
      const stepDef = QC_TOUR_STEPS[idx];
      if (!stepDef) {
        closeQcTour(true);
        return;
      }

      qcTourProgress.textContent = `${idx + 1} / ${QC_TOUR_STEPS.length}`;
      qcTourTitle.textContent = stepDef.getTitle();
      qcTourDesc.textContent = stepDef.getDesc();
      btnQcTourNext.textContent = stepDef.nextLabel;

      if (qcTourDots) {
        [...qcTourDots.children].forEach((dot, i) => {
          dot.classList.toggle("is-active", i === idx);
        });
      }

      qcTourLayer.hidden = false;
      const target = stepDef.getTarget();
      const isFixedMobileComposer = window.innerWidth <= 680 && target === qcChatComposer;
      if (target && !isFixedMobileComposer) {
        const r = target.getBoundingClientRect();
        const minTop = window.innerWidth <= 680 ? 54 : 64;
        if (r.top < minTop || r.bottom > window.innerHeight - 24) {
          target.scrollIntoView({ behavior: "instant", block: "center" });
        }
      }

      requestAnimationFrame(() => {
        positionQcTourStep();
        if (btnQcTourNext) btnQcTourNext.focus({ preventScroll: true });
      });
    }

    startQcTour = function openQcTour() {
      if (!viewDemoQuoteContract || viewDemoQuoteContract.hidden) return;
      cancelQcAnimations();
      if (qcTourIndex === -1 && document.activeElement instanceof HTMLElement) {
        qcTourPrevFocusEl = document.activeElement;
      }
      if (qcState.step !== 1 || qcState.quoteConfirmed) {
        applyPresetDefaults(qcState.presetId);
      }
      if (window.innerWidth <= 680) {
        qcState.mobileTab = "chat";
        qcState.docHasUnread = false;
      }
      renderQcAll();
      renderQcTourStep(0);
    };

    closeQcTour = function dismissQcTour(persist = true, restoreFocus = true) {
      const wasOpen = qcTourIndex !== -1 || (qcTourLayer && !qcTourLayer.hidden);
      qcTourIndex = -1;
      if (qcTourLayer) qcTourLayer.hidden = true;
      if (persist) markQcTourDone();
      if (wasOpen && restoreFocus) {
        const visibleReplay = [...replayQcTourBtns].find(
          (el) => el.isConnected && el.offsetParent !== null
        );
        const fallback =
          (qcTourPrevFocusEl &&
          qcTourPrevFocusEl.isConnected &&
          qcTourPrevFocusEl.offsetParent !== null
            ? qcTourPrevFocusEl
            : visibleReplay) || qcHeading;
        if (fallback && typeof fallback.focus === "function") {
          fallback.focus({ preventScroll: true });
        }
      }
      qcTourPrevFocusEl = null;
    };

    if (btnQcTourNext) {
      btnQcTourNext.addEventListener("click", () => {
        if (qcTourIndex + 1 < QC_TOUR_STEPS.length) {
          renderQcTourStep(qcTourIndex + 1);
        } else {
          closeQcTour(true);
        }
      });
    }

    if (btnQcTourSkip) {
      btnQcTourSkip.addEventListener("click", () => closeQcTour(true));
    }

    if (qcTourClickShield) {
      qcTourClickShield.addEventListener("click", () => closeQcTour(true));
    }

    replayQcTourBtns.forEach((btn) => {
      btn.addEventListener("click", () => startQcTour());
    });

    window.addEventListener("keydown", (e) => {
      if (qcTourIndex === -1 || !qcTourLayer || qcTourLayer.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeQcTour(true);
      } else if (e.key === "Tab") {
        const focusables = [btnQcTourSkip, btnQcTourNext].filter(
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
        } else if (!qcTourCard.contains(document.activeElement)) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    });

    window.addEventListener("resize", () => {
      positionQcTourStep();
      syncSuggestChipsFade();
    });
    window.addEventListener("scroll", positionQcTourStep, { passive: true });

    applyPresetDefaults("facility");
    renderQcAll();
  }

  initQuoteContractDemo();

  /* =========================================================
     VIEW 5 (v2): ATTENDANCE & MONTHLY EXCEL DEMO (#demo/attendance-excel)
     ========================================================= */
  function initAttendanceExcelDemo() {
    if (!viewDemoAttendance) return;

    const ATT_DAYS_IN_MONTH = 30;
    const ATT_DOW_KO = ["일", "월", "화", "수", "목", "금", "토"]; // 2026-11-01 = 일(0)
    const ATT_WEEKDAYS_TO_25 = [
      2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 16, 17, 18, 19, 20, 23, 24, 25,
    ];
    const ATT_TOUR_STORAGE_KEY = "gox2maker_att_tour_done_v2";
    const ATT_XLSX_BTN_DEFAULT_LABEL = "근무일지_202611.xlsx 내려받기";

    const ATT_ERROR_GUARD_STEPS = [
      {
        title: "1/4 기간 미입력 차단",
        msg: "결근 시작일과 종료일을 모두 선택해야 예약할 수 있습니다.",
      },
      {
        title: "2/4 사유 미입력 차단",
        msg: "결근 사유는 필수 항목입니다. 사유 없이 예약할 수 없습니다.",
      },
      {
        title: "3/4 날짜 역전 차단",
        msg: "종료일(11/25)이 시작일(11/27)보다 빠릅니다. 기간을 다시 확인해 주세요.",
      },
      {
        title: "4/4 중복 날짜 차단",
        msg: "이미 등록된 결근 예약(11/26~11/27)과 겹치는 날짜는 중복 등록할 수 없습니다.",
      },
    ];

    const ATT_MASTER_SEED = [
      {
        id: "kim",
        name: "김민수",
        branch: "성수물류",
        schedule: "09:00~18:00",
        dailyHours: 8.0,
        todayTime: "",
        absentDays: [12],
        uncheckedToday: true,
      },
      {
        id: "lee",
        name: "이서연",
        branch: "강남매장",
        schedule: "09:00~14:30",
        dailyHours: 5.0,
        todayTime: "08:48:11",
        absentDays: [24],
        pendingCorrectionDay: 24,
      },
      {
        id: "park",
        name: "박도현",
        branch: "판교현장",
        schedule: "08:30~17:30",
        dailyHours: 8.0,
        todayTime: "08:21:04",
        absentDays: [19],
      },
      {
        id: "choi",
        name: "최지훈",
        branch: "강남매장",
        schedule: "10:00~16:00",
        dailyHours: 5.5,
        todayTime: "09:53:27",
        absentDays: [30],
        futureNote: "11/30 예약",
      },
      {
        id: "jung",
        name: "정유진",
        branch: "성수물류",
        schedule: "09:00~18:00",
        dailyHours: 8.0,
        todayTime: "08:47:19",
        absentDays: [],
      },
      {
        id: "han",
        name: "한승우",
        branch: "판교현장",
        schedule: "13:00~18:30",
        dailyHours: 5.0,
        todayTime: "12:51:08",
        absentDays: [10],
      },
      {
        id: "oh",
        name: "오하은",
        branch: "강남매장",
        schedule: "09:00~14:30",
        dailyHours: 5.0,
        todayTime: "08:52:40",
        absentDays: [],
      },
      {
        id: "yoon",
        name: "윤재원",
        branch: "성수물류",
        schedule: "08:30~17:30",
        dailyHours: 8.0,
        todayTime: "08:19:55",
        absentDays: [5],
      },
      {
        id: "kang",
        name: "강다인",
        branch: "판교현장",
        schedule: "10:00~16:00",
        dailyHours: 5.5,
        todayTime: "09:49:12",
        absentDays: [],
      },
      {
        id: "seo",
        name: "서태준",
        branch: "성수물류",
        schedule: "09:00~18:00",
        dailyHours: 8.0,
        todayTime: "08:43:06",
        absentDays: [],
      },
      {
        id: "lim",
        name: "임소율",
        branch: "강남매장",
        schedule: "14:00~18:00",
        dailyHours: 4.0,
        todayTime: "13:50:22",
        absentDays: [17],
      },
      {
        id: "cho",
        name: "조현우",
        branch: "판교현장",
        schedule: "09:00~18:00",
        dailyHours: 8.0,
        todayTime: "08:50:03",
        absentDays: [],
      },
    ];

    function buildInitialEmployees() {
      return ATT_MASTER_SEED.map((seed) => {
        const days = {};
        ATT_WEEKDAYS_TO_25.forEach((d) => {
          if (d === 25 && seed.uncheckedToday) return;
          days[d] = "1";
        });
        seed.absentDays.forEach((d) => {
          days[d] = "2";
        });
        return {
          id: seed.id,
          name: seed.name,
          branch: seed.branch,
          schedule: seed.schedule,
          dailyHours: seed.dailyHours,
          todayTime: seed.todayTime,
          days,
          pendingCorrectionDay: seed.pendingCorrectionDay || null,
          correctedDay: null,
          futureNote: seed.futureNote || "",
        };
      });
    }

    function buildInitialLogs() {
      return [
        {
          ts: "2026-11-25 08:52:40",
          actor: "오하은",
          badge: "출근 체크",
          tone: "ok",
          detail: "강남매장 출근 완료 · 임의 수정 잠금",
          fresh: false,
        },
        {
          ts: "2026-11-25 08:50:03",
          actor: "조현우",
          badge: "출근 체크",
          tone: "ok",
          detail: "판교현장 출근 완료 · 임의 수정 잠금",
          fresh: false,
        },
        {
          ts: "2026-11-25 08:48:11",
          actor: "이서연",
          badge: "출근 체크",
          tone: "ok",
          detail: "강남매장 출근 완료 · 11/24 오기입 보정 요청",
          fresh: false,
        },
        {
          ts: "2026-11-25 08:21:04",
          actor: "박도현",
          badge: "출근 체크",
          tone: "ok",
          detail: "판교현장 출근 완료 · 임의 수정 잠금",
          fresh: false,
        },
        {
          ts: "2026-11-24 09:03:22",
          actor: "이서연",
          badge: "메모 등록",
          tone: "danger",
          detail: '11/24 결근 오체크 · "출근인데 잘못 눌렀습니다"',
          fresh: false,
        },
      ];
    }

    function createInitialAttState() {
      return {
        activeRole: "employee", // "employee" | "admin" (PC & Mobile shared)
        empSubTab: "today", // "today" | "calendar"
        adminSubTab: "live", // "live" | "excel"
        kimChecked: false,
        kimReserved: false,
        leeCorrected: false,
        excelVisited: false,
        adminUnreadSync: false,
        lastKimSync: false,
        parkToggled: false,
        errorStepIdx: -1,
        pastToastVisible: false,
        busy: false,
        busyLabel: "",
        modalSelectedCode: "1",
        flashEmpId: "",
        employees: buildInitialEmployees(),
        logs: buildInitialLogs(),
      };
    }

    let attState = createInitialAttState();
    let attTimers = [];
    let attPastToastTimer = null;
    let attXlsxBtnTimer = null;
    let attModalPrevFocus = null;
    let attModalPrevSelector = "";
    let attTourIndex = -1;
    let attTourPrevFocus = null;

    // DOM References
    const attRoleBar = document.getElementById("attRoleBar");
    const attRoleTablist = document.getElementById("attRoleTablist");
    const btnAttRoleEmp = document.getElementById("btnAttRoleEmp");
    const btnAttRoleAdmin = document.getElementById("btnAttRoleAdmin");
    const attRoleEmpBadge = document.getElementById("attRoleEmpBadge");
    const attRoleAdminBadge = document.getElementById("attRoleAdminBadge");
    const btnAttResetGlobal = document.getElementById("btnAttResetGlobal");

    const attStagesWrap = document.getElementById("attStagesWrap");
    const attStageEmployee = document.getElementById("attStageEmployee");
    const attStageAdmin = document.getElementById("attStageAdmin");
    const attPhoneFrame = document.getElementById("attPhoneFrame");

    const attEmpSubTabBtns = Array.from(
      document.querySelectorAll("#attEmpSubTabs [data-emp-tab]")
    );
    const attEmpCalTabBadge = document.getElementById("attEmpCalTabBadge");
    const attEmpTodayPane = document.getElementById("attEmpTodayPane");
    const attEmpCalendarPane = document.getElementById("attEmpCalendarPane");
    const attEmpMonthChip = document.getElementById("attEmpMonthChip");
    const attCheckinBox = document.getElementById("attCheckinBox");
    const attInlineHandoffCard = document.getElementById("attInlineHandoffCard");
    const attInlineHandoffTime = document.getElementById("attInlineHandoffTime");
    const attInlineHandoffText = document.getElementById("attInlineHandoffText");
    const btnAttInlineGoAdmin = document.getElementById("btnAttInlineGoAdmin");
    const btnAttGoEmpCalTab = document.getElementById("btnAttGoEmpCalTab");

    const attEmpFutureResCard = document.getElementById("attEmpFutureResCard");
    const btnAttErrorDemoCal = document.getElementById("btnAttErrorDemoCal");
    const attErrorAlertBoxCal = document.getElementById("attErrorAlertBoxCal");
    const attPastToast = document.getElementById("attPastToast");
    const attPersonalCal = document.getElementById("attPersonalCal");
    const attPersonalCalSum = document.getElementById("attPersonalCalSum");
    const attEmpSideDynamic = document.getElementById("attEmpSideDynamic");

    const attSyncBadge = document.getElementById("attSyncBadge");
    const attAdminSubTabBtns = Array.from(
      document.querySelectorAll("#attAdminSubTabs [data-admin-tab]")
    );
    const attAdminActionBanner = document.getElementById("attAdminActionBanner");
    const attAdminLivePane = document.getElementById("attAdminLivePane");
    const attAdminExcelPane = document.getElementById("attAdminExcelPane");
    const attKpiCardToday = document.getElementById("attKpiCardToday");
    const attKpiCardPending = document.getElementById("attKpiCardPending");
    const attKpiToday = document.getElementById("attKpiToday");
    const attKpiPending = document.getElementById("attKpiPending");
    const attKpiDays = document.getElementById("attKpiDays");
    const attKpiHours = document.getElementById("attKpiHours");
    const btnAttToggleCalc = document.getElementById("btnAttToggleCalc");
    const attAdminTableBody = document.getElementById("attAdminTableBody");
    const attAdminTableFoot = document.getElementById("attAdminTableFoot");
    const attLogFeed = document.getElementById("attLogFeed");

    const btnAttDownloadXlsx = document.getElementById("btnAttDownloadXlsx");
    const attExcelWrap = document.getElementById("attExcelWrap");
    const attExcelHead = document.getElementById("attExcelHead");
    const attExcelBody = document.getElementById("attExcelBody");
    const attExcelFoot = document.getElementById("attExcelFoot");
    const attPostExportConsult = document.getElementById("attPostExportConsult");

    const attCalendarModal = document.getElementById("attCalendarModal");
    const attModalCal = document.getElementById("attModalCal");
    const btnCloseAttCalendarModal = document.getElementById("btnCloseAttCalendarModal");
    const btnModalStatus1 = document.getElementById("btnModalStatus1");
    const btnModalStatus2 = document.getElementById("btnModalStatus2");
    const btnSaveAttCorrection = document.getElementById("btnSaveAttCorrection");

    const attTourLayer = document.getElementById("attTourLayer");
    const attTourClickShield = document.getElementById("attTourClickShield");
    const attTourSpotlight = document.getElementById("attTourSpotlight");
    const attTourCard = document.getElementById("attTourCard");
    const attTourProgress = document.getElementById("attTourProgress");
    const attTourTitle = document.getElementById("attTourTitle");
    const attTourDesc = document.getElementById("attTourDesc");
    const attTourDots = document.getElementById("attTourDots");
    const btnAttTourSkip = document.getElementById("btnAttTourSkip");
    const btnAttTourNext = document.getElementById("btnAttTourNext");
    const replayAttTourBtns = Array.from(document.querySelectorAll("[data-replay-att-tour]"));

    function isAttReducedMotion() {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function scheduleAttTimer(fn, ms) {
      const id = setTimeout(() => {
        attTimers = attTimers.filter((t) => t !== id);
        fn();
      }, ms);
      attTimers.push(id);
      return id;
    }

    cancelAttAnimations = function clearAllAttTimers() {
      attTimers.forEach((id) => clearTimeout(id));
      attTimers = [];
      if (attPastToastTimer) {
        clearTimeout(attPastToastTimer);
        attPastToastTimer = null;
      }
      if (attXlsxBtnTimer) {
        clearTimeout(attXlsxBtnTimer);
        attXlsxBtnTimer = null;
      }
      attState.busy = false;
      attState.busyLabel = "";
    };

    function formatHours(val) {
      return Number(val).toLocaleString("ko-KR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
    }

    function computeEmpMetrics(emp) {
      let workDays = 0;
      let absDays = 0;
      for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
        if (emp.days[d] === "1") workDays += 1;
        else if (emp.days[d] === "2") absDays += 1;
      }
      const totalHours = Math.round(workDays * emp.dailyHours * 10) / 10;
      return { workDays, absDays, totalHours };
    }

    function computeAttSummary(state) {
      let todayChecked = 0;
      let pendingCorrections = 0;
      let totalWorkDays = 0;
      let totalAbsDays = 0;
      let totalHours = 0;

      const perEmp = state.employees.map((emp) => {
        const m = computeEmpMetrics(emp);
        if (emp.days[25] === "1") todayChecked += 1;
        if (emp.pendingCorrectionDay) pendingCorrections += 1;
        totalWorkDays += m.workDays;
        totalAbsDays += m.absDays;
        totalHours += m.totalHours;
        return { emp, ...m };
      });

      totalHours = Math.round(totalHours * 10) / 10;
      return {
        totalCount: state.employees.length,
        todayChecked,
        pendingCorrections,
        totalWorkDays,
        totalAbsDays,
        totalHours,
        perEmp,
      };
    }

    function getEmpById(id) {
      return attState.employees.find((e) => e.id === id);
    }

    function parseAttLogTsToMs(ts) {
      const m = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})$/.exec(
        String(ts || "").trim()
      );
      if (!m) return 0;
      return Date.UTC(
        Number(m[1]),
        Number(m[2]) - 1,
        Number(m[3]),
        Number(m[4]),
        Number(m[5]),
        Number(m[6])
      );
    }

    function formatMsToAttLogTs(ms) {
      const d = new Date(ms);
      const pad = (n) => String(n).padStart(2, "0");
      return (
        `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ` +
        `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
      );
    }

    function nextMonotonicAttLogTs(preferredTs, stepSec = 14) {
      const prefMs = parseAttLogTsToMs(preferredTs);
      const topMs = attState.logs.length > 0 ? parseAttLogTsToMs(attState.logs[0].ts) : 0;
      if (prefMs > topMs) {
        return preferredTs;
      }
      const baseMs = topMs > 0 ? topMs : parseAttLogTsToMs("2026-11-25 08:54:00");
      return formatMsToAttLogTs(baseMs + stepSec * 1000);
    }

    function pushAuditLog(entry) {
      const finalTs = nextMonotonicAttLogTs(entry.ts);
      attState.logs.forEach((l) => {
        l.fresh = false;
      });
      attState.logs.unshift({
        ...entry,
        ts: finalTs,
        fresh: true,
      });
      return finalTs;
    }

    function alignExcelToTotals() {
      requestAnimationFrame(() => {
        if (attExcelWrap) {
          attExcelWrap.scrollLeft = attExcelWrap.scrollWidth;
        }
      });
    }

    // =========================================================
    // RENDER: SHARED ROLE BAR + VIEW A (EMPLOYEE) + VIEW B (ADMIN)
    // =========================================================
    function renderRoleBar() {
      const isEmp = attState.activeRole === "employee";
      if (attStagesWrap) {
        attStagesWrap.dataset.activeRole = attState.activeRole;
      }
      if (attStageEmployee) attStageEmployee.hidden = !isEmp;
      if (attStageAdmin) attStageAdmin.hidden = isEmp;

      if (btnAttRoleEmp) {
        btnAttRoleEmp.classList.toggle("is-active", isEmp);
        btnAttRoleEmp.setAttribute("aria-selected", String(isEmp));
      }
      if (btnAttRoleAdmin) {
        btnAttRoleAdmin.classList.toggle("is-active", !isEmp);
        btnAttRoleAdmin.setAttribute("aria-selected", String(!isEmp));
      }

      if (attRoleEmpBadge) {
        attRoleEmpBadge.className = attState.kimChecked
          ? "att-role-badge is-ok"
          : "att-role-badge is-amber";
        attRoleEmpBadge.textContent = attState.kimChecked ? "✓ 출근 완료" : "출근 전";
      }

      if (attRoleAdminBadge) {
        if (attState.adminUnreadSync) {
          attRoleAdminBadge.className = "att-role-badge is-pulse";
          attRoleAdminBadge.textContent = "+1 실시간 반영";
        } else if (!attState.leeCorrected) {
          attRoleAdminBadge.className = "att-role-badge is-warn";
          attRoleAdminBadge.textContent = "보정 1건";
        } else if (!attState.excelVisited) {
          attRoleAdminBadge.className = "att-role-badge is-blue";
          attRoleAdminBadge.textContent = "엑셀 준비됨";
        } else {
          attRoleAdminBadge.className = "att-role-badge is-ok";
          attRoleAdminBadge.textContent = "✓ 완료";
        }
      }
    }

    function renderEmployeeView(summary) {
      const kimEntry = summary.perEmp.find((x) => x.emp.id === "kim");
      if (!kimEntry) return;
      const { emp: kim, workDays, totalHours } = kimEntry;

      attEmpSubTabBtns.forEach((btn) => {
        const active = btn.dataset.empTab === attState.empSubTab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      if (attEmpTodayPane) attEmpTodayPane.hidden = attState.empSubTab !== "today";
      if (attEmpCalendarPane) attEmpCalendarPane.hidden = attState.empSubTab !== "calendar";

      if (attEmpCalTabBadge) {
        if (attState.kimReserved) {
          attEmpCalTabBadge.className = "att-subtab-indicator is-count";
          attEmpCalTabBadge.textContent = "예약 1";
          attEmpCalTabBadge.removeAttribute("aria-hidden");
        } else {
          attEmpCalTabBadge.className = "att-subtab-indicator is-dot";
          attEmpCalTabBadge.textContent = "";
          attEmpCalTabBadge.setAttribute("aria-hidden", "true");
        }
      }

      if (attEmpMonthChip) {
        attEmpMonthChip.textContent = `11월 누적 ${workDays}일 · ${formatHours(totalHours)}h`;
      }

      if (attCheckinBox) {
        const isChecked = attState.kimChecked && kim.days[25] === "1";
        attCheckinBox.classList.toggle("is-pending", !isChecked);
        attCheckinBox.classList.toggle("is-checked", isChecked);
        if (!isChecked) {
          const btnLabel =
            attState.busy && attState.busyLabel
              ? attState.busyLabel
              : "오늘 출근 체크하기";
          attCheckinBox.innerHTML = `
            <div class="att-checkin-top">
              <span class="att-checkin-title">오늘 출근 미체크</span>
              <span class="att-pill att-pill--amber">출근 전</span>
            </div>
            <button type="button" class="btn btn-blue att-checkin-primary-btn" id="btnAttCheckinToday" ${attState.busy ? "disabled" : ""}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="7.2" stroke="currentColor" stroke-width="1.6"/>
                <path d="M5.7 9.2l2.1 2.1 4.5-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>${btnLabel}</span>
            </button>
            <p class="att-checkin-helper">체크 완료 후에는 기록 보호를 위해 직원 임의 수정이 잠깁니다.</p>
          `;
        } else {
          attCheckinBox.innerHTML = `
            <div class="att-checkin-top">
              <span class="att-checkin-title">✓ 출근 완료</span>
              <span class="att-checkin-time">${kim.todayTime || "08:54:12"}</span>
            </div>
            <div class="att-lock-bar">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="3" y="7" width="10" height="7" rx="1.8" stroke="currentColor" stroke-width="1.5"/>
                <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>직원 임의 수정 잠금</span>
            </div>
            <p class="att-checkin-sub">잘못 누른 경우 관리자 전용 달력에서 보정합니다.</p>
          `;
        }
      }

      if (attInlineHandoffCard) {
        attInlineHandoffCard.hidden = !attState.kimChecked;
        if (attInlineHandoffTime) {
          attInlineHandoffTime.textContent = kim.todayTime || "08:54:12";
        }
        if (attInlineHandoffText) {
          attInlineHandoffText.textContent = `관리자 화면에 ${summary.todayChecked}/${summary.totalCount}로 실시간 반영되었습니다.`;
        }
      }

      if (attEmpSideDynamic) {
        if (!attState.kimChecked) {
          attEmpSideDynamic.innerHTML = `
            <ul class="att-side-checklist">
              <li class="is-emphasis">
                <span class="att-side-step-num">1</span>
                <span>왼쪽 앱에서 <strong>[오늘 출근 체크하기]</strong>를 눌러보세요</span>
              </li>
              <li>
                <span class="att-side-step-num">2</span>
                <span>완료 후 관리자 PC 웹 화면으로 넘어가 실시간 반영을 확인합니다</span>
              </li>
            </ul>
            <button type="button" class="att-side-quiet-link" data-switch-att-role="admin">
              관리자 화면부터 먼저 보시겠어요? →
            </button>
          `;
        } else {
          attEmpSideDynamic.innerHTML = `
            <div class="att-side-handoff-box">
              <div class="att-side-handoff-top">
                <span class="att-side-handoff-badge">● 관리자 화면에 실시간 반영됨</span>
                <span class="att-checkin-time">${kim.todayTime || "08:54:12"}</span>
              </div>
              <p class="att-side-handoff-copy">
                오늘 출근 인원이 <strong>11/12 → ${summary.todayChecked}/${summary.totalCount}</strong>로 갱신되고, 초 단위 변경 이력에 기록되었습니다.
              </p>
            </div>
            <button type="button" class="btn btn-blue att-side-primary-btn" data-switch-att-role="admin" data-flash-emp="kim">
              관리자 화면으로 넘어가기 →
            </button>
            ${
              !attState.kimReserved
                ? `<button type="button" class="btn btn-white btn-sm att-side-sub-btn" data-switch-emp-subtab="calendar">결근 예약·오류 차단도 체험하기</button>`
                : `<div class="att-side-res-done">✓ 11/26~27 결근 예약까지 반영됨</div>`
            }
          `;
        }
      }

      // Sub-Tab 2: Future Absence Reservation Card
      if (attEmpFutureResCard) {
        attEmpFutureResCard.classList.toggle("is-registered", attState.kimReserved);
        if (!attState.kimReserved) {
          attEmpFutureResCard.innerHTML = `
            <div class="att-future-res-top">
              <span class="att-future-res-label">예정된 결근 일정</span>
              <span class="att-pill att-pill--lock">등록 전</span>
            </div>
            <div class="att-future-res-schedule">2026-11-26(목) ~ 11-27(금) · 개인 연차 사용</div>
            <button type="button" class="btn btn-soft-blue btn-sm att-future-reg-btn" id="btnAttRegisterRes">
              11/26~27 결근 예약 등록
            </button>
          `;
        } else {
          attEmpFutureResCard.innerHTML = `
            <div class="att-future-res-top">
              <span class="att-pill att-pill--ok">✓ 11/26~27 결근 예약 등록됨 (관리자 표·변경 이력 반영)</span>
            </div>
            <div class="att-future-res-actions">
              <span class="att-future-res-schedule">2026-11-26(목) ~ 11-27(금) · 개인 연차 사용</span>
              <button type="button" class="att-future-cancel-btn" id="btnAttCancelRes">예약 취소</button>
            </div>
          `;
        }
      }

      // 4 Error Guard Alert Box
      if (attErrorAlertBoxCal) {
        attErrorAlertBoxCal.hidden = attState.errorStepIdx < 0;
        attErrorAlertBoxCal.innerHTML =
          attState.errorStepIdx >= 0
            ? `<strong>차단됨 · ${ATT_ERROR_GUARD_STEPS[attState.errorStepIdx].title}</strong>${ATT_ERROR_GUARD_STEPS[attState.errorStepIdx].msg}`
            : "";
      }

      // Past Lock Toast (11/12)
      if (attPastToast) {
        attPastToast.hidden = !attState.pastToastVisible;
        attPastToast.textContent = attState.pastToastVisible
          ? "지난 날짜의 결근 예약은 기록 보호를 위해 삭제할 수 없습니다."
          : "";
      }

      // Personal Calendar Grid (Nov 2026: Nov 1 = Sun)
      if (attPersonalCal) {
        const dowHtml = ATT_DOW_KO.map((d, i) => {
          const cls = i === 0 ? "is-sun" : i === 6 ? "is-sat" : "";
          return `<div class="att-cal-dow ${cls}">${d}</div>`;
        }).join("");
        const cells = [];
        for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
          const dow = (d - 1) % 7;
          const code = kim.days[d] || "";
          const cls = ["att-cal-day"];
          let dot = "";
          if (d === 25) cls.push("is-today");
          if (code === "1") {
            cls.push("is-work");
            dot = `<i class="att-dot-ok"></i>`;
          } else if (code === "2" && d >= 26) {
            cls.push("is-res");
            dot = `<i class="att-dot-amb"></i>`;
          } else if (code === "2") {
            cls.push("is-abs");
            dot = `<i class="att-dot-red"></i>`;
          } else if (dow === 0 || dow === 6) {
            cls.push("is-wknd");
          }
          cells.push(`<div class="${cls.join(" ")}"><span>${d}</span>${dot}</div>`);
        }
        attPersonalCal.innerHTML = dowHtml + cells.join("");
      }

      if (attPersonalCalSum) {
        attPersonalCalSum.innerHTML = `<span>2026년 11월 본인 합산</span><strong>총 ${workDays}일 · ${formatHours(totalHours)}시간</strong>`;
      }
    }

    function renderAdminDashboard(summary) {
      if (attSyncBadge) {
        attSyncBadge.classList.toggle("is-fresh-sync", attState.lastKimSync);
        attSyncBadge.textContent = attState.lastKimSync
          ? "● 방금 김민수 반영"
          : "● 실시간 연동 중";
      }

      attAdminSubTabBtns.forEach((btn) => {
        const active = btn.dataset.adminTab === attState.adminSubTab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      if (attAdminLivePane) attAdminLivePane.hidden = attState.adminSubTab !== "live";
      if (attAdminExcelPane) attAdminExcelPane.hidden = attState.adminSubTab !== "excel";

      // 4 KPIs (strictly dynamic from computeAttSummary)
      if (attKpiToday) attKpiToday.textContent = `${summary.todayChecked}/${summary.totalCount}`;
      if (attKpiCardToday) {
        attKpiCardToday.classList.toggle("is-ok", summary.todayChecked === summary.totalCount);
      }
      if (attKpiPending) {
        attKpiPending.textContent =
          summary.pendingCorrections > 0 ? `${summary.pendingCorrections}건` : "0건 (완료)";
      }
      if (attKpiCardPending) {
        attKpiCardPending.classList.toggle("is-warn", summary.pendingCorrections > 0);
        attKpiCardPending.classList.toggle("is-blue", summary.pendingCorrections === 0);
      }
      if (attKpiDays) attKpiDays.textContent = `${summary.totalWorkDays}일`;
      if (attKpiHours) attKpiHours.textContent = `${formatHours(summary.totalHours)}시간`;

      // Context-Matched Single Action Banner (Live Sub-Tab only; hidden on Excel Sub-Tab)
      if (attAdminActionBanner) {
        if (attState.adminSubTab === "excel") {
          attAdminActionBanner.hidden = true;
          attAdminActionBanner.innerHTML = "";
        } else {
          attAdminActionBanner.hidden = false;
          if (!attState.leeCorrected && attState.kimChecked) {
            attAdminActionBanner.innerHTML = `
              <div class="att-admin-banner-copy">
                <span>김민수 출근이 실시간 반영되었습니다. 이제 오기입 1건을 보정해 보세요.</span>
              </div>
              <button type="button" class="btn btn-blue btn-sm" id="btnAttBannerFixLee">
                이서연 11/24 달력 보정하기
              </button>
            `;
          } else if (!attState.leeCorrected && !attState.kimChecked) {
            attAdminActionBanner.innerHTML = `
              <div class="att-admin-banner-copy">
                <span>이서연 11/24 오기입 보정을 바로 체험할 수 있습니다.</span>
                <button type="button" class="att-banner-quiet-link" data-switch-att-role="employee">
                  김민수 출근 체크 먼저 보기 ←
                </button>
              </div>
              <button type="button" class="btn btn-blue btn-sm" id="btnAttBannerFixLee">
                이서연 11/24 달력 보정하기
              </button>
            `;
          } else {
            const uncheckedHint = !attState.kimChecked
              ? `<button type="button" class="att-banner-quiet-link" data-switch-att-role="employee">김민수 미체크 출근도 체험하기 ←</button>`
              : "";
            attAdminActionBanner.innerHTML = `
              <div class="att-admin-banner-copy">
                <span>11월 출결 보정이 완료되었습니다. 전 직원 월별 근무일지 엑셀을 확인해 보세요.</span>
                ${uncheckedHint}
              </div>
              <button type="button" class="btn btn-blue btn-sm" id="btnAttBannerGoExcel">
                월별 근무일지 엑셀 보기 →
              </button>
            `;
          }
        }
      }

      if (btnAttToggleCalc) {
        btnAttToggleCalc.setAttribute("aria-pressed", String(attState.parkToggled));
        btnAttToggleCalc.textContent = attState.parkToggled
          ? "박도현 7.0h 적용 중 (8.0h로 원복)"
          : "박도현 8.0h → 7.0h 자동계산 테스트";
      }

      // Admin Live Table Rows (12 assigned employees; quiet outline button for Lee)
      if (attAdminTableBody) {
        attAdminTableBody.innerHTML = summary.perEmp
          .map(({ emp, workDays, totalHours }) => {
            const isTodayChecked = emp.days[25] === "1";
            const statusPill = isTodayChecked
              ? `<span class="att-pill att-pill--ok">출근 ${emp.todayTime.slice(0, 5)}</span>`
              : `<span class="att-pill att-pill--amber">미체크</span>`;
            const extraTag = emp.correctedDay
              ? ` <span class="att-pill att-pill--blue">11/${emp.correctedDay} 보정 완료</span>`
              : emp.pendingCorrectionDay
                ? ` <span class="att-pill att-pill--danger">11/${emp.pendingCorrectionDay} 오기입</span>`
                : emp.id === "kim" && attState.kimReserved
                  ? ` <span class="att-pill att-pill--amber">11/26~27 예약</span>`
                  : emp.futureNote
                    ? ` <span class="att-pill att-pill--amber">${emp.futureNote}</span>`
                    : "";

            let actionHtml = `<span class="att-fix-muted">정상</span>`;
            if (emp.pendingCorrectionDay) {
              actionHtml = `<button type="button" class="att-fix-btn" data-open-cal-modal="${emp.id}">달력 보정</button>`;
            } else if (emp.correctedDay) {
              actionHtml = `<span class="att-fix-done">보정 완료</span>`;
            } else if (emp.id === "kim" && !isTodayChecked) {
              actionHtml = `<button type="button" class="att-emp-jump-btn" data-switch-att-role="employee">출근 체험 →</button>`;
            }

            const rowCls = attState.flashEmpId === emp.id ? ' class="att-row-flash"' : "";
            const schedCls =
              emp.id === "park" && attState.parkToggled
                ? "att-sched-cell is-toggled"
                : "att-sched-cell";

            return `
              <tr${rowCls}>
                <td class="att-emp-cell"><strong>${emp.name}</strong><span>${emp.branch}</span></td>
                <td class="${schedCls}">${emp.schedule}<strong>1일 ${emp.dailyHours.toFixed(1)}h</strong></td>
                <td>
                  <div class="att-status-cell">
                    <div>${statusPill}${extraTag}</div>
                    <span class="att-cum-text">${workDays}일 · ${formatHours(totalHours)}h</span>
                  </div>
                </td>
                <td class="att-col-action">${actionHtml}</td>
              </tr>
            `;
          })
          .join("");
      }

      if (attAdminTableFoot) {
        attAdminTableFoot.innerHTML = `
          <tr>
            <td colspan="2">전체 ${summary.totalCount}명 합계 (결근·예약 ${summary.totalAbsDays}일)</td>
            <td colspan="2" style="text-align:right;">${summary.totalWorkDays}일 · ${formatHours(summary.totalHours)}시간</td>
          </tr>
        `;
      }

      // Audit Log Feed
      if (attLogFeed) {
        attLogFeed.innerHTML = attState.logs
          .map((item) => {
            const pillCls =
              item.tone === "blue"
                ? "att-pill--blue"
                : item.tone === "amber"
                  ? "att-pill--amber"
                  : item.tone === "danger"
                    ? "att-pill--danger"
                    : "att-pill--ok";
            return `
              <li class="att-log-item${item.fresh ? " is-fresh" : ""}">
                <div class="att-log-item-top">
                  <span class="att-log-actor-group">
                    <span class="att-log-actor">${item.actor}</span>
                    <span class="att-pill ${pillCls}">${item.badge}</span>
                  </span>
                  <span class="att-log-ts">${item.ts}</span>
                </div>
                <span class="att-log-detail">${item.detail}</span>
              </li>
            `;
          })
          .join("");
      }

      renderExcelMatrix(summary);
    }

    function renderExcelMatrix(summary) {
      if (!attExcelHead || !attExcelBody || !attExcelFoot) return;

      const dayHeaders = [];
      for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
        const dowIdx = (d - 1) % 7;
        const wk = dowIdx === 0 || dowIdx === 6 ? " att-day-wknd" : "";
        dayHeaders.push(`<th class="att-day-col${wk}">${d}(${ATT_DOW_KO[dowIdx]})</th>`);
      }

      attExcelHead.innerHTML = `
        <tr>
          <th class="att-sticky-col-1">직원명</th>
          <th class="att-sticky-col-2">1일(h)</th>
          ${dayHeaders.join("")}
          <th class="att-sum-col">근무일수</th>
          <th class="att-sum-col">총 시간</th>
        </tr>
      `;

      attExcelBody.innerHTML = summary.perEmp
        .map(({ emp, workDays, totalHours }) => {
          const dayCells = [];
          for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
            const dowIdx = (d - 1) % 7;
            const wk = dowIdx === 0 || dowIdx === 6 ? " att-day-wknd" : "";
            const code = emp.days[d] || "";
            let inner = "";
            if (code === "1") {
              const isKimNew = emp.id === "kim" && d === 25 && attState.kimChecked;
              const isLeeFix = emp.id === "lee" && d === 24 && emp.correctedDay === 24;
              const extra = isLeeFix ? " att-cell-fix" : isKimNew ? " att-cell-hi" : "";
              inner = `<span class="att-cell-1${extra}">1</span>`;
            } else if (code === "2") {
              const isKimRes = emp.id === "kim" && (d === 26 || d === 27) && attState.kimReserved;
              const extra = isKimRes ? " att-cell-hi" : "";
              inner = `<span class="att-cell-2${extra}">2</span>`;
            }
            dayCells.push(`<td class="att-day-col${wk}">${inner}</td>`);
          }
          return `
            <tr>
              <td class="att-sticky-col-1">${emp.name}</td>
              <td class="att-sticky-col-2">${emp.dailyHours.toFixed(1)}</td>
              ${dayCells.join("")}
              <td class="att-sum-col">${workDays}일</td>
              <td class="att-sum-col">${formatHours(totalHours)}h</td>
            </tr>
          `;
        })
        .join("");

      attExcelFoot.innerHTML = `
        <tr>
          <td class="att-sticky-col-1">합계</td>
          <td class="att-sticky-col-2">${summary.totalCount}명</td>
          <td colspan="${ATT_DAYS_IN_MONTH}" style="text-align:left; padding-left:10px;">
            1일~30일 출결표 자동 집계 완료 (출근 ${summary.totalWorkDays}일 · 결근/예약 ${summary.totalAbsDays}일)
          </td>
          <td class="att-sum-col">${summary.totalWorkDays}일</td>
          <td class="att-sum-col">${formatHours(summary.totalHours)}h</td>
        </tr>
      `;

      if (attPostExportConsult) {
        attPostExportConsult.hidden = !attState.excelVisited;
      }
    }

    function renderModalCalendar() {
      if (!attModalCal) return;
      const lee = getEmpById("lee");
      const isFixed = Boolean(lee && lee.correctedDay === 24);
      const dowHtml = ATT_DOW_KO.map((d, i) => {
        const cls = i === 0 ? "is-sun" : i === 6 ? "is-sat" : "";
        return `<div class="att-cal-dow ${cls}">${d}</div>`;
      }).join("");
      const cells = [];
      for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
        const dow = (d - 1) % 7;
        const cls = ["att-mcal-cell"];
        if (d === 24) {
          cls.push("is-target");
          if (isFixed) cls.push("is-fixed");
        } else if (lee && lee.days[d] === "1") {
          cls.push("is-ok");
        } else if (dow === 0 || dow === 6) {
          cls.push("is-wknd");
        }
        cells.push(`<div class="${cls.join(" ")}">${d}</div>`);
      }
      attModalCal.innerHTML = dowHtml + cells.join("");

      if (btnModalStatus1 && btnModalStatus2) {
        const sel1 = attState.modalSelectedCode === "1";
        btnModalStatus1.classList.toggle("is-selected", sel1);
        btnModalStatus1.setAttribute("aria-pressed", String(sel1));
        btnModalStatus2.classList.toggle("is-selected", !sel1);
        btnModalStatus2.setAttribute("aria-pressed", String(!sel1));
      }
      if (btnSaveAttCorrection) {
        btnSaveAttCorrection.disabled = attState.busy || attState.modalSelectedCode !== "1";
        btnSaveAttCorrection.textContent = attState.busy
          ? "관리자 보정 및 이력 기록 중..."
          : attState.modalSelectedCode === "1"
            ? "1(출근)으로 보정 저장 및 이력 기록"
            : "1(출근)을 선택해 보정해 주세요";
      }
    }

    function renderAttAll() {
      const summary = computeAttSummary(attState);
      renderRoleBar();
      renderEmployeeView(summary);
      renderAdminDashboard(summary);
      if (attCalendarModal && !attCalendarModal.hidden) {
        renderModalCalendar();
      }
    }

    // =========================================================
    // INDEPENDENT ACTIONS (ZERO FORCED STAGE LOCKING)
    // =========================================================
    function switchAttRole(nextRole, flashEmpId = "") {
      if (nextRole !== "employee" && nextRole !== "admin") return;
      const hadUnread = attState.adminUnreadSync;
      attState.activeRole = nextRole;

      if (nextRole === "admin") {
        if (hadUnread) {
          attState.adminUnreadSync = false;
          attState.lastKimSync = true;
          if (!flashEmpId) flashEmpId = "kim";
        }
        if (attState.adminSubTab === "excel") {
          attState.excelVisited = true;
        }
      }

      if (flashEmpId) {
        attState.flashEmpId = flashEmpId;
      }

      renderAttAll();

      if (nextRole === "admin" && attState.adminSubTab === "excel") {
        alignExcelToTotals();
      }

      if (flashEmpId) {
        scheduleAttTimer(() => {
          attState.flashEmpId = "";
        }, 950);
      }
    }

    function openAdminExcelSubTab() {
      attState.activeRole = "admin";
      attState.adminSubTab = "excel";
      attState.adminUnreadSync = false;
      attState.excelVisited = true;
      renderAttAll();
      alignExcelToTotals();
    }

    function finalizeKimCheckin() {
      cancelAttAnimations();
      const appliedTs = pushAuditLog({
        ts: "2026-11-25 08:54:12",
        actor: "김민수",
        badge: "출근 체크",
        tone: "ok",
        detail: "성수물류 출근 완료 · 임의 수정 잠금 (성수 2창고 오전 입고 검수)",
      });
      const kim = getEmpById("kim");
      if (kim) {
        kim.days[25] = "1";
        kim.todayTime = appliedTs.slice(11);
      }
      attState.kimChecked = true;
      attState.adminUnreadSync = true;
      attState.lastKimSync = true;
      attState.flashEmpId = "kim";
      renderAttAll();
      scheduleAttTimer(() => {
        attState.flashEmpId = "";
      }, 950);
    }

    function handleKimCheckin() {
      if (attState.busy || attState.kimChecked) return;
      if (attTourIndex !== -1) closeAttTour(true, false);

      if (isAttReducedMotion()) {
        finalizeKimCheckin();
        return;
      }

      cancelAttAnimations();
      attState.busy = true;
      attState.busyLabel = "출근 기록·잠금 처리 중...";
      renderAttAll();

      scheduleAttTimer(() => {
        finalizeKimCheckin();
      }, 360);
    }

    function handleRegisterFutureRes() {
      if (attState.kimReserved) return;
      const kim = getEmpById("kim");
      if (kim) {
        kim.days[26] = "2";
        kim.days[27] = "2";
      }
      attState.kimReserved = true;
      attState.adminUnreadSync = true;
      attState.lastKimSync = true;
      attState.flashEmpId = "kim";
      pushAuditLog({
        ts: "2026-11-25 08:55:18",
        actor: "김민수",
        badge: "결근 예약",
        tone: "amber",
        detail: "11/26~11/27 (개인 연차 사용) · 입력 오류 검증 통과",
      });
      renderAttAll();
      scheduleAttTimer(() => {
        attState.flashEmpId = "";
      }, 950);
    }

    function handleCancelFutureRes() {
      if (!attState.kimReserved) return;
      const kim = getEmpById("kim");
      if (kim) {
        delete kim.days[26];
        delete kim.days[27];
      }
      attState.kimReserved = false;
      attState.adminUnreadSync = true;
      attState.lastKimSync = true;
      attState.flashEmpId = "kim";
      pushAuditLog({
        ts: "2026-11-25 08:56:04",
        actor: "김민수",
        badge: "예약 취소",
        tone: "blue",
        detail: "11/26~11/27 예정 결근 예약 취소 · 출결표 원복",
      });
      renderAttAll();
      scheduleAttTimer(() => {
        attState.flashEmpId = "";
      }, 950);
    }

    function getAttTriggerSelector(el) {
      if (!el) return "";
      if (el.id) return `#${el.id}`;
      if (el.dataset && el.dataset.openCalModal) {
        return `[data-open-cal-modal="${el.dataset.openCalModal}"]`;
      }
      return "";
    }

    function openAttCalendarModal(triggerEl) {
      if (!attCalendarModal || attState.leeCorrected) return;
      if (attTourIndex !== -1) closeAttTour(true, false);

      const sourceEl =
        triggerEl || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      attModalPrevFocus = sourceEl;
      attModalPrevSelector = getAttTriggerSelector(sourceEl);
      attState.modalSelectedCode = "1";

      if (attState.activeRole !== "admin" || attState.adminSubTab !== "live") {
        attState.activeRole = "admin";
        attState.adminSubTab = "live";
        attState.adminUnreadSync = false;
        renderAttAll();
      }

      attCalendarModal.hidden = false;
      document.body.classList.add("is-modal-open");
      renderModalCalendar();
      requestAnimationFrame(() => {
        if (btnSaveAttCorrection) btnSaveAttCorrection.focus({ preventScroll: true });
      });
    }

    closeAttCalendarModal = function dismissAttModal(restoreFocus = true) {
      if (!attCalendarModal || attCalendarModal.hidden) return;
      attCalendarModal.hidden = true;
      document.body.classList.remove("is-modal-open");
      if (restoreFocus) {
        let target = null;
        if (
          attModalPrevFocus &&
          attModalPrevFocus.isConnected &&
          attModalPrevFocus.offsetParent !== null
        ) {
          target = attModalPrevFocus;
        } else if (attModalPrevSelector) {
          const queried = document.querySelector(attModalPrevSelector);
          if (queried && queried.offsetParent !== null) {
            target = queried;
          }
        }
        if (!target) {
          const bannerBtn = document.getElementById("btnAttBannerGoExcel") || document.getElementById("btnAttBannerFixLee");
          if (bannerBtn && bannerBtn.offsetParent !== null) target = bannerBtn;
        }
        if (target && typeof target.focus === "function") {
          target.focus({ preventScroll: true });
        }
      }
      attModalPrevFocus = null;
      attModalPrevSelector = "";
    };

    function finalizeLeeCorrection() {
      cancelAttAnimations();
      const lee = getEmpById("lee");
      if (lee) {
        lee.days[24] = "1";
        lee.pendingCorrectionDay = null;
        lee.correctedDay = 24;
      }
      attState.leeCorrected = true;
      attState.lastKimSync = false;
      attState.flashEmpId = "lee";
      attState.activeRole = "admin";
      attState.adminSubTab = "live";
      pushAuditLog({
        ts: "2026-11-25 09:02:35",
        actor: "관리자 → 이서연",
        badge: "달력 보정",
        tone: "blue",
        detail: "11/24 결근(2) → 출근(1) · 정상 출근 확인 후 관리자 보정",
      });
      closeAttCalendarModal(false);
      renderAttAll();
      requestAnimationFrame(() => {
        const nextBtn = document.getElementById("btnAttBannerGoExcel");
        if (nextBtn && nextBtn.offsetParent !== null) {
          nextBtn.focus({ preventScroll: true });
        }
      });
      scheduleAttTimer(() => {
        attState.flashEmpId = "";
      }, 950);
    }

    function handleAttSaveCorrection() {
      if (attState.busy || attState.modalSelectedCode !== "1" || attState.leeCorrected) return;
      if (isAttReducedMotion()) {
        finalizeLeeCorrection();
        return;
      }
      cancelAttAnimations();
      attState.busy = true;
      renderModalCalendar();
      scheduleAttTimer(() => {
        finalizeLeeCorrection();
      }, 500);
    }

    function resetAttDemo() {
      cancelAttAnimations();
      closeAttCalendarModal(false);
      if (btnAttDownloadXlsx) {
        btnAttDownloadXlsx.textContent = ATT_XLSX_BTN_DEFAULT_LABEL;
      }
      attState = createInitialAttState();
      renderAttAll();
    }

    // =========================================================
    // PURE-JS VALID .XLSX (STORE-ZIP + OOXML) BUILDER (0 LIBS)
    // =========================================================
    const CRC32_TABLE = (() => {
      const table = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
          c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[i] = c >>> 0;
      }
      return table;
    })();

    function crc32Bytes(bytes) {
      let crc = 0xffffffff;
      for (let i = 0; i < bytes.length; i++) {
        crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
      }
      return (crc ^ 0xffffffff) >>> 0;
    }

    function escapeXml(str) {
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
    }

    function colIndexToName(idx) {
      let n = idx + 1;
      let s = "";
      while (n > 0) {
        const rem = (n - 1) % 26;
        s = String.fromCharCode(65 + rem) + s;
        n = Math.floor((n - 1) / 26);
      }
      return s;
    }

    function buildZipStore(entries) {
      const enc = new TextEncoder();
      const localParts = [];
      const centralParts = [];
      let offset = 0;

      entries.forEach(({ name, content }) => {
        const nameBytes = enc.encode(name);
        const dataBytes = content instanceof Uint8Array ? content : enc.encode(content);
        const crc = crc32Bytes(dataBytes);
        const size = dataBytes.length;

        const lh = new ArrayBuffer(30 + nameBytes.length);
        const lv = new DataView(lh);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0x5d79, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, size, true);
        lv.setUint32(22, size, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        new Uint8Array(lh, 30).set(nameBytes);

        localParts.push(new Uint8Array(lh), dataBytes);

        const ch = new ArrayBuffer(46 + nameBytes.length);
        const cv = new DataView(ch);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0x5d79, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, size, true);
        cv.setUint32(24, size, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        new Uint8Array(ch, 46).set(nameBytes);

        centralParts.push(new Uint8Array(ch));
        offset += 30 + nameBytes.length + size;
      });

      const cdSize = centralParts.reduce((acc, p) => acc + p.length, 0);
      const eocd = new ArrayBuffer(22);
      const ev = new DataView(eocd);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(4, 0, true);
      ev.setUint16(6, 0, true);
      ev.setUint16(8, entries.length, true);
      ev.setUint16(10, entries.length, true);
      ev.setUint32(12, cdSize, true);
      ev.setUint32(16, offset, true);
      ev.setUint16(20, 0, true);

      const totalLen = offset + cdSize + 22;
      const out = new Uint8Array(totalLen);
      let cursor = 0;
      localParts.forEach((p) => {
        out.set(p, cursor);
        cursor += p.length;
      });
      centralParts.forEach((p) => {
        out.set(p, cursor);
        cursor += p.length;
      });
      out.set(new Uint8Array(eocd), cursor);
      return out;
    }

    function buildAttendanceXlsxBytes(state) {
      const summary = computeAttSummary(state);
      const rowsXml = [];

      function cellStr(rowIdx, colIdx, val, styleId = 0) {
        const ref = `${colIndexToName(colIdx)}${rowIdx}`;
        const sAttr = styleId ? ` s="${styleId}"` : "";
        return `<c r="${ref}" t="inlineStr"${sAttr}><is><t>${escapeXml(val)}</t></is></c>`;
      }

      function cellNum(rowIdx, colIdx, num, styleId = 0) {
        const ref = `${colIndexToName(colIdx)}${rowIdx}`;
        const sAttr = styleId ? ` s="${styleId}"` : "";
        return `<c r="${ref}"${sAttr}><v>${num}</v></c>`;
      }

      // Row 1: Title
      rowsXml.push(
        `<row r="1">${cellStr(1, 0, "L사 월별 근무일지 (2026년 11월 · 1:출근 / 2:결근)", 1)}</row>`
      );

      // Row 2: Header
      const headers = ["이름", "지점", "배정시간", "1일근무(h)"];
      for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
        headers.push(`${d}(${ATT_DOW_KO[(d - 1) % 7]})`);
      }
      headers.push("근무일수", "총근무시간(h)");
      rowsXml.push(
        `<row r="2">${headers.map((h, ci) => cellStr(2, ci, h, 2)).join("")}</row>`
      );

      // Rows 3..14: 12 Employees
      summary.perEmp.forEach(({ emp, workDays, totalHours }, idx) => {
        const r = idx + 3;
        const cells = [
          cellStr(r, 0, emp.name, 0),
          cellStr(r, 1, emp.branch, 0),
          cellStr(r, 2, emp.schedule, 0),
          cellNum(r, 3, emp.dailyHours, 3),
        ];
        for (let d = 1; d <= ATT_DAYS_IN_MONTH; d++) {
          const code = emp.days[d];
          if (code === "1" || code === "2") {
            cells.push(cellNum(r, 3 + d, Number(code), 0));
          }
        }
        cells.push(cellNum(r, 34, workDays, 0));
        cells.push(cellNum(r, 35, totalHours, 3));
        rowsXml.push(`<row r="${r}">${cells.join("")}</row>`);
      });

      // Row 15: Summary Total Row
      const sumRow = 15;
      rowsXml.push(
        `<row r="${sumRow}">${cellStr(sumRow, 0, "합계", 2)}${cellStr(sumRow, 1, `${summary.totalCount}명`, 2)}${cellNum(sumRow, 34, summary.totalWorkDays, 2)}${cellNum(sumRow, 35, summary.totalHours, 4)}</row>`
      );

      const colsXml =
        `<cols>` +
        `<col min="1" max="1" width="12" customWidth="1"/>` +
        `<col min="2" max="2" width="12" customWidth="1"/>` +
        `<col min="3" max="3" width="15" customWidth="1"/>` +
        `<col min="4" max="4" width="12" customWidth="1"/>` +
        `<col min="5" max="34" width="7" customWidth="1"/>` +
        `<col min="35" max="35" width="11" customWidth="1"/>` +
        `<col min="36" max="36" width="14" customWidth="1"/>` +
        `</cols>`;

      const sheetXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        colsXml +
        `<sheetData>${rowsXml.join("")}</sheetData>` +
        `</worksheet>`;

      const contentTypesXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        `</Types>`;

      const rootRelsXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
        `</Relationships>`;

      const workbookXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="2026년 11월 근무일지" sheetId="1" r:id="rId1"/></sheets>` +
        `</workbook>`;

      const wbRelsXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
        `</Relationships>`;

      const stylesXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>` +
        `<fonts count="2">` +
        `<font><sz val="10"/><name val="Pretendard"/></font>` +
        `<font><b/><sz val="10"/><name val="Pretendard"/></font>` +
        `</fonts>` +
        `<fills count="3">` +
        `<fill><patternFill patternType="none"/></fill>` +
        `<fill><patternFill patternType="gray125"/></fill>` +
        `<fill><patternFill patternType="solid"><fgColor rgb="FFEFF6FF"/></patternFill></fill>` +
        `</fills>` +
        `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
        `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
        `<cellXfs count="5">` +
        `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>` +
        `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>` +
        `<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>` +
        `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>` +
        `<xf numFmtId="164" fontId="1" fillId="2" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>` +
        `</cellXfs>` +
        `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>` +
        `<dxfs count="0"/>` +
        `</styleSheet>`;

      return buildZipStore([
        { name: "[Content_Types].xml", content: contentTypesXml },
        { name: "_rels/.rels", content: rootRelsXml },
        { name: "xl/workbook.xml", content: workbookXml },
        { name: "xl/_rels/workbook.xml.rels", content: wbRelsXml },
        { name: "xl/styles.xml", content: stylesXml },
        { name: "xl/worksheets/sheet1.xml", content: sheetXml },
      ]);
    }

    function downloadAttendanceXlsx() {
      attState.excelVisited = true;
      renderAttAll();

      const bytes = buildAttendanceXlsxBytes(attState);
      const blob = new Blob([bytes], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "근무일지_202611.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      if (btnAttDownloadXlsx) {
        if (attXlsxBtnTimer) {
          clearTimeout(attXlsxBtnTimer);
          attXlsxBtnTimer = null;
        }
        btnAttDownloadXlsx.textContent = "근무일지_202611.xlsx 저장됨 ✓";
        attXlsxBtnTimer = setTimeout(() => {
          btnAttDownloadXlsx.textContent = ATT_XLSX_BTN_DEFAULT_LABEL;
          attXlsxBtnTimer = null;
        }, 2200);
      }
    }

    // =========================================================
    // 2-STEP SPOTLIGHT TOUR (#attTourLayer — v2 Role-Separated Targets)
    // =========================================================
    const ATT_TOUR_STEPS = [
      {
        getTarget: () => {
          const checkinBtn = document.getElementById("btnAttCheckinToday");
          if (checkinBtn && checkinBtn.offsetParent !== null) {
            return checkinBtn;
          }
          return attPhoneFrame || attStageEmployee;
        },
        title: "1. 먼저 근무자 모바일 앱에서 출근 체크를 해보세요",
        desc: "타이핑 없이 버튼 한 번만 누르면 출근 기록과 임의 수정 잠금이 바로 완료됩니다.",
        nextLabel: "다음",
      },
      {
        getTarget: () => btnAttRoleAdmin || attRoleBar,
        title: "2. 상단 탭에서 관리자 PC 웹 화면으로 전환해 보세요",
        desc: "근무자 화면과 분리된 넓은 관리자 화면에서 실시간 출결표, 달력 보정, 월별 엑셀 추출까지 한 번에 체험할 수 있습니다.",
        nextLabel: "시작하기",
      },
    ];

    function markAttTourDone() {
      try {
        localStorage.setItem(ATT_TOUR_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }

    function positionAttTourStep() {
      if (attTourIndex < 0 || !attTourLayer || attTourLayer.hidden) return;
      const stepDef = ATT_TOUR_STEPS[attTourIndex];
      if (!stepDef) return;

      const margin = 16;
      const gap = 14;
      const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
      const vh = Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight);
      let target = stepDef.getTarget();
      let rect = target ? target.getBoundingClientRect() : null;

      if (!rect || rect.width === 0 || rect.height === 0) {
        const fallbackEl = attPhoneFrame || attRoleBar || attStagesWrap;
        if (fallbackEl) {
          target = fallbackEl;
          rect = target.getBoundingClientRect();
        }
      }

      const cardRect = attTourCard.getBoundingClientRect();
      const cardW = Math.min(cardRect.width || 340, vw - margin * 2);
      const cardH = cardRect.height || 195;

      if (!rect || rect.width === 0 || rect.height === 0) {
        attTourSpotlight.style.top = `${margin}px`;
        attTourSpotlight.style.left = `${margin}px`;
        attTourSpotlight.style.width = "0px";
        attTourSpotlight.style.height = "0px";
        attTourCard.style.top = `${Math.max(margin, Math.floor((vh - cardH) / 2))}px`;
        attTourCard.style.left = `${Math.max(margin, Math.floor((vw - cardW) / 2))}px`;
        return;
      }

      const pad = 8;
      const spotTop = Math.max(8, rect.top - pad);
      const spotLeft = Math.max(8, rect.left - pad);
      const spotWidth = Math.min(vw - 16, rect.width + pad * 2);
      const spotHeight = Math.min(vh - 16, rect.height + pad * 2);

      attTourSpotlight.style.top = `${spotTop}px`;
      attTourSpotlight.style.left = `${spotLeft}px`;
      attTourSpotlight.style.width = `${spotWidth}px`;
      attTourSpotlight.style.height = `${spotHeight}px`;

      let cardTop;
      let cardLeft;

      if (vw >= 920 && attTourIndex === 0) {
        cardLeft = spotLeft + spotWidth + gap;
        cardTop = Math.max(margin, spotTop - 16);
      } else {
        const spaceBelow = vh - (spotTop + spotHeight);
        if (spaceBelow >= cardH + gap + margin) {
          cardTop = spotTop + spotHeight + gap;
        } else if (spotTop >= cardH + gap + margin) {
          cardTop = spotTop - cardH - gap;
        } else {
          cardTop = margin + 62;
        }
        cardLeft = spotLeft;
      }

      cardTop = Math.max(margin, Math.floor(Math.min(cardTop, Math.max(margin, vh - Math.ceil(cardH) - margin))));
      cardLeft = Math.max(margin, Math.floor(Math.min(cardLeft, Math.max(margin, vw - Math.ceil(cardW) - margin))));

      attTourCard.style.top = `${cardTop}px`;
      attTourCard.style.left = `${cardLeft}px`;
    }

    function renderAttTourStep(idx) {
      if (!attTourLayer) return;
      attTourIndex = idx;
      const stepDef = ATT_TOUR_STEPS[idx];
      if (!stepDef) {
        closeAttTour(true);
        return;
      }
      attTourProgress.textContent = `${idx + 1} / ${ATT_TOUR_STEPS.length}`;
      attTourTitle.textContent = stepDef.title;
      attTourDesc.textContent = stepDef.desc;
      btnAttTourNext.textContent = stepDef.nextLabel;
      if (attTourDots) {
        [...attTourDots.children].forEach((dot, i) => {
          dot.classList.toggle("is-active", i === idx);
        });
      }
      attTourLayer.hidden = false;
      requestAnimationFrame(() => {
        positionAttTourStep();
        if (btnAttTourNext) btnAttTourNext.focus({ preventScroll: true });
      });
    }

    function startAttTour() {
      if (!viewDemoAttendance || viewDemoAttendance.hidden) return;
      cancelAttAnimations();
      closeAttCalendarModal(false);
      if (attTourIndex === -1 && document.activeElement instanceof HTMLElement) {
        attTourPrevFocus = document.activeElement;
      }
      if (attState.activeRole !== "employee" || attState.empSubTab !== "today") {
        attState.activeRole = "employee";
        attState.empSubTab = "today";
        renderAttAll();
      }
      renderAttTourStep(0);
    }

    closeAttTour = function dismissAttTour(persist = true, restoreFocus = true) {
      const wasOpen = attTourIndex !== -1 || (attTourLayer && !attTourLayer.hidden);
      attTourIndex = -1;
      if (attTourLayer) attTourLayer.hidden = true;
      if (persist) markAttTourDone();
      if (wasOpen && restoreFocus) {
        const visibleReplay = replayAttTourBtns.find(
          (el) => el.isConnected && el.offsetParent !== null
        );
        const fallback =
          (attTourPrevFocus &&
          attTourPrevFocus.isConnected &&
          attTourPrevFocus.offsetParent !== null
            ? attTourPrevFocus
            : visibleReplay) || attHeading;
        if (fallback && typeof fallback.focus === "function") {
          fallback.focus({ preventScroll: true });
        }
      }
      attTourPrevFocus = null;
    };

    // =========================================================
    // EVENT BINDINGS
    // =========================================================
    if (btnAttRoleEmp) {
      btnAttRoleEmp.addEventListener("click", () => switchAttRole("employee"));
    }

    if (btnAttRoleAdmin) {
      btnAttRoleAdmin.addEventListener("click", () => switchAttRole("admin"));
    }

    if (attRoleTablist) {
      attRoleTablist.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const nextRole = attState.activeRole === "employee" ? "admin" : "employee";
        switchAttRole(nextRole);
        const targetTab = nextRole === "employee" ? btnAttRoleEmp : btnAttRoleAdmin;
        if (targetTab) targetTab.focus({ preventScroll: true });
      });
    }

    if (btnAttResetGlobal) {
      btnAttResetGlobal.addEventListener("click", resetAttDemo);
    }

    attEmpSubTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        attState.empSubTab = btn.dataset.empTab || "today";
        renderAttAll();
      });
    });

    if (btnAttGoEmpCalTab) {
      btnAttGoEmpCalTab.addEventListener("click", () => {
        attState.empSubTab = "calendar";
        renderAttAll();
      });
    }

    if (btnAttInlineGoAdmin) {
      btnAttInlineGoAdmin.addEventListener("click", () => switchAttRole("admin", "kim"));
    }

    if (btnAttErrorDemoCal) {
      btnAttErrorDemoCal.addEventListener("click", () => {
        attState.errorStepIdx = (attState.errorStepIdx + 1) % ATT_ERROR_GUARD_STEPS.length;
        renderAttAll();
      });
    }

    // Delegated clicks inside View A & View B
    if (attStagesWrap) {
      attStagesWrap.addEventListener("click", (e) => {
        if (e.target.closest("#btnAttCheckinToday")) {
          handleKimCheckin();
          return;
        }

        if (e.target.closest("#btnAttRegisterRes")) {
          handleRegisterFutureRes();
          return;
        }

        if (e.target.closest("#btnAttCancelRes")) {
          handleCancelFutureRes();
          return;
        }

        const roleSwitchBtn = e.target.closest("[data-switch-att-role]");
        if (roleSwitchBtn) {
          const role = roleSwitchBtn.dataset.switchAttRole;
          const flashEmp = roleSwitchBtn.dataset.flashEmp || "";
          switchAttRole(role, flashEmp);
          return;
        }

        const subTabBtn = e.target.closest("[data-switch-emp-subtab]");
        if (subTabBtn) {
          attState.empSubTab = subTabBtn.dataset.switchEmpSubtab || "calendar";
          renderAttAll();
          return;
        }

        if (e.target.closest("[data-att-past-lock]")) {
          attState.empSubTab = "calendar";
          attState.pastToastVisible = true;
          renderAttAll();
          if (attPastToastTimer) clearTimeout(attPastToastTimer);
          attPastToastTimer = setTimeout(() => {
            attState.pastToastVisible = false;
            renderAttAll();
          }, 3200);
          return;
        }

        const calBtn = e.target.closest("[data-open-cal-modal]");
        if (calBtn) {
          openAttCalendarModal(calBtn);
          return;
        }

        const bannerFixBtn = e.target.closest("#btnAttBannerFixLee");
        if (bannerFixBtn) {
          openAttCalendarModal(bannerFixBtn);
          return;
        }

        if (e.target.closest("#btnAttBannerGoExcel")) {
          openAdminExcelSubTab();
        }
      });
    }

    attAdminSubTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextTab = btn.dataset.adminTab || "live";
        attState.adminSubTab = nextTab;
        if (nextTab === "excel") {
          attState.excelVisited = true;
        }
        renderAttAll();
        if (nextTab === "excel") {
          alignExcelToTotals();
        }
      });
    });

    if (btnAttToggleCalc) {
      btnAttToggleCalc.addEventListener("click", () => {
        const park = getEmpById("park");
        if (!park) return;
        attState.parkToggled = !attState.parkToggled;
        park.schedule = attState.parkToggled ? "08:30~16:30" : "08:30~17:30";
        park.dailyHours = attState.parkToggled ? 7.0 : 8.0;
        attState.lastKimSync = false;
        attState.flashEmpId = "park";
        pushAuditLog({
          ts: attState.parkToggled ? "2026-11-25 09:04:12" : "2026-11-25 09:04:29",
          actor: "관리자 → 박도현",
          badge: "근무시간 변경",
          tone: "blue",
          detail: attState.parkToggled
            ? "배정 08:30~16:30 (1일 8.0h → 7.0h) · 월 합계 자동 재계산"
            : "배정 08:30~17:30 (1일 7.0h → 8.0h) · 원래 근무시간 복원",
        });
        renderAttAll();
        scheduleAttTimer(() => {
          attState.flashEmpId = "";
        }, 900);
      });
    }

    if (btnAttDownloadXlsx) {
      btnAttDownloadXlsx.addEventListener("click", downloadAttendanceXlsx);
    }

    if (btnCloseAttCalendarModal) {
      btnCloseAttCalendarModal.addEventListener("click", () => closeAttCalendarModal(true));
    }

    if (attCalendarModal) {
      attCalendarModal.addEventListener("click", (e) => {
        if (e.target.closest("[data-att-modal-close]")) {
          closeAttCalendarModal(true);
        }
      });
    }

    [btnModalStatus1, btnModalStatus2].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        attState.modalSelectedCode = btn.dataset.modalCode || "1";
        renderModalCalendar();
      });
    });

    if (btnSaveAttCorrection) {
      btnSaveAttCorrection.addEventListener("click", handleAttSaveCorrection);
    }

    if (btnAttTourNext) {
      btnAttTourNext.addEventListener("click", () => {
        if (attTourIndex + 1 < ATT_TOUR_STEPS.length) {
          renderAttTourStep(attTourIndex + 1);
        } else {
          closeAttTour(true);
        }
      });
    }

    if (btnAttTourSkip) {
      btnAttTourSkip.addEventListener("click", () => closeAttTour(true));
    }

    if (attTourClickShield) {
      attTourClickShield.addEventListener("click", () => closeAttTour(true));
    }

    replayAttTourBtns.forEach((btn) => {
      btn.addEventListener("click", () => startAttTour());
    });

    window.addEventListener("keydown", (e) => {
      if (attTourIndex !== -1 && attTourLayer && !attTourLayer.hidden) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeAttTour(true);
        } else if (e.key === "Tab") {
          const focusables = [btnAttTourSkip, btnAttTourNext].filter(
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
          } else if (!attTourCard.contains(document.activeElement)) {
            e.preventDefault();
            first.focus({ preventScroll: true });
          }
        }
        return;
      }

      if (attCalendarModal && !attCalendarModal.hidden) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeAttCalendarModal(true);
        } else if (e.key === "Tab") {
          const focusables = Array.from(
            attCalendarModal.querySelectorAll(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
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
          } else if (!attCalendarModal.contains(document.activeElement)) {
            e.preventDefault();
            first.focus({ preventScroll: true });
          }
        }
      }
    });

    window.addEventListener("resize", positionAttTourStep);
    window.addEventListener("scroll", positionAttTourStep, { passive: true });

    renderAttAll();
  }

  initAttendanceExcelDemo();

  applyRoute(false);
})();
