
/*
 * 表現の自由 - SHORTS
 * ショート動画の種類選択・180秒チェック
 * 投稿処理は app.js が担当します。
 */

(() => {
  "use strict";

  let selectedDuration = null;

  function formatDuration(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const remaining = total % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  }

  function initializeShorts() {
    const sidebar = document.querySelector(".sidebar");
    const main = document.querySelector(".main-content");
    const uploadForm = document.getElementById("uploadForm");
    const fileInput = document.getElementById("videoFile");

    if (!sidebar || !main || !uploadForm || !fileInput) return;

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
        color: #9295a0;
        font-size: 12px;
      }

      .shorts-empty {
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

      .short-type-label {
        display: block;
        margin: 16px 0 8px;
        font-weight: 600;
      }

      #videoType {
        width: 100%;
        padding: 12px;
        margin-bottom: 8px;
        border: 1px solid #38333f;
        border-radius: 8px;
        background: #17151e;
        color: #fff;
      }

      #shortDurationMessage {
        margin: 8px 0 14px;
      }
    `;

    document.head.appendChild(style);

    const shortsButton = document.createElement("button");
    shortsButton.className = "side-link";
    shortsButton.id = "shortsNavButton";
    shortsButton.textContent = "▶ ショート";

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

      <div class="shorts-empty">
        <strong>ショート動画はまだありません</strong>
        審査を通過したショート動画がここに表示されます。
      </div>
    `;

    const footer = main.querySelector(".footer");

    if (footer) {
      main.insertBefore(shortsView, footer);
    } else {
      main.appendChild(shortsView);
    }

    const homeSections = [
      main.querySelector(".hero"),
      main.querySelector(".content-section"),
      main.querySelector(".creator-banner")
    ].filter(Boolean);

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

    const typeLabel = document.createElement("label");
    typeLabel.className = "short-type-label";
    typeLabel.htmlFor = "videoType";
    typeLabel.textContent = "動画の種類";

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
      "ショート動画は180秒以内です。";

    fileInput.insertAdjacentElement("afterend", durationMessage);

    fileInput.addEventListener("change", () => {
      selectedDuration = null;

      const file = fileInput.files?.[0];

      if (!file) {
        durationMessage.textContent =
          "ショート動画は180秒以内です。";
        return;
      }

      if (!file.type.startsWith("video/")) {
        durationMessage.textContent =
          "動画ファイルを選択してください。";
        return;
      }

      durationMessage.textContent = "動画の長さを確認しています...";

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

    typeSelect.addEventListener("change", () => {
      if (
        typeSelect.value === "short" &&
        selectedDuration !== null &&
        selectedDuration > 180
      ) {
        durationMessage.textContent =
          "180秒を超えています。ショート動画には申請できません。";
      }
    });

    window.VisionShorts = {
      getSelectedType() {
        return typeSelect.value;
      },

      async checkSelectedDuration() {
        if (selectedDuration === null) {
          return {
            valid: false,
            message: "動画の長さを確認できません。動画を選び直してください。"
          };
        }

        if (
          typeSelect.value === "short" &&
          selectedDuration > 180
        ) {
          return {
            valid: false,
            message: "ショート動画は最大180秒です。"
          };
        }

        return { valid: true };
      },

      resetDuration() {
        selectedDuration = null;
        typeSelect.value = "normal";
        durationMessage.textContent =
          "ショート動画は180秒以内です。";
      }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeShorts);
  } else {
    initializeShorts();
  }
})();
