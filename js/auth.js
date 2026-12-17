
/*
 * 表現の自由 - 認証画面
 *
 * 現在は画面表示のみです。
 * 本物のログイン・アカウント登録は未接続です。
 */

window.VisionAuth = {
  mode: "login",

  setMode(mode) {
    this.mode = mode;

    const title = document.getElementById("loginTitle");
    const submit = document.getElementById("authSubmit");
    const message = document.getElementById("authMessage");

    document.querySelectorAll("[data-auth-mode]").forEach((button) => {
      button.classList.toggle(
        "active",
        button.dataset.authMode === mode
      );
    });

    if (title) {
      title.textContent = mode === "login"
        ? "おかえりなさい"
        : "アカウントを作成";
    }

    if (submit) {
      submit.textContent = mode === "login"
        ? "ログイン"
        : "新規登録";
    }

    if (message) {
      message.textContent = "";
    }
  },

  submit(event) {
    event.preventDefault();

    const message = document.getElementById("authMessage");

    if (message) {
      message.textContent =
        "認証機能はまだ接続されていません。現在は画面の試作版です。";
    }
  }
};
