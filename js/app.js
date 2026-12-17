
/*
 * 表現の自由 - メイン処理
 * 第1版：フロントエンド試作
 */

document.addEventListener("DOMContentLoaded", () => {
  const videos = window.VISION_VIDEOS || [];

  const videoGrid = document.getElementById("videoGrid");
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const sectionTitle = document.getElementById("sectionTitle");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");

  let currentCategory = "すべて";
  let currentPage = "home";
  let currentKeyword = "";

  const modalIds = [
    "videoModal",
    "loginModal",
    "uploadModal",
    "adminModal"
  ];

  function showModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove("hidden");
      document.body.style.overflow = "hidden";
    }
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add("hidden");
    }

    const anyOpen = modalIds.some((modalId) => {
      const item = document.getElementById(modalId);
      return item && !item.classList.contains("hidden");
    });

    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.remove("hidden");

    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toast.classList.add("hidden");
    }, 3500);
  }

  function getFilteredVideos() {
    let result = [...videos];

    if (currentCategory !== "すべて") {
      result = result.filter(
        (video) => video.category === currentCategory
      );
    }

    if (currentKeyword) {
      const keyword = currentKeyword.toLowerCase();

      result = result.filter((video) => {
        const searchable = [
          video.title,
          video.creator,
          video.category,
          video.description
        ].join(" ").toLowerCase();

        return searchable.includes(keyword);
      });
    }

    if (currentPage === "popular") {
      result.reverse();
    }

    if (currentPage === "new") {
      result.reverse();
    }

    return result;
  }

  function renderVideos() {
    const filtered = getFilteredVideos();

    videoGrid.innerHTML = "";

    filtered.forEach((video) => {
      const card = document.createElement("article");
      card.className = "video-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${video.title}を開く`);

      const thumb = document.createElement("div");
      thumb.className = `video-thumb theme-${video.theme || "purple"}`;

      const symbol = document.createElement("span");
      symbol.className = "thumb-symbol";
      symbol.textContent = video.symbol || "▶";

      const duration = document.createElement("span");
      duration.className = "video-duration";
      duration.textContent = video.duration || "";

      thumb.append(symbol, duration);

      const info = document.createElement("div");
      info.className = "video-info";

      const avatar = document.createElement("div");
      avatar.className = "creator-avatar";
      avatar.textContent = (video.creator || "V").slice(0, 1);

      const text = document.createElement("div");
      text.className = "video-text";

      const title = document.createElement("h3");
      title.textContent = video.title;

      const creator = document.createElement("p");
      creator.textContent = video.creator;

      const views = document.createElement("p");
      views.textContent = video.views || "再生回数未設定";

      const category = document.createElement("span");
      category.className = "video-tag";
      category.textContent = video.category;

      text.append(title, creator, views, category);
      info.append(avatar, text);
      card.append(thumb, info);

      card.addEventListener("click", () => openVideo(video.id));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openVideo(video.id);
        }
      });

      videoGrid.appendChild(card);
    });

    resultCount.textContent = `${filtered.length}件`;

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
    } else {
      emptyState.classList.add("hidden");
    }
  }

  function openVideo(id) {
    const video = videos.find((item) => item.id === id);
    if (!video) return;

    document.getElementById("videoModalTitle").textContent = video.title;
    document.getElementById("modalCategory").textContent = video.category;
    document.getElementById("modalDescription").textContent =
      video.description || "動画の説明はありません。";
    document.getElementById("modalMeta").textContent =
      `${video.creator} ・ ${video.views || "再生回数未設定"}`;

    const preview = document.getElementById("videoPreview");
    preview.className = `video-preview theme-${video.theme || "purple"}`;
    preview.innerHTML = "";

    const playSymbol = document.createElement("span");
    playSymbol.textContent = "▶";

    const message = document.createElement("p");
    message.textContent = "実際の動画再生機能は準備中です";

    preview.append(playSymbol, message);

    showModal("videoModal");
  }

  function setPage(page) {
    currentPage = page;
    currentKeyword = "";
    searchInput.value = "";
    currentCategory = "すべて";

    document.querySelectorAll(".side-link").forEach((button) => {
      button.classList.remove("active");
    });

    document.querySelectorAll(".chip").forEach((button) => {
      button.classList.toggle(
        "selected",
        button.dataset.category === "すべて"
      );
    });

    const titles = {
      home: "おすすめの動画",
      popular: "人気の動画",
      new: "新着動画"
    };

    if (page === "upload") {
      showModal("uploadModal");
      return;
    }

    if (page === "creator") {
      showToast("投稿者ページは準備中です。");
      return;
    }

    sectionTitle.textContent = titles[page] || "おすすめの動画";

    const activeButton = document.querySelector(
      `.side-link[data-page="${page}"]`
    );

    if (activeButton) {
      activeButton.classList.add("active");
    }

    renderVideos();

    document.querySelector(".content-section").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function setCategory(category) {
    currentCategory = category;
    currentPage = "home";

    sectionTitle.textContent =
      category === "すべて"
        ? "おすすめの動画"
        : `${category}の動画`;

    document.querySelectorAll(".chip").forEach((button) => {
      button.classList.toggle(
        "selected",
        button.dataset.category === category
      );
    });

    renderVideos();
  }

  function searchVideos() {
    currentKeyword = searchInput.value.trim();
    currentPage = "home";
    currentCategory = "すべて";
    sectionTitle.textContent = currentKeyword
      ? `「${currentKeyword}」の検索結果`
      : "おすすめの動画";

    document.querySelectorAll(".chip").forEach((button) => {
      button.classList.toggle(
        "selected",
        button.dataset.category === "すべて"
      );
    });

    renderVideos();
    document.querySelector(".content-section").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      setPage(button.dataset.page);
    });
  });

  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      setCategory(button.dataset.category);
    });
  });

  searchButton.addEventListener("click", searchVideos);

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      searchVideos();
    }
  });

  document.getElementById("loginOpenButton").addEventListener("click", () => {
    showModal("loginModal");
  });

  document.getElementById("uploadOpenButton").addEventListener("click", () => {
    showModal("uploadModal");
  });

  document.querySelectorAll("[data-close]").forEach((button) => {
    button.addEventListener("click", () => {
      closeModal(button.dataset.close);
    });
  });

  modalIds.forEach((id) => {
    const modal = document.getElementById(id);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal(id);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      modalIds.forEach(closeModal);
    }
  });

  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VisionAuth.setMode(button.dataset.authMode);
    });
  });

  document.getElementById("authForm").addEventListener("submit", (event) => {
    window.VisionAuth.submit(event);
  });

  document.getElementById("uploadForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const file = document.getElementById("videoFile").files[0];

    if (file && !file.type.startsWith("video/")) {
      document.getElementById("uploadMessage").textContent =
        "動画ファイルを選択してください。";
      return;
    }

    document.getElementById("uploadMessage").textContent =
      "画面の試作版です。申請データは保存・送信されていません。";

    showToast("投稿申請画面の確認ができました。実際の申請機能は未接続です。");
  });

  renderVideos();
});
