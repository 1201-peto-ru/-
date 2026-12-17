
/*
 * 表現の自由 - SHORTS
 * 縦型ショート動画ページ
 * 最大180秒
 *
 * 現在はブラウザ内プレビュー版です。
 * サーバーへの動画保存は未接続です。
 */

document.addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");

  style.textContent = `
    .shorts-view {
      display: none;
      padding: 20px 0 50px;
    }

    .shorts-heading {
      margin-bottom: 22px;
    }

    .shorts-heading h2 {
      margin: 0 0 7px;
      font-size: 25px;
    }

    .shorts-heading p {
      margin: 0;
      color: #9295a0;
      font-size: 12px;
    }

    .shorts-feed {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 20px;
    }

    .short-card {
      min-width: 0;
      cursor: pointer;
    }

    .short-frame {
      position: relative;
      overflow: hidden;
      aspect-ratio: 9 / 16;
      max-height: 430px;
      border-radius: 14px;
      background: linear-gradient(145deg, #302544, #11131a);
    }

    .short-frame video {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      background: #08090c;
    }

    .short-placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      color: #d8c9ff;
      text-align: center;
    }

    .short-placeholder span {
      font-size: 45px;
    }

    .short-placeholder p {
      margin: 0;
      font-size: 12px;
    }

    .short-play {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: white;
      font-size: 40px;
      background: rgba(0,0,0,.12);
      pointer-events: none;
    }

    .short-duration {
      position: absolute;
      right: 9px;
      bottom: 9px;
      padding: 5px 8px;
      border-radius: 5px;
      color: white;
      background: rgba(0,0,0,.7);
      font-size: 10px;
    }

    .short-info {
      padding: 10px 3px;
    }

    .short-info h3 {
      margin: 0 0 6px;
      font-size: 13px;
      line-height: 1.5;
    }

    .short-info p {
      margin: 0;
      color: #9295a0;
      font-size: 11px;
    }

    .shorts-empty {
      grid-column: 1 / -1;
      padding: 65px 15px;
      border: 1px dashed #38333f;
      border-radius: 14px;
      color: #9295a0;
      text-align: center;
    }

    .shorts-empty strong {
      display: block;
      margin-bottom: 9px;
      color: #eee;
      font-size: 16px;
    }

    .short-player-modal {
      position: fixed;
      inset: 0;
      z-index: 70;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 15px;
      background: rgba(0,0,0,.88);
    }

    .short-player-modal.open {
      display: flex;
    }

    .short-player-box {
      position: relative;
      width: min(100%, 390px);
      height: min(85vh, 700px);
      overflow: hidden;
      border-radius: 16px;
      background: #08090c;
    }

    .short-player-box video {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .short-player-close {
      position: absolute;
      z-index: 2;
      top: 12px;
      right: 12px;
      width: 38px;
      height: 38px;
      border: 0;
      border-radius: 50%;
      color: white;
      background: rgba(0,0,0,.65);
      font-size: 23px;
    }

    .short-type-label {
      display: inline-block;
      margin: 5px 0;
      padding: 5px 9px;
      border-radius: 6px;
      color: #d8c9ff;
      background: #302642;
      font-size: 11px;
    }

    @media (max-width: 700px) {
      .shorts-feed {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 13px;
      }

      .short-frame {
        max-height: none;
      }
    }

    @media (max-width: 380px) {
      .shorts-feed {
        grid-template-columns: 1fr;
      }

      .short-frame {
        max-width: 280px;
        margin: auto;
      }
    }
  `;

  document.head.appendChild(style);

  const sidebar = document.querySelector(".sidebar");
  const main = document.querySelector(".main-content");

  if (!sidebar || !main) return;

  const shortsButton = document.createElement("button");
  shortsButton.className = "side-link";
  shortsButton.id = "shortsNavButton";
  shortsButton.innerHTML = "<span>▶</span> ショート";

  const homeButton = sidebar.querySelector('[data-page="home"]');

  if (homeButton) {
    homeButton.after(shortsButton);
  } else {
    sidebar.prepend(shortsButton);
  }

  const shortsView = document.createElement("section");
  shortsView.className = "shorts-view";
  shortsView.id = "shortsView";

  shortsView.innerHTML = `
    <div class="shorts-heading">
      <p class="eyebrow">VISION SHORTS</p>
      <h2>ショート動画</h2>
      <p>短い動画を、気軽に楽しもう。</p>
    </div>
    <div class="shorts-feed" id="shortsFeed">
      <div class="shorts-empty">
        <strong>ショート動画はまだありません</strong>
        投稿申請からショート動画を追加できます。
      </div>
    </div>
  `;

  const footer = main.querySelector(".footer");
  if (footer) {
    main.insertBefore(shortsView, footer);
  } else {
    main.appendChild(shortsView);
  }

  const playerModal = document.createElement("div");
  playerModal.className = "short-player-modal";
  playerModal.id = "shortPlayerModal";

  playerModal.innerHTML = `
    <div class="short-player-box">
      <button class="short-player-close" id="shortPlayerClose"
        aria-label="閉じる">×</button>
      <video id="shortPlayerVideo" controls playsinline></video>
    </div>
  `;

  document.body.appendChild(playerModal);

  const homeSections = [
    main.querySelector(".hero"),
    main.querySelector(".content-section"),
    main.querySelector(".creator-banner")
  ].filter(Boolean);

  const shortVideos = [];

  function showShortsPage() {
    homeSections.forEach((section) => {
      section.style.display = "none";
    });

    shortsView.style.display = "block";

    document.querySelectorAll(".side-link").forEach((button) => {
      button.classList.remove("active");
    });

    shortsButton.classList.add("active");

    shortsView.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function showHomePage() {
    shortsView.style.display = "none";

    homeSections.forEach((section) => {
      section.style.display = "";
    });

    shortsButton.classList.remove("active");
  }

  shortsButton.addEventListener("click", showShortsPage);

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", showHomePage);
  });

  function formatDuration(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const remaining = total % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  }

  function renderShorts() {
    const feed = document.getElementById("shortsFeed");
    feed.innerHTML = "";

    if (shortVideos.length === 0) {
      feed.innerHTML = `
        <div class="shorts-empty">
          <strong>ショート動画はまだありません</strong>
          投稿申請からショート動画を追加できます。
        </div>
      `;
      return;
    }

    shortVideos.forEach((video) => {
      const card = document.createElement("article");
      card.className = "short-card";

      const frame = document.createElement("div");
      frame.className = "short-frame";

      if (video.url) {
        const preview = document.createElement("video");
        preview.src = video.url;
        preview.muted = true;
        preview.playsInline = true;
        preview.preload = "metadata";
        preview.controls = false;
        frame.appendChild(preview);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "short-placeholder";
        placeholder.innerHTML = "<span>▶</span><p>動画プレビュー</p>";
        frame.appendChild(placeholder);
      }

      const play = document.createElement("div");
      play.className = "short-play";
      play.textContent = "▶";
      frame.appendChild(play);

      const duration = document.createElement("span");
      duration.className = "short-duration";
      duration.textContent = formatDuration(video.duration);
      frame.appendChild(duration);

      const info = document.createElement("div");
      info.className = "short-info";

      const title = document.createElement("h3");
      title.textContent = video.title;

      const creator = document.createElement("p");
      creator.textContent = video.creator;

      info.append(title, creator);
      card.append(frame, info);

      card.addEventListener("click", () => openShortPlayer(video));

      feed.appendChild(card);
    });
  }

  function openShortPlayer(video) {
    if (!video.url) return;

    const modal = document.getElementById("shortPlayerModal");
    const player = document.getElementById("shortPlayerVideo");

    player.src = video.url;
    modal.classList.add("open");

    player.play().catch(() => {
      // ブラウザの再生制限時は再生ボタンから操作できます。
    });
  }

  function closeShortPlayer() {
    const modal = document.getElementById("shortPlayerModal");
    const player = document.getElementById("shortPlayerVideo");

    player.pause();
    player.removeAttribute("src");
    player.load();
    modal.classList.remove("open");
  }

  document.getElementById("shortPlayerClose")
    .addEventListener("click", closeShortPlayer);

  playerModal.addEventListener("click", (event) => {
    if (event.target === playerModal) {
      closeShortPlayer();
    }
  });

  /*
   * 投稿フォームに動画タイプを追加
   */

  const uploadForm = document.getElementById("uploadForm");
  const fileInput = document.getElementById("videoFile");

  if (uploadForm && fileInput) {
    const typeLabel = document.createElement("label");
    typeLabel.textContent = "動画の種類";
    typeLabel.htmlFor = "videoType";

    const typeSelect = document.createElement("select");
    typeSelect.id = "videoType";
    typeSelect.innerHTML = `
      <option value="normal">通常動画</option>
      <option value="short">ショート動画（最大180秒）</option>
    `;

    const fileLabel = uploadForm.querySelector(".file-label");

    if (fileLabel) {
      uploadForm.insertBefore(typeLabel, fileLabel);
      uploadForm.insertBefore(typeSelect, fileLabel);
    }

    const durationMessage = document.createElement("p");
    durationMessage.className = "small-note";
    durationMessage.id = "shortDurationMessage";
    durationMessage.textContent =
      "ショート動画は180秒以内の動画を選択してください。";

    if (fileInput.parentElement) {
      fileInput.insertAdjacentElement("afterend", durationMessage);
    }

    let selectedDuration = null;

    fileInput.addEventListener("change", () => {
      selectedDuration = null;
      durationMessage.textContent =
        "動画の長さを確認しています...";

      const file = fileInput.files && fileInput.files[0];

      if (!file) {
        durationMessage.textContent =
          "ショート動画は180秒以内の動画を選択してください。";
        return;
      }

      if (!file.type.startsWith("video/")) {
        durationMessage.textContent =
          "動画ファイルを選択してください。";
        return;
      }

      const temporaryUrl = URL.createObjectURL(file);
      const probe = document.createElement("video");

      probe.preload = "metadata";
      probe.src = temporaryUrl;

      probe.onloadedmetadata = () => {
        selectedDuration = probe.duration;

        durationMessage.textContent =
          `動画の長さ：${formatDuration(selectedDuration)}`;

        if (
          typeSelect.value === "short" &&
          selectedDuration > 180
        ) {
          durationMessage.textContent =
            "180秒を超えています。ショート動画には申請できません。";
        }

        URL.revokeObjectURL(temporaryUrl);
      };

      probe.onerror = () => {
        durationMessage.textContent =
          "動画の長さを確認できませんでした。";
        URL.revokeObjectURL(temporaryUrl);
      };
    });

    uploadForm.addEventListener("submit", (event) => {
      if (typeSelect.value !== "short") return;

      event.preventDefault();
      event.stopImmediatePropagation();

      const file = fileInput.files && fileInput.files[0];
      const message = document.getElementById("uploadMessage");

      if (!file) {
        message.textContent = "動画ファイルを選択してください。";
        return;
      }

      if (selectedDuration === null) {
        message.textContent = "動画の長さを確認できません。もう一度選択してください。";
        return;
      }

      if (selectedDuration > 180) {
        message.textContent = "ショート動画は最大180秒です。";
        return;
      }

      if (!document.getElementById("rightsAgreement").checked) {
        message.textContent = "権利確認のチェックをしてください。";
        return;
      }

      const title = document.getElementById("videoTitle").value.trim();
      const url = URL.createObjectURL(file);

      shortVideos.unshift({
        title,
        creator: "プレビュー投稿者",
        duration: selectedDuration,
        url
      });

      message.textContent =
        "ショート動画をブラウザ内に追加しました。まだ公開申請・保存はされていません。";

      renderShorts();
      showShortsPage();

      uploadForm.reset();
      selectedDuration = null;
      durationMessage.textContent =
        "ショート動画は180秒以内の動画を選択してください。";
    }, true);
  }

  renderShorts();
});
