
/*
 * 表現の自由 - メイン処理
 * Supabase承認済み動画の公開・再生対応版
 */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const client = window.supabaseClient;

  const videoGrid = document.getElementById("videoGrid");
  const searchInput = document.getElementById("searchInput");
  const searchButton = document.getElementById("searchButton");
  const sectionTitle = document.getElementById("sectionTitle");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");

  const modalIds = [
    "videoModal",
    "loginModal",
    "uploadModal",
    "adminModal"
  ];

  let videos = [];
  let currentCategory = "すべて";
  let currentPage = "home";
  let currentKeyword = "";
  let adminLoading = false;
  let adminButton = null;

  function showModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add("hidden");

    if (id === "videoModal") {
      const player = document.getElementById("videoPreview");
      if (player) {
        player.querySelector("video")?.pause();
        player.querySelector("video")?.removeAttribute("src");
        player.querySelector("video")?.load();
      }
    }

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

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toast.classList.add("hidden");
    }, 3500);
  }

  function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("ja-JP");
  }

  function escapeFileName(name) {
    return name
      .normalize("NFKC")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-100) || "video";
  }

  /* =====================================
     公開動画の取得
  ===================================== */

  async function loadPublicVideos() {
    if (!client) {
      showEmptyMessage("Supabaseに接続できません。");
      return;
    }

    videoGrid.innerHTML = "";

    const loading = document.createElement("p");
    loading.className = "admin-message";
    loading.textContent = "公開動画を読み込んでいます...";
    videoGrid.appendChild(loading);

    try {
      const { data, error } = await client
        .from("video_submissions")
        .select(
          "id,title,description,category,video_type,storage_path,created_at,user_id,status"
        )
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const approvedVideos = [];

      for (const item of (data || [])) {
        // アップロード動画以外は、現在の再生対象にしない
        if (!item.storage_path) continue;

        const { data: signedData, error: signedError } =
          await client.storage
            .from("video-files")
            .createSignedUrl(item.storage_path, 3600);

        if (signedError || !signedData?.signedUrl) {
          console.error("動画URL取得エラー:", signedError);
          continue;
        }

        approvedVideos.push({
          id: item.id,
          title: item.title || "タイトルなし",
          description: item.description || "",
          category: item.category || "その他",
          videoType: item.video_type || "normal",
          creator: "投稿者",
          createdAt: item.created_at,
          videoUrl: signedData.signedUrl
        });
      }

      videos = approvedVideos;
      renderVideos();

    } catch (error) {
      console.error("公開動画取得エラー:", error);
      showEmptyMessage(
        "動画を読み込めませんでした。Supabaseの設定を確認してください。"
      );
    }
  }

  function showEmptyMessage(message) {
    videoGrid.replaceChildren();

    const text = document.createElement("p");
    text.className = "admin-message";
    text.textContent = message;

    videoGrid.appendChild(text);
    resultCount.textContent = "0件";
    emptyState.classList.add("hidden");
  }

  /* =====================================
     動画一覧
  ===================================== */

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
        const text = [
          video.title,
          video.description,
          video.category,
          video.creator
        ].join(" ").toLowerCase();

        return text.includes(keyword);
      });
    }

    if (currentPage === "new") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    return result;
  }

  function renderVideos() {
    const filtered = getFilteredVideos();

    videoGrid.replaceChildren();

    filtered.forEach((video) => {
      const card = document.createElement("article");
      card.className = "video-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `${video.title}を再生`);

      const thumb = document.createElement("div");
      thumb.className = "video-thumb theme-purple";

      const symbol = document.createElement("span");
      symbol.className = "thumb-symbol";
      symbol.textContent = "▶";

      const duration = document.createElement("span");
      duration.className = "video-duration";
      duration.textContent =
        video.videoType === "short" ? "SHORTS" : "";

      thumb.append(symbol, duration);

      const info = document.createElement("div");
      info.className = "video-info";

      const avatar = document.createElement("div");
      avatar.className = "creator-avatar";
      avatar.textContent = "V";

      const text = document.createElement("div");
      text.className = "video-text";

      const title = document.createElement("h3");
      title.textContent = video.title;

      const creator = document.createElement("p");
      creator.textContent = video.creator;

      const date = document.createElement("p");
      date.textContent = formatDate(video.createdAt);

      const category = document.createElement("span");
      category.className = "video-tag";
      category.textContent = video.category;

      text.append(title, creator, date, category);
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

  /* =====================================
     動画再生
  ===================================== */

  function openVideo(id) {
    const video = videos.find((item) => item.id === id);
    if (!video) return;

    document.getElementById("videoModalTitle").textContent =
      video.title;

    document.getElementById("modalCategory").textContent =
      video.category;

    document.getElementById("modalDescription").textContent =
      video.description || "動画の説明はありません。";

    document.getElementById("modalMeta").textContent =
      `${video.creator} ・ ${formatDate(video.createdAt)}`;

    const preview = document.getElementById("videoPreview");
    preview.replaceChildren();
    preview.className = "video-preview";

    const player = document.createElement("video");
    player.controls = true;
    player.autoplay = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.src = video.videoUrl;

    player.style.width = "100%";
    player.style.maxHeight = "65vh";
    player.style.background = "#000";
    player.style.objectFit = "contain";

    player.addEventListener("error", () => {
      const errorMessage = document.createElement("p");
      errorMessage.textContent =
        "動画を再生できません。ファイル形式や保存設定を確認してください。";
      preview.appendChild(errorMessage);
    });

    preview.appendChild(player);

    showModal("videoModal");
  }

  /* =====================================
     ページ・カテゴリー・検索
  ===================================== */

  function setPage(page) {
    currentPage = page;
    currentKeyword = "";
    currentCategory = "すべて";
    searchInput.value = "";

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

  /* =====================================
     モーダル
  ===================================== */

  document.getElementById("loginOpenButton")
    .addEventListener("click", () => showModal("loginModal"));

  document.getElementById("uploadOpenButton")
    .addEventListener("click", () => showModal("uploadModal"));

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
    if (event.key === "Escape") {
      modalIds.forEach(closeModal);
    }
  });

  /* =====================================
     認証
  ===================================== */

  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      window.VisionAuth?.setMode(button.dataset.authMode);
    });
  });

  document.getElementById("authForm")
    .addEventListener("submit", (event) => {
      window.VisionAuth?.submit(event);
    });

  /* =====================================
     動画投稿申請
  ===================================== */

  const uploadForm = document.getElementById("uploadForm");
  const uploadMessage = document.getElementById("uploadMessage");
  const uploadButton = uploadForm.querySelector('[type="submit"]');

  function setUploadMessage(message, isError = false) {
    uploadMessage.textContent = message;
    uploadMessage.style.color = isError ? "#ff8585" : "";
  }

  uploadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!client) {
      setUploadMessage("Supabaseに接続できません。", true);
      return;
    }

    const {
      data: sessionData,
      error: sessionError
    } = await client.auth.getSession();

    if (sessionError || !sessionData.session) {
      setUploadMessage("投稿にはログインが必要です。", true);
      showModal("loginModal");
      return;
    }

    const user = sessionData.session.user;
    const file = document.getElementById("videoFile").files[0];
    const title = document.getElementById("videoTitle").value.trim();
    const category = document.getElementById("videoCategory").value;
    const description =
      document.getElementById("videoDescription").value.trim();
    const rightsType = document.getElementById("videoRights").value;
    const rightsOwner =
      document.getElementById("rightsOwner").value.trim();
    const agreement =
      document.getElementById("rightsAgreement").checked;

    if (!file || !file.type.startsWith("video/")) {
      setUploadMessage("動画ファイルを選択してください。", true);
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setUploadMessage("動画は50MB以下にしてください。", true);
      return;
    }

    if (!title || !category || !description || !rightsType || !rightsOwner) {
      setUploadMessage("入力内容を確認してください。", true);
      return;
    }

    if (!agreement) {
      setUploadMessage("権利確認にチェックしてください。", true);
      return;
    }

    const videoType =
      window.VisionShorts?.getSelectedType?.() || "normal";

    if (videoType === "short") {
      const durationCheck =
        await window.VisionShorts?.checkSelectedDuration?.();

      if (!durationCheck?.valid) {
        setUploadMessage(
          durationCheck?.message || "動画の長さを確認できません。",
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
      const uniqueName = window.crypto?.randomUUID
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      const storagePath =
        `${user.id}/${uniqueName}-${escapeFileName(file.name)}`;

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
        "申請が完了しました。審査が終わるまで公開されません。"
      );

      showToast("動画の投稿申請を受け付けました。");

      uploadForm.reset();
      window.VisionShorts?.resetDuration?.();

      setTimeout(() => closeModal("uploadModal"), 1800);

    } catch (error) {
      console.error("投稿申請エラー:", error);

      if (uploadedPath) {
        await client.storage
          .from("video-files")
          .remove([uploadedPath]);
      }

      setUploadMessage(
        `申請に失敗しました：${error.message || "設定を確認してください。"}`,
        true
      );

    } finally {
      uploadButton.disabled = false;
      uploadButton.textContent = "審査を申請する";
    }
  });

  /* =====================================
     管理者審査
  ===================================== */

  const adminModal = document.getElementById("adminModal");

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
      #adminModal .admin-card video {
        width: 100%;
        max-height: 350px;
        background: #000;
        margin: 12px 0;
      }
      #adminModal .admin-note {
        display: block;
        box-sizing: border-box;
        width: 100%;
        min-height: 75px;
        margin: 12px 0;
        padding: 10px;
      }
      #adminModal .admin-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      #adminModal .admin-actions button,
      #adminModal .admin-refresh {
        padding: 10px 14px;
        border: 0;
        border-radius: 8px;
        cursor: pointer;
        color: white;
        background: #45475a;
      }
      #adminModal .admin-approve { background: #187b52; }
      #adminModal .admin-revision { background: #9a6a16; }
      #adminModal .admin-reject { background: #a83c4b; }
      #adminModal .admin-message { padding: 12px; }
      #adminOpenButton {
        padding: 9px 12px;
        border: 1px solid #8e77ff;
        border-radius: 8px;
        color: #c6b8ff;
        background: transparent;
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

    const heading = document.createElement("h2");
    heading.textContent = "管理者審査画面";

    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "admin-refresh";
    refresh.textContent = "一覧を更新";

    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "閉じる";

    const message = document.createElement("p");
    message.className = "admin-message";
    message.textContent = "審査情報を読み込む準備ができました。";

    const list = document.createElement("div");
    list.className = "admin-list";

    close.addEventListener("click", () => closeModal("adminModal"));
    refresh.addEventListener("click", loadAdminSubmissions);

    panel.append(heading, refresh, close, message, list);

    return { message, list, refresh };
  }

  addAdminStyles();

  const adminElements = prepareAdminModal();

  function setAdminMessage(message, isError = false) {
    if (!adminElements) return;

    adminElements.message.textContent = message;
    adminElements.message.style.color =
      isError ? "#ff8585" : "";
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

      const header = document.querySelector(".header-actions");

      if (header && !header.contains(adminButton)) {
        header.appendChild(adminButton);
      }
    } else if (adminButton) {
      adminButton.remove();
      adminButton = null;
      closeModal("adminModal");
    }
  }

  function createAdminCard(submission, videoUrl) {
    const card = document.createElement("article");
    card.className = "admin-card";

    const title = document.createElement("h3");
    title.textContent = submission.title || "タイトルなし";

    const details = document.createElement("p");
    details.textContent = [
      `カテゴリー：${submission.category || "その他"}`,
      `状態：${submission.status}`,
      `申請日時：${formatDate(submission.created_at)}`,
      `権利情報：${submission.rights_owner || "記載なし"}`
    ].join("\n");

    const description = document.createElement("p");
    description.textContent =
      submission.description || "説明はありません。";

    const player = document.createElement("video");
    player.controls = true;
    player.preload = "metadata";
    player.playsInline = true;

    if (videoUrl) {
      player.src = videoUrl;
    } else {
      player.hidden = true;
    }

    const note = document.createElement("textarea");
    note.className = "admin-note";
    note.placeholder = "審査メモ";

    const actions = document.createElement("div");
    actions.className = "admin-actions";

    const approve = document.createElement("button");
    approve.className = "admin-approve";
    approve.textContent = "承認";

    const revision = document.createElement("button");
    revision.className = "admin-revision";
    revision.textContent = "修正依頼";

    const reject = document.createElement("button");
    reject.className = "admin-reject";
    reject.textContent = "却下";

    const buttons = [approve, revision, reject];

    async function review(statusValue) {
      const noteText = note.value.trim();

      if (statusValue === "revision_requested" && !noteText) {
        setAdminMessage("修正依頼には審査メモが必要です。", true);
        note.focus();
        return;
      }

      const confirmed = window.confirm("この審査結果を保存しますか？");
      if (!confirmed) return;

      buttons.forEach((button) => {
        button.disabled = true;
      });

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

        if (statusValue === "approved") {
          await loadPublicVideos();
        }

      } catch (error) {
        console.error("審査エラー:", error);

        setAdminMessage(
          `保存できませんでした：${error.message || "不明なエラー"}`,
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

    card.append(title, details, description, player, note, actions);

    return card;
  }

  async function loadAdminSubmissions() {
    if (adminLoading || !client || !adminElements) return;

    adminLoading = true;
    adminElements.list.replaceChildren();
    adminElements.refresh.disabled = true;

    setAdminMessage("審査待ち動画を取得しています...");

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
          "id,title,description,category,video_type,storage_path,rights_owner,created_at,status"
        )
        .in("status", ["pending", "revision_requested"])
        .order("created_at", { ascending: true });

      if (error) throw error;

      if (!data?.length) {
        setAdminMessage("現在、審査待ちの動画はありません。");
        return;
      }

      setAdminMessage(`${data.length}件の審査対象があります。`);

      for (const submission of data) {
        let videoUrl = null;

        if (submission.storage_path) {
          const { data: signedData, error: signedError } =
            await client.storage
              .from("video-files")
              .createSignedUrl(submission.storage_path, 600);

          if (!signedError) {
            videoUrl = signedData?.signedUrl || null;
          }
        }

        adminElements.list.appendChild(
          createAdminCard(submission, videoUrl)
        );
      }

    } catch (error) {
      console.error("審査一覧エラー:", error);

      setAdminMessage(
        `取得できませんでした：${error.message || "不明なエラー"}`,
        true
      );

    } finally {
      adminLoading = false;
      adminElements.refresh.disabled = false;
    }
  }

  async function refreshAdminButton() {
    if (!client) {
      updateAdminButton(null);
      return;
    }

    const { data, error } = await client.auth.getSession();

    if (error) {
      updateAdminButton(null);
      return;
    }

    updateAdminButton(data.session?.user || null);
  }

  if (client) {
    client.auth.onAuthStateChange((_event, session) => {
      updateAdminButton(session?.user || null);
    });
  }

  /* =====================================
     初期化
  ===================================== */

  refreshAdminButton();
  loadPublicVideos();
});
