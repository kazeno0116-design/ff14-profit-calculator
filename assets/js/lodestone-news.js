
(() => {
  const viewport = document.querySelector("#newsCarousel .news-viewport");
  const dotsWrap = document.querySelector("#newsCarousel .news-dots");
  const prev = document.getElementById("newsPrev");
  const next = document.getElementById("newsNext");
  const carousel = document.getElementById("newsCarousel");
  const updated = document.getElementById("newsUpdatedAt");
  if (!viewport || !dotsWrap || !prev || !next || !carousel) return;

  let slides = [];
  let dots = [];
  let current = 0;
  let timer = null;
  const pause = document.getElementById("newsPause");
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));

  function refreshRefs() {
    slides = [...viewport.querySelectorAll(".news-slide")];
    dots = [...dotsWrap.querySelectorAll(".news-dot")];
  }

  function show(index) {
    if (!slides.length) return;
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === current));
  }

  function start() {
    window.clearInterval(timer);
    if (pause) pause.textContent = paused ? "自動切替を再開" : "自動切替を停止";
    if (paused || slides.length < 2 || viewport.matches(":hover, :focus-within")) return;
    timer = window.setInterval(() => show(current + 1), 9000);
  }

  function bind() {
    prev.onclick = () => { show(current - 1); start(); };
    next.onclick = () => { show(current + 1); start(); };
    dots.forEach((d, i) => d.onclick = () => { show(i); start(); });
    if (pause) pause.onclick = () => { paused = !paused; start(); };
    viewport.onmouseenter = viewport.onfocusin = () => window.clearInterval(timer);
    viewport.onmouseleave = start;
    viewport.onfocusout = () => setTimeout(start, 0);
    start();
  }

  function render(data) {
    if (!data || !Array.isArray(data.items) || !data.items.length) return;
    viewport.innerHTML = data.items.map((n, i) => `
      <article class="news-slide ${i===0 ? "is-active" : ""}" data-index="${i}">
        <div class="news-meta">
          <time class="news-date">${esc(n.date || "更新")}</time>
          <span class="news-badge">${esc(n.badge || "INFO")}</span>
        </div>
        <h4 class="news-slide-title">${esc(n.title)}</h4>
        <p class="news-summary">${esc(n.summary || "公式Lodestoneで詳細を確認できます。")}</p>
        <a class="news-readmore" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">公式で続きを読む →</a>
      </article>
    `).join("");
    // Lodestone sometimes provides the title again in place of a summary.
    viewport.querySelectorAll(".news-summary").forEach((node,i) => {
      const title = data.items[i].title || "";
      if (data.items[i].summary && title.includes(node.textContent.trim())) node.remove();
    });
    dotsWrap.innerHTML = data.items.map((_, i) =>
      `<button class="news-dot ${i===0 ? "is-active" : ""}" type="button" data-slide="${i}" aria-label="${i+1}件目"></button>`
    ).join("");
    if (updated) {
      updated.textContent = "";
      // updated_at advances when the saved news data changes, not on every check.
      const dt = typeof data.updated_at === "string" && data.updated_at.trim()
        ? new Date(data.updated_at) : null;
      if (dt && Number.isFinite(dt.getTime())) {
        updated.textContent = `データ更新日時 ${dt.toLocaleString("ja-JP", {timeZone:"Asia/Tokyo"})}（日本時間）`;
      }
    }
    current = 0;
    refreshRefs();
    bind();
  }

  refreshRefs();
  bind();

  fetch("./assets/data/lodestone-news.json", {cache:"no-store"})
    .then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then(render)
    .catch(err => console.warn("Lodestone news fallback is being used:", err));
})();
