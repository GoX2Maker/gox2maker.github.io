(() => {
  const params = new URLSearchParams(window.location.search);
  const initialMode = ["web", "soomgo", "card"].includes(params.get("mode"))
    ? params.get("mode")
    : "web";
  const isExport = params.get("export") === "1";
  const isPreview =
    params.get("preview") === "1" ||
    (!isExport && (initialMode === "soomgo" || initialMode === "card"));

  const body = document.body;
  const modeButtons = document.querySelectorAll("[data-set-mode]");

  function applyMode(mode, pushUrl = false) {
    body.dataset.mode = mode;
    if (isExport) body.dataset.export = "1";
    if (isPreview) body.dataset.preview = "1";
    modeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setMode === mode));
    });
    if (pushUrl) {
      const next = new URL(window.location.href);
      next.searchParams.set("mode", mode);
      next.searchParams.set("preview", "1");
      next.searchParams.delete("export");
      window.history.replaceState({}, "", next.toString());
    }
  }

  applyMode(initialMode, false);

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyMode(btn.dataset.setMode, true));
  });

  // Conservative, realistic ROI estimator (~65% repeatable-work reduction; 35% kept for judgment/review)
  const countEl = document.getElementById("reportCount");
  const minEl = document.getElementById("minutesPerReport");
  const countOut = document.getElementById("reportCountOut");
  const minOut = document.getElementById("minutesPerReportOut");
  const monthlyOut = document.getElementById("monthlyHours");
  const yearlyOut = document.getElementById("yearlyDays");

  function updateRoi() {
    if (!countEl || !minEl) return;
    const count = Number(countEl.value);
    const mins = Number(minEl.value);
    const savedMinsPerReport = Math.max(5, Math.round(mins * 0.65));
    const monthlyHours = Math.round((count * savedMinsPerReport) / 60);
    const yearlyDays = Math.round(((count * savedMinsPerReport) / 60 * 12) / 8);

    countOut.textContent = `${count}건`;
    minOut.textContent = `${mins}분`;
    monthlyOut.textContent = `약 ${monthlyHours}시간`;
    yearlyOut.textContent = `약 ${yearlyDays}일`;
  }

  if (countEl && minEl) {
    countEl.addEventListener("input", updateRoi);
    minEl.addEventListener("input", updateRoi);
    updateRoi();
  }

  // FAQ accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const open = item.dataset.open === "true";
      item.dataset.open = String(!open);
      btn.setAttribute("aria-expanded", String(!open));
    });
  });
})();
