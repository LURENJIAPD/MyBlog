/* 陆仁贾PD · 技术博客 — data loading and page rendering */

(function () {
  "use strict";

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[char]));

  const formatDate = (date) => {
    const parts = String(date).split("-");
    return parts.length === 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : date;
  };

  const formatDateCn = (date) => {
    const parts = String(date).split("-");
    if (parts.length !== 3) return date;
    return `${parts[0]} 年 ${Number(parts[1])} 月 ${Number(parts[2])} 日`;
  };

  const postUrl = (post) => `article.html?path=${encodeURIComponent(post.file)}`;

  let postsPromise = null;

  const getPosts = () => {
    if (!postsPromise) {
      postsPromise = fetch("posts/posts.json", { cache: "no-store" }).then((response) =>
        response.json()
      );
    }
    return postsPromise;
  };

  const sortedPosts = (posts) =>
    [...posts].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const dateParts = (date) => {
    const [year, month, day] = String(date).split("-");
    return { year, month, day };
  };

  function leadMarkup(post) {
    return `<a class="blog-lead" href="${postUrl(post)}" style="--accent:${escapeHtml(post.accent || "#5ce1e6")}">
      <div class="blog-cover">
        <span class="blog-cover-glyph" aria-hidden="true">${escapeHtml(post.cover || "</>")}</span>
        <span class="blog-cover-index">01</span>
      </div>
      <div class="blog-lead-copy">
        <p class="blog-entry-meta">
          <span>${formatDate(post.date)}</span>
          <span class="dot">·</span>
          <span>${escapeHtml(post.reading || 5)} 分钟</span>
        </p>
        <h3>${escapeHtml(post.title)}</h3>
        <p class="blog-entry-meta"><span class="blog-read">阅读全文 →</span></p>
      </div>
    </a>`;
  }

  function entryMarkup(post) {
    const { year, month, day } = dateParts(post.date);
    return `<a class="blog-entry" href="${postUrl(post)}">
      <div class="blog-date">
        <b>${escapeHtml(day)}</b>
        <span>${escapeHtml(month)}</span>
        <i>${escapeHtml(year)}</i>
      </div>
      <div class="blog-entry-body">
        <h3>${escapeHtml(post.title)}</h3>
        <p class="blog-entry-meta"><span>${formatDate(post.date)}</span><span class="dot">·</span><span>${escapeHtml(post.reading || 5)} 分钟</span></p>
      </div>
      <span class="blog-entry-arrow" aria-hidden="true">→</span>
    </a>`;
  }

  function setPostCount(posts) {
    document.querySelectorAll("[data-post-count]").forEach((el) => {
      el.textContent = String(posts.length).padStart(2, "0");
    });
  }

  /* ---------- home ---------- */
  async function initHome() {
    const latest = document.querySelector("[data-latest-post]");
    const recent = document.querySelector("[data-recent-posts]");
    const posts = sortedPosts(await getPosts());

    setPostCount(posts);
    latest.innerHTML = leadMarkup(posts[0]);
    recent.innerHTML = posts
      .slice(1, 5)
      .map((post) => entryMarkup(post))
      .join("");
  }

  /* ---------- archive page ---------- */
  async function initPostsPage() {
    const list = document.querySelector("[data-archive-list]");
    const search = document.querySelector("[data-global-search]");
    const reset = document.querySelector("[data-archive-reset]");

    const params = new URLSearchParams(window.location.search);
    const state = {
      q: params.get("q") || "",
      folder: params.get("folder") || "",
    };
    const posts = sortedPosts(await getPosts());
    const folderName = (folder) => folder.split("/").filter(Boolean).pop();
    const rootPosts = posts.filter((post) => !post.folder);

    setPostCount(posts);
    search.value = state.q;

    const folders = new Map();
    posts.forEach((post) => {
      if (!post.folder) return;
      const current = folders.get(post.folder) || { name: folderName(post.folder), count: 0 };
      current.count += 1;
      folders.set(post.folder, current);
    });

    const syncUrl = () => {
      const url = new URL(window.location.href);
      if (state.folder) url.searchParams.set("folder", state.folder);
      else url.searchParams.delete("folder");
      if (state.q) url.searchParams.set("q", state.q);
      else url.searchParams.delete("q");
      window.history.replaceState(null, "", url);
    };

    const itemMarkup = (post) => `
      <a class="archive-item" href="${postUrl(post)}">
        <time class="archive-date" datetime="${escapeHtml(post.date)}">${formatDate(post.date)}</time>
        <div class="archive-main">
          <h3>${escapeHtml(post.title)}</h3>
        </div>
      </a>`;

    const folderHead = (name, note = "") => `
      <div class="archive-folder-head">
        <a class="archive-back" href="posts.html">← 全部文件夹</a>
        <h2 class="archive-folder">${escapeHtml(name)}</h2>
        ${note ? `<span class="archive-folder-note">${escapeHtml(note)}</span>` : ""}
      </div>`;

    const renderRoot = () => {
      const cards = [...folders.entries()]
        .sort((a, b) => a[1].name.localeCompare(b[1].name, "zh-CN"))
        .map(
          ([key, item]) => `
            <a class="archive-folder-card" href="posts.html?folder=${encodeURIComponent(key)}">
              <span class="archive-folder-icon" aria-hidden="true">▸</span>
              <span class="archive-folder-name">${escapeHtml(item.name)}</span>
            </a>`
        )
        .join("");

      let html = cards ? `<div class="archive-folder-grid">${cards}</div>` : "";
      if (rootPosts.length) {
        html += `<h2 class="archive-folder">根目录</h2>${rootPosts.map(itemMarkup).join("")}`;
      }

      list.innerHTML = html;
    };

    const update = () => {
      const q = state.q.trim().toLowerCase();

      if (!state.folder && !q) {
        renderRoot();
      } else {
        let filtered = posts;
        if (state.folder) {
          filtered = filtered.filter((post) => post.folder === state.folder);
        }
        if (q) {
          filtered = filtered.filter((post) =>
            [post.title, post.folder].join(" ").toLowerCase().includes(q)
          );
        }

        const heading = q
          ? folderHead(state.folder ? folderName(state.folder) : "搜索结果", `搜索 “${state.q}”`)
          : folderHead(folderName(state.folder));

        list.innerHTML = `${heading}${filtered.map(itemMarkup).join("")}`;
      }

      reset.hidden = !state.folder && !state.q;
      syncUrl();
    };

    let timer = null;
    search.addEventListener("input", () => {
      state.q = search.value;
      window.clearTimeout(timer);
      timer = window.setTimeout(update, 120);
    });

    reset.addEventListener("click", () => {
      state.folder = "";
      state.q = "";
      search.value = "";
      update();
    });

    update();
  }

  /* ---------- article page ---------- */
  async function initArticlePage() {
    const body = document.querySelector("[data-article-body]");
    const title = document.querySelector("[data-article-title]");
    const meta = document.querySelector("[data-article-meta]");
    const crumb = document.querySelector("[data-article-crumb]");
    const toc = document.querySelector("[data-toc]");
    const tocPanel = document.querySelector("[data-toc-panel]");
    const prev = document.querySelector("[data-article-prev]");
    const next = document.querySelector("[data-article-next]");
    const progress = document.querySelector("[data-read-progress]");

    const posts = sortedPosts(await getPosts());
    setPostCount(posts);

    const params = new URLSearchParams(window.location.search);
    const pathParam = params.get("path") || "";
    const slugParam = params.get("post") || "";
    let index = pathParam ? posts.findIndex((post) => post.file === pathParam) : -1;

    if (index === -1 && slugParam) {
      index = posts.findIndex((post) => post.slug === slugParam);
    }
    if (index === -1) index = 0;

    const post = posts[index];

    if (params.get("path") !== post.file || params.has("post")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("post");
      url.searchParams.set("path", post.file);
      window.history.replaceState(null, "", url);
    }

    document.title = `${post.title} · 陆仁贾PD`;

    title.textContent = post.title;
    crumb.textContent = post.title;
    meta.innerHTML = `
      <span>${formatDate(post.date)}</span>
      <span class="dot">·</span>
      <span>${escapeHtml(post.reading || 5)} 分钟阅读</span>
      <span class="dot">·</span>
      <span>陆仁贾PD</span>`;

    const markdown = await (
      await fetch(`posts/${post.file}`, { cache: "no-store" })
    ).text();
    body.innerHTML = `<div class="article-content">${window.Markdown.render(markdown)}</div>`;

    /* heading anchors + table of contents */
    const headings = Array.from(body.querySelectorAll("h2, h3"));
    const tocLinks = [];

    headings.forEach((heading, i) => {
      if (!heading.id) heading.id = `section-${i + 1}`;
      const level = heading.tagName === "H2" ? "toc-main" : "toc-sub";
      tocLinks.push(
        `<li><a class="${level}" href="#${heading.id}">${escapeHtml(heading.textContent)}</a></li>`
      );
    });

    if (tocLinks.length) {
      toc.innerHTML = tocLinks.join("");
    } else {
      tocPanel.hidden = true;
    }

    /* copy buttons */
    body.querySelectorAll("[data-copy-code]").forEach((button) => {
      button.addEventListener("click", () => {
        const code = button.closest(".code-block").querySelector("pre code");
        const original = button.textContent;

        navigator.clipboard.writeText(code.innerText);
        button.textContent = "已复制";

        window.setTimeout(() => {
          button.textContent = original;
        }, 1500);
      });
    });

    /* previous / next */
    const older = posts[index + 1];
    const newer = posts[index - 1];

    if (older) {
      prev.href = postUrl(older);
      prev.querySelector("strong").textContent = older.title;
      prev.hidden = false;
    } else {
      prev.hidden = true;
    }

    if (newer) {
      next.href = postUrl(newer);
      next.querySelector("strong").textContent = newer.title;
      next.hidden = false;
    } else {
      next.hidden = true;
    }

    /* reading progress */
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      progress.style.width = `${ratio * 100}%`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  /* ---------- about ---------- */
  async function initAboutPage() {
    const body = document.querySelector("[data-about-body]");
    const markdown = await (
      await fetch("pages/about.md", { cache: "no-store" })
    ).text();
    body.innerHTML = window.Markdown.render(markdown);
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "home") initHome();
    if (page === "posts") initPostsPage();
    if (page === "article") initArticlePage();
    if (page === "about") initAboutPage();
  });
})();
