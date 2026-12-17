
/*
 * 表現の自由 - Supabase接続設定
 * ブラウザから安全に利用できる公開キーのみを使用します。
 */

(() => {
  "use strict";

  const SUPABASE_URL =
    "https://ksmucarzrdyxybpmrdxr.supabase.co";

  const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_bkNwqpBATcPATwAq_-FOUg_D7Wuu-_F";

  if (!window.supabase || !window.supabase.createClient) {
    console.error(
      "Supabaseライブラリが読み込まれていません。"
    );
    return;
  }

  window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    }
  );

  console.log("Supabase接続クライアントを準備しました。");
})();
