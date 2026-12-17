
/*
 * 表現の自由 - メイン処理
 * Supabase動画投稿申請・管理者審査対応版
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

  /* =========================================
     動画投稿申請
  ========================================= */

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

  /* =========================================
     管理者審査機能
  ========================================= */

  const adminModal = document.getElementById("adminModal");
  let adminButton = null;
  let adminLoading = false;

  function addAdminStyles() {
    if (document.getElementById("adminDynamicStyles")) return;

    const style = document.createElement("style");
    style.id = "adminDynamicStyles";
    style.textContent = `
      #adminModal .admin-panel-content {
        width: min(900px, 94vw);
        max-height: 88vh;
        overflow-y: auto;
        background: #171821;
        color: #fff;
        border-radius: 16px;
        padding: 24px;
      }
      #adminModal .admin-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 20px;
      }
      #adminModal .admin-list {
        display: grid;
        gap: 16px;
      }
      #adminModal .admin-card {
        background: #222430;
        border: 1px solid #383a4b;
        border-radius: 12px;
        padding: 18px;
      }
      #adminModal .admin-card h3 {
        margin: 0 0 10px;
        overflow-wrap: anywhere;
      }
      #adminModal .admin-card p {
        color: #c6c7d2;
        line-height: 1.6;
        overflow-wrap: anywhere;
      }
      #adminModal .admin-card video {
        display: block;
        width: 100%;
        max-height: 360px;
        background: #000;
        border-radius: 10px;
        margin: 14px 0;
      }
      #adminModal .admin-note {
        display: block;
        width: 100%;
        min-height: 75px;
        box-sizing: border-box;
        margin: 12px 0;
        padding: 10px;
        color: #fff;
        background: #151620;
        border: 1px solid #45475a;
        border-radius: 8px;
        resize: vertical;
      }
      #adminModal .admin-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      #adminModal .admin-actions button,
      #adminModal .admin-refresh {
        border: 0;
        border-radius: 8px;
        padding: 10px 15px;
        cursor: pointer;
        color: #fff;
        background: #45475a;
      }
      #adminModal button:disabled {
        opacity: .5;
        cursor: wait;
      }
      #adminModal .admin-approve {
        background: #187b52;
      }
      #adminModal .admin-revision {
        background: #9a6a16;
      }
      #adminModal .admin-reject {
        background: #a83c4b;
      }
      #adminModal .admin-status {
        color: #b9a7ff;
        font-size: 13px;
      }
      #adminModal .admin-message {
        padding: 12px;
        color: #c9c9d5;
        line-height: 1.6;
      }
      #adminOpenButton {
        border: 1px solid #8e77ff;
        background: transparent;
        color: #c6b8ff;
        border-radius: 8px;
        padding: 9px 12px;
        cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  function prepareAdminModal() {
    if (!adminModal) return null;

    let panel = adminModal.querySelector(".modal-panel");

    if (!panel) {
      panel = document.createElement("div");
      panel.className = "modal-panel";
      adminModal.appendChild(panel);
    }

    panel.classList.add("admin-panel-content");

    panel.replaceChildren();

    const top = document.createElement("div");
    top.className = "admin-top";

    const heading = document.createElement("h2");
    heading.textContent = "管理者審査画面";

    const controls = document.createElement("div");

    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "admin-refresh";
    refresh.textContent = "一覧を更新";
    refresh.id = "adminRefreshButton";

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "閉じる";
    close.dataset.close = "adminModal";

    controls.append(refresh, close);
    top.append(heading, controls);

    const message = document.createElement("div");
    message.className = "admin-message";
    message.id = "adminMessage";
    message.textContent = "審査情報を読み込む準備ができました。";

    const list = document.createElement("div");
    list.className = "admin-list";
    list.id = "adminList";

    panel.append(top, message, list);

    close.addEventListener("click", () => closeModal("adminModal"));
    refresh.addEventListener("click", loadAdminSubmissions);

    return { message, list, refresh };
  }

  addAdminStyles();

  const adminElements = prepareAdminModal();

  function setAdminMessage(message, isError = false) {
    if (!adminElements) return;
    adminElements.message.textContent = message;
    adminElements.message.style.color = isError ? "#ff8585" : "";
  }

  function updateAdminButton(user) {
    const isAdmin = user?.app_metadata?.role === "admin";

    if (isAdmin) {
      if (!adminButton) {
        adminButton = document.createElement("button");
        adminButton.id = "adminOpenButton";
        adminButton.type = "button";
        adminButton.textContent = "管理者審査";
        adminButton.addEventListener("click", () => {
          showModal("adminModal");
          loadAdminSubmissions();
        });
      }

      const headerActions = document.querySelector(".header-actions");

      if (headerActions && !headerActions.contains(adminButton)) {
        headerActions.appendChild(adminButton);
      }
    } else if (adminButton) {
      adminButton.remove();
      adminButton = null;

      if (adminModal) closeModal("adminModal");
    }
  }

  function formatDate(value) {
    if (!value) return "日時不明";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "日時不明";

    return date.toLocaleString("ja-JP");
  }

  function createAdminCard(submission, videoUrl) {
    const card = document.createElement("article");
    card.className = "admin-card";

    const title = document.createElement("h3");
    title.textContent = submission.title || "タイトルなし";

    const status = document.createElement("div");
    status.className = "admin-status";
    status.textContent = `状態：${submission.status}`;

    const description = document.createElement("p");
    description.textContent =
      submission.description || "説明はありません。";

    const details = document.createElement("p");
    details.textContent = [
      `カテゴリー：${submission.category || "その他"}`,
      `動画形式：${submission.video_type || "不明"}`,
      `投稿者ID：${submission.user_id || "不明"}`,
      `申請日時：${formatDate(submission.created_at)}`,
      `権利情報：${submission.rights_owner || "記載なし"}`
    ].join("\n");

    const video = document.createElement("video");
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;

    if (videoUrl) {
      video.src = videoUrl;
    } else {
      video.hidden = true;
    }

    const videoError = document.createElement("p");
    videoError.textContent = videoUrl
      ? ""
      : "動画プレビューを取得できませんでした。Storageの権限を確認してください。";

    const note = document.createElement("textarea");
    note.className = "admin-note";
    note.placeholder = "審査メモ（修正してほしい内容など）";

    const actions = document.createElement("div");
    actions.className = "admin-actions";

    const approve = document.createElement("button");
    approve.type = "button";
    approve.className = "admin-approve";
    approve.textContent = "承認";

    const revision = document.createElement("button");
    revision.type = "button";
    revision.className = "admin-revision";
    revision.textContent = "修正依頼";

    const reject = document.createElement("button");
    reject.type = "button";
    reject.className = "admin-reject";
    reject.textContent = "却下";

    const buttons = [approve, revision, reject];

    async function review(statusValue) {
      const client = window.supabaseClient;

      if (!client) {
        setAdminMessage("Supabaseに接続できません。", true);
        return;
      }

      const noteText = note.value.trim();

      if (
        statusValue === "revision_requested" &&
        !noteText
      ) {
        setAdminMessage("修正依頼には審査メモを入力してください。", true);
        note.focus();
        return;
      }

      const confirmed = window.confirm(
        statusValue === "approved"
          ? "この動画を承認しますか？"
          : statusValue === "revision_requested"
            ? "この動画に修正を依頼しますか？"
            : "この動画を却下しますか？"
      );

      if (!confirmed) return;

      buttons.forEach((button) => {
        button.disabled = true;
      });

      setAdminMessage("審査結果を保存しています...");

      try {
        const { error } = await client.rpc(
          "admin_review_submission",
          {
            p_submission_id: submission.id,
            p_status: statusValue,
            p_admin_note: noteText
          }
        );

        if (error) throw error;

        showToast("審査結果を保存しました。");
        await loadAdminSubmissions();

      } catch (error) {
        console.error("管理者審査エラー:", error);

        setAdminMessage(
          `審査結果を保存できませんでした：${error.message || "不明なエラー"}`,
          true
        );

        buttons.forEach((button) => {
          button.disabled = false;
        });
      }
    }

    approve.addEventListener("click", () => review("approved"));
    revision.addEventListener("click", () => review("revision_requested"));
    reject.addEventListener("click", () => review("rejected"));

    actions.append(approve, revision, reject);

    card.append(
      title,
      status,
      description,
      details,
      video,
      videoError,
      note,
      actions
    );

    return card;
  }

  async function loadAdminSubmissions() {
    if (adminLoading) return;

    const client = window.supabaseClient;

    if (!client || !adminElements) {
      setAdminMessage("Supabaseに接続できません。", true);
      return;
    }

    adminLoading = true;
    adminElements.list.replaceChildren();
    setAdminMessage("審査待ちの動画を読み込んでいます...");

    if (adminElements.refresh) {
      adminElements.refresh.disabled = true;
    }

    try {
      const {
        data: sessionData,
        error: sessionError
      } = await client.auth.getSession();

      if (sessionError) throw sessionError;

      const user = sessionData.session?.user;

      if (!user || user.app_metadata?.role !== "admin") {
        throw new Error("管理者としてログインしていません。");
      }

      const { data, error } = await client
        .from("video_submissions")
        .select(
          "id,title,description,category,video_type,storage_path,rights_owner,created_at,status,user_id"
        )
        .in("status", ["pending", "revision_requested"])
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (!data || data.length === 0) {
        setAdminMessage("現在、審査待ちの動画はありません。");
        return;
      }

      setAdminMessage(`${data.length}件の審査対象があります。`);

      for (const submission of data) {
        let videoUrl = null;

        if (submission.storage_path) {
          const { data: signedData, error: signedError } = await client.storage
            .from("video-files")
            .createSignedUrl(submission.storage_path, 600);

          if (signedError) {
            console.error("動画URL取得エラー:", signedError);
          } else {
            videoUrl = signedData?.signedUrl || null;
          }
        }

        const card = createAdminCard(submission, videoUrl);
        adminElements.list.appendChild(card);
      }

    } catch (error) {
      console.error("審査一覧取得エラー:", error);

      setAdminMessage(
        `審査一覧を取得できませんでした：${error.message || "不明なエラー"}`,
        true
      );
    } finally {
      adminLoading = false;

      if (adminElements.refresh) {
        adminElements.refresh.disabled = false;
      }
    }
  }

  /*
   * ログイン状態の変化を監視
   * 管理者権限はSupabaseのJWTとRLS/RPCで確認する
   */

  async function refreshAdminButton() {
    const client = window.supabaseClient;

    if (!client) {
      updateAdminButton(null);
      return;
    }

    const { data, error } = await client.auth.getSession();

    if (error) {
      console.error("管理者状態確認エラー:", error);
      updateAdminButton(null);
      return;
    }

    updateAdminButton(data.session?.user || null);
  }

  if (window.supabaseClient) {
    window.supabaseClient.auth.onAuthStateChange((_event, session) => {
      updateAdminButton(session?.user || null);
    });
  }

  refreshAdminButton();

  renderVideos();
});
