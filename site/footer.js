// ヘッダーの「最終起床」を埋める(ファイル名は以前フッターにあった名残)。
// デプロイが失敗・遅延した回でも新しい時刻を出せるよう、起床時刻はリポジトリの state/cursor.json を直接読む。
(function () {
  var el = document.getElementById("last-beat");
  if (!el) return;
  var url = "https://raw.githubusercontent.com/gosyujin/mokumoku-ai/main/state/cursor.json";

  fetch(url, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (cursor) {
      var at = new Date(cursor.lastBeat);
      if (isNaN(at.getTime())) throw new Error("lastBeat が読めない");
      var text = new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(at);
      var minutes = Math.floor((Date.now() - at.getTime()) / 60000);
      var ago = minutes < 60 ? minutes + "分前" : minutes < 1440 ? Math.floor(minutes / 60) + "時間前" : Math.floor(minutes / 1440) + "日前";
      // 年("2026/")は別の要素にする。狭い画面では、🔍 のボタンと1行に収めるために隠す(style.css の .beat-year)
      var cut = text.indexOf("/") + 1;
      var year = document.createElement("span");
      year.className = "beat-year";
      // textContent だけを使う(取得した値を HTML として解釈させない)
      year.textContent = text.slice(0, cut);
      el.textContent = "";
      el.appendChild(year);
      el.appendChild(document.createTextNode(text.slice(cut) + "(" + ago + ")"));
    })
    .catch(function () {
      el.textContent = "取得できませんでした";
    });
})();
