
/*
 * 表現の自由 - メイン処理
 * Supabase動画投稿申請対応版
 */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const videoGrid = document.getElementById("videoGrid");
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const sectionTitle = document.getElementById("sectionTitle");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");

  let videos = [...(window.VISION_VIDEOS || [])];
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
    if (modal) modal.classList.add("hidden");

    const anyOpen = modalIds.some((modalId) => {
      const item = document.getElementById(modalId);
      return item && !item.classList.contains("hidden");
    });

    if (!anyOpen) document.body.style.overflow = "";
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

    if (currentPage === "popular" || currentPage === "new") {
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
      creator.textContent = video.creator || "投稿者";

      const views = document.createElement("p");
      views.textContent = video.views || "再生回数未設定";

      const category = document.createElement("span");
      category.className = "video-tag";
      category.textContent = video.category || "その他";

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

    emptyState.classList.toggle("hidden", filtered.length !== 0);
  }

  function openVideo(id) {
    const video = videos.find((item) => item.id === id);
    if (!video) return;

    document.getElementById("videoModalTitle").textContent = video.title;
    document.getElementById("modalCategory").textContent = video.category;
    document.getElementById("modalDescription").textContent =
      video.description || "動画の説明はありません。";
    document.getElementById("modalMeta").textContent =
      `${video.creator || "投稿者"} ・ ${video.views || "再生回数未設定"}`;

    const preview = document.getElementById("videoPreview");
    preview.className = `video-preview theme-${video.theme || "purple"}`;
    preview.innerHTML = "";

    const symbol = document.createElement("span");
    symbol.textContent = "▶";

    const message = document.createElement("p");
    message.textContent = "公開動画の再生機能は次の開発段階で接続します。";

    preview.append(symbol, message);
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

    if (activeButton) activeButton.classList.add("active");

    renderVideos();

    document.querySelector(".content-section")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function setCategory(category) {
    currentCategory = category;
    currentPage = "home";

    sectionTitle.textContent = category === "すべて"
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

    document.querySelector(".content-section")?.scrollIntoView({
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
    if (event.key === "Enter") searchVideos();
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

    if (!modal) return;

    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(id);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") modalIds.forEach(closeModal);
  });

  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VisionAuth?.setMode(button.dataset.authMode);
    });
  });

  document.getElementById("authForm").addEventListener("submit", (event) => {
    window.VisionAuth?.submit(event);
  });

  /*
   * Supabaseへの動画申請
   */

  const uploadForm = document.getElementById("uploadForm");
  const uploadMessage = document.getElementById("uploadMessage");
  const uploadButton = uploadForm.querySelector('[type="submit"]');

  function setUploadMessage(message, isError = false) {
    uploadMessage.textContent = message;
    uploadMessage.style.color = isError ? "#ff8585" : "";
  }

  function safeFileName(name) {
    return name
      .normalize("NFKC")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-100) || "video";
  }

  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const client = window.supabaseClient;

    if (!client) {
      setUploadMessage("接続エラーです。ページを再読み込みしてください。", true);
      return;
    }

    const {
      data: sessionData,
      error: sessionError
    } = await client.auth.getSession();

    if (sessionError || !sessionData.session) {
      setUploadMessage("動画を申請するには、先にログインしてください。", true);
      showModal("loginModal");
      return;
    }

    const user = sessionData.session.user;
    const file = document.getElementById("videoFile").files[0];
    const title = document.getElementById("videoTitle").value.trim();
    const category = document.getElementById("videoCategory").value;
    const description = document.getElementById("videoDescription").value.trim();
    const rightsType = document.getElementById("videoRights").value;
    const rightsOwner = document.getElementById("rightsOwner").value.trim();
    const agreement = document.getElementById("rightsAgreement").checked;

    if (!file || !file.type.startsWith("video/")) {
      setUploadMessage("動画ファイルを選択してください。", true);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setUploadMessage("ファイルサイズは50MB以下にしてください。", true);
      return;
    }

    if (!title || !category || !description || !rightsType || !rightsOwner) {
      setUploadMessage("入力内容をすべて確認してください。", true);
      return;
    }

    if (!agreement) {
      setUploadMessage("権利確認のチェックをしてください。", true);
      return;
    }

    const videoType = window.VisionShorts?.getSelectedType?.() || "normal";

    if (videoType === "short") {
      const durationCheck =
        await window.VisionShorts?.checkSelectedDuration?.();

      if (!durationCheck?.valid) {
        setUploadMessage(
          durationCheck?.message || "ショート動画の長さを確認できません。",
          true
        );
        return;
      }
    }

    uploadButton.disabled = true;
    uploadButton.textContent = "アップロード中...";
    setUploadMessage("動画を非公開ストレージに保存しています...");

    let uploadedPath = null;

    try {
      const uniqueName = crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const storagePath =
        `${user.id}/${uniqueName}-${safeFileName(file.name)}`;

      const { error: storageError } = await client.storage
        .from("video-files")
        .upload(storagePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type
        });

      if (storageError) throw storageError;

      uploadedPath = storagePath;

      setUploadMessage("申請情報を保存しています...");

      const { error: insertError } = await client
        .from("video_submissions")
        .insert({
          user_id: user.id,
          title,
          description,
          category,
          video_type: videoType,
          source_type: "upload",
          storage_path: storagePath,
          external_url: null,
          rights_owner: `${rightsType}：${rightsOwner}`,
          rights_permission: true,
          status: "pending"
        });

      if (insertError) throw insertError;

      setUploadMessage(
        "申請が完了しました。審査が終わるまで動画は公開されません。"
      );

      showToast("動画の投稿申請を受け付けました。");

      uploadForm.reset();
      window.VisionShorts?.resetDuration?.();

      window.setTimeout(() => {
        closeModal("uploadModal");
      }, 1800);

    } catch (error) {
      console.error("動画申請エラー:", error);

      if (uploadedPath) {
        const { error: cleanupError } = await client.storage
          .from("video-files")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.error("保存ファイルの後片付けに失敗:", cleanupError);
        }
      }

      const message = error?.message || "";

      if (message.includes("row-level security")) {
        setUploadMessage(
          "保存権限がありません。SupabaseのRLS設定を確認してください。",
          true
        );
      } else if (message.includes("Bucket not found")) {
        setUploadMessage(
          "動画保存先 video-files が見つかりません。Storage設定を確認してください。",
          true
        );
      } else {
        setUploadMessage(
          "申請に失敗しました。入力内容やSupabaseの設定を確認してください。",
          true
        );
      }
    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = "審査を申請する";
    }
  });

  renderVideos();
});
