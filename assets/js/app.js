/*
  Exposants JISAD: logo wall -> flyer -> download.
  Each exhibitor has its own address: index.html#/<id>
*/
(function () {
  "use strict";

  const T = {
    count: (shown, total) =>
      shown === total
        ? `${total} ${total > 1 ? "exposants" : "exposant"}`
        : `${shown} sur ${total} exposants`,
    seeFlyer: "Voir le flyer de",
    preparing: "Préparation du flyer",
    download: "Télécharger le flyer",
    done: "Flyer téléchargé",
    pageTitle: "Exposants JISAD · Téléchargez votre flyer",
    flyerTitle: (nom) => `${nom} · Flyer JISAD`,
    flyerAlt: (nom) => `Flyer JISAD de ${nom}`,
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    viewList: $("view-list"), viewFlyer: $("view-flyer"),
    grid: $("grid"), count: $("count"), empty: $("empty"), emptyQ: $("empty-q"), emptyReset: $("empty-reset"),
    q: $("q"), qClear: $("q-clear"),
    back: $("back"), frame: $("flyer-frame"),
    title: $("flyer-title"), cat: $("flyer-cat"), desc: $("flyer-desc"),
    download: $("download"), downloadLabel: $("download-label"), share: $("share"),
    error: $("flyer-error"), retry: $("retry"),
  };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- data ---------- */

  const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const slugify = (s) => fold(s).replace(/&/g, " et ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  const seen = new Set();
  const exposants = (window.JISAD_EXPOSANTS || [])
    .filter((e) => e && e.nom)
    .map((e) => {
      let id = slugify(e.id || e.nom) || "exposant";
      while (seen.has(id)) id += "-2";
      seen.add(id);
      return { ...e, id, _search: fold([e.nom, e.categorie, e.stand].join(" ")) };
    })
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }));
  const byId = new Map(exposants.map((e) => [e.id, e]));

  /* ---------- flyer cache ---------- */

  const flyers = new Map();
  function getFlyer(ex) {
    if (!flyers.has(ex.id)) {
      const p = window.JisadFlyer.render(ex);
      p.catch(() => flyers.delete(ex.id));
      flyers.set(ex.id, p);
    }
    return flyers.get(ex.id);
  }

  /* ---------- logo wall ---------- */

  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function tileHTML(ex, i) {
    return `
      <li style="--i:${Math.min(i, 14)}">
        <a class="tile" href="#/${ex.id}" data-id="${ex.id}">
          <span class="tile-logo">
            <img src="${esc(ex.logo)}" alt="" loading="${i < 12 ? "eager" : "lazy"}" decoding="async">
          </span>
          <span class="tile-text">
            <span class="sr-only">${T.seeFlyer} </span>
            <span class="tile-name">${esc(ex.nom)}</span>
            ${ex.categorie ? `<span class="tile-cat">${esc(ex.categorie)}</span>` : ""}
          </span>
        </a>
      </li>`;
  }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  }

  // A missing logo file shows the company's initials instead of a broken image.
  els.grid.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const tile = img.closest(".tile");
    const ex = tile && byId.get(tile.dataset.id);
    const span = document.createElement("span");
    span.className = "tile-initials";
    span.textContent = ex ? initials(ex.nom) : "";
    img.replaceWith(span);
  }, true);

  function renderGrid() {
    const q = fold(els.q.value);
    const list = q ? exposants.filter((e) => e._search.includes(q)) : exposants;
    els.grid.innerHTML = list.map(tileHTML).join("");
    els.count.textContent = T.count(list.length, exposants.length);
    els.empty.hidden = list.length > 0;
    els.count.hidden = list.length === 0;
    els.emptyQ.textContent = `« ${els.q.value.trim()} »`;
    els.qClear.hidden = !els.q.value;
    return list;
  }

  const tileFor = (id) => els.grid.querySelector(`.tile[data-id="${CSS.escape(id)}"]`);

  /* ---------- flyer view ---------- */

  let openId = null;
  let listScroll = 0;
  let cameFromList = false;
  let doneTimer = 0;

  function setDownload(state, flyer) {
    const a = els.download;
    a.classList.remove("is-loading", "is-ready", "is-done");
    a.classList.add("is-" + state);
    if (state === "loading") {
      a.setAttribute("aria-disabled", "true");
      a.removeAttribute("download");
      a.setAttribute("href", "#");
      els.downloadLabel.textContent = T.preparing;
    } else {
      a.removeAttribute("aria-disabled");
      if (flyer) {
        a.href = flyer.url;
        a.download = `JISAD-flyer-${openId}.png`;
      }
      els.downloadLabel.textContent = state === "done" ? T.done : T.download;
    }
  }

  function fillFlyer(ex) {
    openId = ex.id;
    els.title.textContent = ex.nom;
    els.cat.textContent = ex.categorie || "";
    els.cat.hidden = !ex.categorie;
    els.desc.textContent = ex.description || "";
    els.desc.hidden = !ex.description;
    els.error.hidden = true;
    els.share.hidden = true;
    clearTimeout(doneTimer);
    document.title = T.flyerTitle(ex.nom);

    const old = els.frame.querySelector(".flyer-img");
    if (old) old.remove();
    els.frame.classList.remove("is-ready");
    els.frame.setAttribute("aria-busy", "true");
    setDownload("loading");

    getFlyer(ex).then((flyer) => {
      if (openId !== ex.id) return;
      const img = new Image();
      img.className = "flyer-img";
      img.alt = T.flyerAlt(ex.nom);
      img.width = flyer.width;
      img.height = flyer.height;
      const reveal = () => {
        if (openId !== ex.id) return;
        els.frame.classList.add("is-ready");
        els.frame.setAttribute("aria-busy", "false");
      };
      img.addEventListener("load", reveal, { once: true });
      img.addEventListener("error", reveal, { once: true });
      img.src = flyer.url;
      els.frame.prepend(img);
      if (img.complete && img.naturalWidth) reveal();
      setDownload("ready", flyer);
      offerShare(ex, flyer);
    }).catch((err) => {
      if (openId !== ex.id) return;
      els.frame.setAttribute("aria-busy", "false");
      els.error.hidden = false;
      els.download.setAttribute("aria-disabled", "true");
      els.download.classList.remove("is-loading");
      els.downloadLabel.textContent = T.download;
      if (location.protocol === "file:") {
        console.warn("[JISAD] Les flyers ne peuvent pas être générés depuis un fichier local. Servez le dossier avec un serveur web (voir README).", err);
      } else {
        console.error("[JISAD] Erreur de génération du flyer", err);
      }
    });
  }

  function offerShare(ex, flyer) {
    if (!navigator.canShare) return;
    const file = new File([flyer.blob], `JISAD-flyer-${ex.id}.png`, { type: "image/png" });
    if (!navigator.canShare({ files: [file] })) return;
    els.share.hidden = false;
    els.share.onclick = () => {
      navigator.share({ files: [file], title: T.flyerTitle(ex.nom) }).catch(() => {});
    };
  }

  /* ---------- routing ---------- */

  const currentId = () => {
    const m = location.hash.match(/^#\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  };

  function show(id) {
    const ex = id ? byId.get(id) : null;
    if (ex) {
      if (!els.viewList.hidden) listScroll = window.scrollY;
      els.viewList.hidden = true;
      els.viewFlyer.hidden = false;
      fillFlyer(ex);
      const top = els.viewFlyer.getBoundingClientRect().top + window.scrollY - 12;
      window.scrollTo(0, window.innerWidth < 760 ? top : 0);
    } else {
      els.viewFlyer.hidden = true;
      els.viewList.hidden = false;
      document.title = T.pageTitle;
      window.scrollTo(0, listScroll);
      openId = null;
    }
  }

  function clearNames() {
    document.querySelectorAll("[style*='view-transition-name']").forEach((n) => n.style.removeProperty("view-transition-name"));
  }

  function route() {
    const id = currentId();
    if (id && !byId.has(id)) { history.replaceState(null, "", "#/"); return route(); }
    const prev = openId;
    const opening = Boolean(id);
    const focusAfter = () => {
      if (opening) els.title.focus({ preventScroll: true });
      else if (prev) { const t = tileFor(prev); if (t) t.focus({ preventScroll: true }); }
    };

    if (!document.startViewTransition || reduceMotion.matches || (opening && id === prev)) {
      show(id);
      focusAfter();
      return;
    }

    clearNames();
    if (opening) { const t = tileFor(id); if (t) t.querySelector(".tile-logo").style.viewTransitionName = "flyer"; }
    else if (prev) els.frame.style.viewTransitionName = "flyer";

    const vt = document.startViewTransition(() => {
      clearNames();
      show(id);
      if (opening) els.frame.style.viewTransitionName = "flyer";
      else if (prev) { const t = tileFor(prev); if (t) t.querySelector(".tile-logo").style.viewTransitionName = "flyer"; }
    });
    vt.finished.finally(() => { clearNames(); focusAfter(); });
  }

  function goBack() {
    if (cameFromList) history.back();
    else location.hash = "#/";
  }

  /* ---------- events ---------- */

  els.grid.addEventListener("click", (e) => {
    if (e.target.closest(".tile")) cameFromList = true;
  });

  // Start drawing the flyer as soon as a finger or pointer comes near a logo.
  const prefetch = (e) => {
    const t = e.target.closest && e.target.closest(".tile");
    if (t && byId.has(t.dataset.id)) getFlyer(byId.get(t.dataset.id));
  };
  els.grid.addEventListener("pointerenter", prefetch, true);
  els.grid.addEventListener("pointerdown", prefetch);
  els.grid.addEventListener("focusin", prefetch);

  els.q.addEventListener("input", renderGrid);
  els.q.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const first = els.grid.querySelector(".tile");
    if (first && els.grid.children.length === 1) { cameFromList = true; location.hash = first.getAttribute("href"); }
  });
  els.qClear.addEventListener("click", () => { els.q.value = ""; renderGrid(); els.q.focus(); });
  els.emptyReset.addEventListener("click", () => { els.q.value = ""; renderGrid(); els.q.focus(); });

  els.back.addEventListener("click", (e) => { e.preventDefault(); goBack(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.viewFlyer.hidden) goBack();
  });

  els.download.addEventListener("click", (e) => {
    if (els.download.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    clearTimeout(doneTimer);
    setTimeout(() => setDownload("done"), 60);
    doneTimer = setTimeout(() => setDownload("ready"), 2800);
  });
  els.download.addEventListener("keydown", (e) => {
    if (e.key === " ") { e.preventDefault(); els.download.click(); }
  });

  els.retry.addEventListener("click", () => {
    const ex = byId.get(openId);
    if (ex) fillFlyer(ex);
  });

  window.addEventListener("hashchange", route);

  /* ---------- start ---------- */

  renderGrid();
  if (currentId()) route();
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  idle(() => window.JisadFlyer.preload());
})();
