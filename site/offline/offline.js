// オフライン用の1ファイル(offline.html)の動き。tools/build.ts が <head> の <script> にそのまま入れる。
// このスクリプトが動かない所(iOS の「ファイル」アプリのプレビューなど)では、全部の記事が縦に並んだ1ページのままになる。
//   - 一覧と記事を切り替える(#d-日付 で記事、それ以外は一覧)。記事は、開いたものから下へ、古い順 → 新しい順に並ぶ
//   - 記事の下に近づいたら、次の日の記事を継ぎ足す
//   - 自動スクロール(下の帯の ▶)。動かしている間は、画面が自動でロックされないように頼む(Wake Lock。使えない環境がある)。
//     DocTycoon(自作のビューア)で開いているときは、アプリにも頼む(合図の形は、アプリの側と揃える。下の tellApp)
//   - 読んでいた場所を覚えて、一覧に「続きから読む」を出す(localStorage。使えない環境では出ない)
// 通信はしない。HTML を組み立てるときは textContent だけを使い、style 属性は書かない(CSP で止まる)。
(function () {
  var root = document.documentElement;
  // 先に付ける(本文を読み込む前に、記事を隠す CSS を効かせる)
  root.classList.add("js");

  /** 自動スクロールの速さ(1秒あたりの px)。帯の「速さ 1」〜「速さ 9」 */
  var SPEEDS = [10, 15, 22, 30, 42, 58, 80, 110, 150];
  var STORE = "mokumoku-offline";
  /** 次の記事を継ぎ足すのは、残りがこの高さ(画面いくつ分)を切ったとき */
  var AHEAD = 1.5;
  /** 指を離した・ホイールを回したあと、自動スクロールを再開するまでの時間(ミリ秒) */
  var HOLD = 700;

  var pages = [];
  // いま出している記事の範囲(pages の番号)。一覧を出している間は -1
  var first = -1;
  var last = -1;
  var speed = 3;
  var playing = false;
  var touching = false;
  var holdUntil = 0;
  var prev = 0;
  var acc = 0;
  var lock = null;
  var pendingOffset = 0;
  var bar, playButton, speedLabel, note;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORE) || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function save(patch) {
    try {
      var s = load();
      for (var k in patch) s[k] = patch[k];
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch (e) {
      // 覚えられない環境(ファイルを直に開いたときなど)では、何もしない
    }
  }

  function button(label, title, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-label", title);
    b.addEventListener("click", onClick);
    return b;
  }

  function buildBar() {
    bar = document.createElement("div");
    bar.className = "off-bar";
    bar.hidden = true;
    var row = document.createElement("div");
    row.className = "off-bar-row";
    playButton = button("", "自動スクロール", function () {
      if (playing) stop();
      else start();
    });
    playButton.className = "off-play";
    speedLabel = document.createElement("span");
    speedLabel.className = "off-speed";
    row.appendChild(
      button("一覧", "一覧に戻る", function () {
        location.hash = "#top";
      }),
    );
    row.appendChild(playButton);
    row.appendChild(
      button("−", "遅くする", function () {
        setSpeed(speed - 1);
      }),
    );
    row.appendChild(speedLabel);
    row.appendChild(
      button("＋", "速くする", function () {
        setSpeed(speed + 1);
      }),
    );
    note = document.createElement("p");
    note.className = "off-note";
    note.hidden = true;
    bar.appendChild(row);
    bar.appendChild(note);
    document.body.appendChild(bar);
    render();
  }

  function render() {
    playButton.textContent = playing ? "⏸ 停止" : "▶ 再生";
    playButton.setAttribute("aria-pressed", String(playing));
    speedLabel.textContent = "速さ " + (speed + 1);
  }

  function setNote(text) {
    note.textContent = text;
    note.hidden = text === "";
  }

  function setSpeed(n) {
    speed = Math.max(0, Math.min(SPEEDS.length - 1, n));
    save({ speed: speed });
    render();
  }

  // ---- 一覧と記事の切り替え ----

  function hideAll() {
    for (var k = 0; k < pages.length; k++) pages[k].classList.remove("shown", "first");
  }

  function showIndex() {
    stop();
    hideAll();
    first = last = -1;
    root.classList.remove("reading", "tail");
    bar.hidden = true;
    setNote("");
    showResume();
    window.scrollTo(0, 0);
  }

  /** i 番目の記事を開く。もう出ている記事なら、そこへ動くだけ。target は記事の中の見出し(あれば、そこへ動く) */
  function openAt(i, target) {
    var offset = pendingOffset;
    pendingOffset = 0;
    if (i < first || i > last) {
      stop();
      hideAll();
      first = last = i;
      pages[i].classList.add("shown", "first");
      root.classList.add("reading");
      bar.hidden = false;
    }
    if (target) target.scrollIntoView();
    else if (i === first) window.scrollTo(0, 0);
    else pages[i].scrollIntoView();
    if (offset > 0) window.scrollBy(0, offset);
    extend();
  }

  /** 下に近づいていたら、次の記事を継ぎ足す */
  function extend() {
    if (first < 0) return;
    var guard = 0;
    while (last < pages.length - 1 && guard++ < 5 && window.innerHeight + window.pageYOffset > root.scrollHeight - window.innerHeight * AHEAD) {
      last++;
      pages[last].classList.add("shown");
    }
    root.classList.toggle("tail", last === pages.length - 1);
  }

  function route(restore) {
    var id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch (e) {
      id = "";
    }
    var el = id ? document.getElementById(id) : null;
    var page = el && el.closest ? el.closest(".off-page") : null;
    var i = page ? pages.indexOf(page) : -1;
    if (i < 0) {
      showIndex();
      return;
    }
    // 読み込み直したとき(ブラウザがタブを作り直したときなど)は、覚えていた場所に戻す
    var s = restore === true ? load() : {};
    if (el === page && s.id === id && typeof s.y === "number") pendingOffset = s.y;
    openAt(i, el === page ? null : el);
  }

  // ---- 読んでいた場所 ----

  function remember() {
    if (first < 0) return;
    for (var k = last; k >= first; k--) {
      var top = pages[k].getBoundingClientRect().top;
      if (top <= 1 || k === first) {
        save({ id: pages[k].id, y: Math.max(0, Math.round(-top)) });
        return;
      }
    }
  }

  function showResume() {
    var p = document.getElementById("off-resume");
    if (!p) return;
    var s = load();
    var el = typeof s.id === "string" ? document.getElementById(s.id) : null;
    p.textContent = "";
    p.hidden = true;
    if (!el || pages.indexOf(el) < 0) return;
    var a = document.createElement("a");
    a.href = "#" + s.id;
    a.textContent = "続きから読む: " + s.id.slice(2) + " " + (el.getAttribute("data-title") || "");
    a.addEventListener("click", function () {
      pendingOffset = typeof s.y === "number" ? s.y : 0;
    });
    p.appendChild(a);
    p.hidden = false;
  }

  // ---- 自動スクロール ----

  function atEnd() {
    return last === pages.length - 1 && window.innerHeight + window.pageYOffset >= root.scrollHeight - 1;
  }

  function start() {
    if (playing || first < 0 || atEnd()) return;
    playing = true;
    acc = 0;
    holdUntil = 0;
    prev = performance.now();
    render();
    acquireLock();
    requestAnimationFrame(frame);
  }

  function stop() {
    if (!playing) return;
    playing = false;
    render();
    releaseLock();
  }

  function frame(now) {
    if (!playing) return;
    // タブが裏にいた間のぶんを、戻ったときにまとめて進めない
    var dt = Math.min((now - prev) / 1000, 0.1);
    prev = now;
    if (!touching && now >= holdUntil) {
      // 1px に満たないぶんは持ち越す(端数を渡しても、丸められて進まないブラウザがある)
      acc += SPEEDS[speed] * dt;
      var n = Math.floor(acc);
      if (n > 0) {
        acc -= n;
        window.scrollBy(0, n);
        extend();
        if (atEnd()) {
          stop();
          return;
        }
      }
    }
    requestAnimationFrame(frame);
  }

  // ---- 画面の自動ロックを止める ----

  /**
   * DocTycoon で開いているときに、アプリへ「ロックを止めて(true)・戻して(false)」と伝える。伝えられたら true を返す。
   * アプリが WebView に用意する窓口(名前は doctycoon、中身は { wakeLock: 真偽 })を使う。通信ではない。ほかの所では何もしない。
   */
  function tellApp(on) {
    try {
      var app = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.doctycoon;
      if (!app || typeof app.postMessage !== "function") return false;
      app.postMessage({ wakeLock: on });
      return true;
    } catch (e) {
      return false;
    }
  }

  function acquireLock() {
    // アプリと Wake Lock の両方に頼む(片方しか無い環境と、あっても効かない環境がある)
    var viaApp = tellApp(true);
    var LOCKED = "画面の自動ロックを止めています";
    var UNAVAILABLE = "この環境では、画面の自動ロックを止められません";
    if (!navigator.wakeLock || !navigator.wakeLock.request) {
      setNote(viaApp ? LOCKED : UNAVAILABLE);
      return;
    }
    if (viaApp) setNote(LOCKED);
    navigator.wakeLock.request("screen").then(
      function (l) {
        if (!playing) {
          l.release();
          return;
        }
        lock = l;
        setNote(LOCKED);
        l.addEventListener("release", function () {
          if (lock === l) lock = null;
        });
      },
      function () {
        if (playing) setNote(viaApp ? LOCKED : UNAVAILABLE);
      },
    );
  }

  function releaseLock() {
    tellApp(false);
    var l = lock;
    lock = null;
    if (l) l.release();
    setNote("");
  }

  function init() {
    pages = Array.prototype.slice.call(document.querySelectorAll(".off-page"));
    var s = load();
    if (typeof s.speed === "number" && s.speed >= 0 && s.speed < SPEEDS.length) speed = Math.floor(s.speed);
    buildBar();

    // 「保存する」は、Web から開いているときだけ出す(保存したファイルの中からは、取りに行けない)
    var saveP = document.getElementById("off-save");
    var saveA = saveP ? saveP.querySelector("a") : null;
    if (saveP && saveA && /^https?:$/.test(location.protocol)) {
      saveA.href = location.pathname;
      saveP.hidden = false;
    }

    var timer = 0;
    window.addEventListener(
      "scroll",
      function () {
        extend();
        if (!timer) {
          timer = setTimeout(function () {
            timer = 0;
            remember();
          }, 500);
        }
      },
      { passive: true },
    );
    window.addEventListener("resize", extend);
    window.addEventListener("hashchange", route);

    // 指で動かしている間と、その直後は、自動スクロールを待たせる
    var release = function () {
      touching = false;
      holdUntil = performance.now() + HOLD;
    };
    window.addEventListener(
      "touchstart",
      function () {
        touching = true;
      },
      { passive: true },
    );
    window.addEventListener("touchend", release, { passive: true });
    window.addEventListener("touchcancel", release, { passive: true });
    window.addEventListener(
      "wheel",
      function () {
        holdUntil = performance.now() + HOLD;
      },
      { passive: true },
    );
    // ロックの頼みは、画面が裏に回ると外れる(アプリの側も外す)。戻ってきたら頼み直す
    document.addEventListener("visibilitychange", function () {
      if (!playing || document.visibilityState !== "visible") return;
      if (lock) tellApp(true);
      else acquireLock();
    });

    route(true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
