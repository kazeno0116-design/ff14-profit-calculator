const menuButton = document.getElementById("menuButton");
const sidebar = document.getElementById("sidebar");
const brandToggle = document.getElementById("brandToggle");
const reopenSidebar = document.getElementById("reopenSidebar");

function isMobileLayout() {
  return window.matchMedia("(max-width: 1440px)").matches;
}
function setSidebarCollapsed(collapsed) {
  if (!sidebar || !brandToggle || !reopenSidebar) return;
  document.body.classList.toggle("sidebar-collapsed", collapsed);
  brandToggle.setAttribute("aria-expanded", String(!collapsed));
  reopenSidebar.setAttribute("aria-expanded", String(!collapsed));
  brandToggle.setAttribute("aria-label", collapsed ? "サイドバーを開く" : "サイドバーを閉じる");
  reopenSidebar.setAttribute("aria-label", collapsed ? "サイドバーを開く" : "サイドバーを閉じる");
}
function setMobileSidebarOpen(open) {
  document.body.classList.toggle("menu-open", open);
  menuButton?.setAttribute("aria-expanded", String(open));
  menuButton?.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
  reopenSidebar?.setAttribute("aria-expanded", String(open));
  reopenSidebar?.setAttribute("aria-label", open ? "サイドバーを閉じる" : "サイドバーを開く");
  brandToggle?.setAttribute("aria-expanded", String(open));
}

function closeMobileSidebar() {
  const returnFocus=document.body.classList.contains("menu-open")&&sidebar?.contains(document.activeElement);
  setMobileSidebarOpen(false);
  if(returnFocus)(window.matchMedia("(max-width: 980px)").matches?menuButton:reopenSidebar)?.focus({preventScroll:true});
}

brandToggle?.addEventListener("click", (event) => {
  if (isMobileLayout()) {
    event.preventDefault();
    event.stopPropagation();
    closeMobileSidebar();
    return;
  }
  setSidebarCollapsed(true);
});

reopenSidebar?.addEventListener("click", () => {
  if (isMobileLayout()) {
    setMobileSidebarOpen(!document.body.classList.contains("menu-open"));
    return;
  }
  setSidebarCollapsed(false);
});

menuButton?.addEventListener("click", () => {
  const open=!document.body.classList.contains("menu-open");
  setMobileSidebarOpen(open);
  if(open)brandToggle?.focus({preventScroll:true});
});

document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&document.body.classList.contains("menu-open"))closeMobileSidebar();
});

sidebar?.addEventListener("click", (event) => {
  if (event.target.closest("a") && isMobileLayout()) closeMobileSidebar();
});

window.addEventListener("resize", () => {
  if (isMobileLayout()) {
    document.body.classList.remove("sidebar-collapsed");
  } else {
    closeMobileSidebar();
  }
});

    const navLinks = [...document.querySelectorAll(".nav a")];

    navLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        navLinks.forEach((item) => item.classList.remove("is-selected"));
        link.classList.add("is-selected");

        const rect = link.getBoundingClientRect();
        const ripple = document.createElement("span");
        ripple.className = "nav-ripple";
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;
        link.appendChild(ripple);

        link.classList.remove("click-flash");
        void link.offsetWidth;
        link.classList.add("click-flash");

        window.setTimeout(() => ripple.remove(), 700);
        window.setTimeout(() => link.classList.remove("click-flash"), 600);
      });
    });

    document.addEventListener("click", (event) => {
      const clickedOutside =
        document.body.classList.contains("menu-open") &&
        sidebar && menuButton && !sidebar.contains(event.target) &&
        !menuButton.contains(event.target) &&
        !reopenSidebar?.contains(event.target);

      if (clickedOutside) {
        closeMobileSidebar();
      }
    });

function groupOlderSiteUpdates() {
  const list = document.querySelector("#site-updates .site-update-list");
  if (!list || list.querySelector(":scope > .site-update-history")) return;
  const older = [...list.querySelectorAll(":scope > .site-update-item")].slice(3);
  if (!older.length) return;

  const history = document.createElement("details");
  history.className = "site-update-history";
  const summary = document.createElement("summary");
  summary.textContent = "過去の更新を見る";
  const items = document.createElement("div");
  items.className = "site-update-history-items";
  items.append(...older);
  history.append(summary, items);
  list.append(history);
}

groupOlderSiteUpdates();
