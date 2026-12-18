
/*
 * 表現の自由 - Supabase認証
 * メールアドレス・パスワードによる登録とログイン
 */

(() => {
  "use strict";

  const VisionAuth = {
    mode: "login",
    user: null,

    getClient() {
      return window.supabaseClient || null;
    },

    setMessage(message, isError = false) {
      const element = document.getElementById("authMessage");

      if (!element) return;

      element.textContent = message;
      element.style.color = isError ? "#ff8585" : "#c5adff";
    },

    setMode(mode) {
      this.mode = mode === "register" ? "register" : "login";

      const title = document.getElementById("loginTitle");
      const submit = document.getElementById("authSubmit");
      const description = document.querySelector(
        "#loginModal .form-description"
      );

      document.querySelectorAll("[data-auth-mode]").forEach((button) => {
        button.classList.toggle(
          "active",
          button.dataset.authMode === this.mode
        );
      });

      if (title) {
        title.textContent = this.mode === "login"
          ? "おかえりなさい"
          : "アカウントを作成";
      }

      if (submit) {
        submit.textContent = this.mode === "login"
          ? "ログイン"
          : "新規登録";
      }

      if (description) {
        description.textContent = this.mode === "login"
          ? "アカウントにログインしてください。"
          : "メールアドレスとパスワードを登録してください。";
      }

      this.setMessage("");
    },

    async submit(event) {
      event.preventDefault();

      const client = this.getClient();

      if (!client) {
        this.setMessage(
          "接続エラーです。ページを再読み込みしてください。",
          true
        );
        return;
      }

      const email = document.getElementById("authEmail")
        .value.trim();

      const password = document.getElementById("authPassword")
        .value;

      const submitButton = document.getElementById("authSubmit");

      if (!email || !password) {
        this.setMessage(
          "メールアドレスとパスワードを入力してください。",
          true
        );
        return;
      }

      if (password.length < 8) {
        this.setMessage(
          "パスワードは8文字以上にしてください。",
          true
        );
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "処理中...";

      try {
        let result;

        if (this.mode === "register") {
          // メール認証後の戻り先をGitHub Pagesに指定
          const emailRedirectTo = new URL(
            "./",
            window.location.href
          ).href;

          result = await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo
            }
          });

          if (result.error) {
            throw result.error;
          }

          if (result.data.session) {
            this.setMessage(
              "登録が完了しました。ログインしました。"
            );

            this.user = result.data.user;
            this.updateHeader();
          } else {
            this.setMessage(
              "登録を受け付けました。確認メールを開いてメールアドレスの認証を完了してください。"
            );
          }
        } else {
          result = await client.auth.signInWithPassword({
            email,
            password
          });

          if (result.error) {
            throw result.error;
          }

          this.user = result.data.user;
          this.setMessage("ログインしました。");
          this.updateHeader();

          window.setTimeout(() => {
            document.getElementById("loginModal")
              ?.classList.add("hidden");

            document.body.style.overflow = "";
          }, 900);
        }
      } catch (error) {
        console.error("認証エラー:", error);

        this.setMessage(
          this.getErrorMessage(error),
          true
        );
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = this.mode === "login"
          ? "ログイン"
          : "新規登録";
      }
    },

    getErrorMessage(error) {
      const message = error?.message || "";

      if (message.includes("Invalid login credentials")) {
        return "メールアドレスまたはパスワードが違います。";
      }

      if (message.includes("User already registered")) {
        return "このメールアドレスはすでに登録されています。";
      }

      if (message.includes("Password should be")) {
        return "パスワードの条件を確認してください。";
      }

      if (message.includes("Email not confirmed")) {
        return "メールアドレスの確認が完了していません。確認メールを確認してください。";
      }

      return "処理に失敗しました。入力内容や接続設定を確認してください。";
    },

    updateHeader() {
      const button = document.getElementById("loginOpenButton");

      if (!button) return;

      button.textContent = this.user
        ? "ログアウト"
        : "ログイン";

      button.setAttribute(
        "aria-label",
        this.user ? "ログアウト" : "ログイン"
      );
    },

    async restoreSession() {
      const client = this.getClient();

      if (!client) {
        console.error("Supabaseクライアントがありません。");
        return;
      }

      try {
        const { data, error } = await client.auth.getSession();

        if (error) throw error;

        this.user = data.session?.user || null;
        this.updateHeader();

        client.auth.onAuthStateChange((_event, session) => {
          this.user = session?.user || null;
          this.updateHeader();
        });
      } catch (error) {
        console.error("セッション確認エラー:", error);
      }
    },

    async logout() {
      const client = this.getClient();

      if (!client) return;

      try {
        const { error } = await client.auth.signOut();

        if (error) throw error;

        this.user = null;
        this.updateHeader();

        const message = document.getElementById("authMessage");

        if (message) {
          message.textContent = "";
        }

        alert("ログアウトしました。");
      } catch (error) {
        console.error("ログアウトエラー:", error);
        alert("ログアウトに失敗しました。");
      }
    }
  };

  window.VisionAuth = VisionAuth;

  document.addEventListener("DOMContentLoaded", () => {
    VisionAuth.restoreSession();

    const loginButton = document.getElementById("loginOpenButton");

    if (loginButton) {
      loginButton.addEventListener("click", async (event) => {
        if (!VisionAuth.user) return;

        event.stopImmediatePropagation();

        if (window.confirm("ログアウトしますか？")) {
          await VisionAuth.logout();
        }
      }, true);
    }
  });
})();
