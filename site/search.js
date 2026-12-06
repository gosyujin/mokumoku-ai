// ヘッダーの検索フォーム。
//   - 入力した語が出てくるページを、索引(search.json。tools/lib/search.ts が作る)から探し、本文の代わりに一覧で出す
//   - 入力の途中で、ページに出てくる語と、ページのタイトルを候補として出す(語を選ぶと入力に入り、タイトルを選ぶとそのページを開く)
//   - 狭い画面では、🔍 のボタンを押すまでフォームを畳んでおく(畳む・開くの見た目は style.css の .search-open)
// 索引は、フォームに初めて触れたときに取りに行く(ページを開いただけでは取らない)。
// 索引から取った値は textContent と href にだけ入れる(HTML として解釈させない)。
(function () {
  var script = document.currentScript;
  var header = document.querySelector(".site-header");
  var toggle = document.getElementById("search-toggle");
  var form = document.getElementById("site-search");
  var input = document.getElementById("search-input");
  var suggest = document.getElementById("search-suggest");
  var results = document.getElementById("search-results");
  var main = document.querySelector("main");
  if (!script || !header || !toggle || !form || !input || !suggest || !results || !main) return;

  var MAX_WORDS = 7; // 候補に出す語の数
  var MAX_TITLES = 3; // 候補に出すタイトルの数
  var MAX_RESULTS = 50; // 一覧に出すページの数
  var MAX_MATCHED = 3; // 1ページにつき「一致」に出す語の数
  var NOTE_DELAY = 150; // 入力が止まってから、候補の「Nページ」を数え始めるまでの時間(ミリ秒)

  var base = new URL(".", script.src); // サイトの根(このファイルの置き場所)
  var index = null; // 読み込んだ索引
  var loading = false;
  var failed = false;
  var options = []; // いま出している候補 { label, note, pick }
  var active = -1; // 矢印キーで選んでいる候補の番号(-1 は選んでいない)
  var counts = new Map(); // 候補の語 → その語を選んだときに出るページの数(一度数えたら覚えておく。索引は読み込んだあと変わらない)
  var noteTimer = 0; // 候補の「Nページ」を数えるタイマー

  /** 全角と半角、大文字と小文字の違いを無くす */
  function norm(s) {
    return s.normalize("NFKC").toLowerCase();
  }

  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function load() {
    if (index || loading) return;
    loading = true;
    failed = false;
    fetch(new URL("search.json", base))
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        index = {
          // 入力から探す語を切り出す正規表現。索引を作る側(tools/lib/search.ts)と同じものを、索引から受け取る
          word: new RegExp(json.pattern, "g"),
          pages: json.pages.map(function (p) {
            return { url: new URL(p[0], base).href, kind: p[1], date: p[2], title: p[3], lower: norm(p[3]) };
          }),
          words: json.words.map(function (w) {
            return { word: w[0], lower: norm(w[0]), pages: w[1].split(" ").map(Number) };
          }),
        };
      })
      .catch(function () {
        failed = true; // 次にフォームに触れたとき、もう一度取りに行く
      })
      .then(function () {
        loading = false;
        update();
      });
  }

  /** 入力から、探す語を切り出す(「仕組みを検証する」→「仕組み」「検証」)。助詞やひらがなだけの語は捨てる。索引を読み込んだあとにだけ呼ぶ */
  function needles(query) {
    var out = [];
    var seen = [];
    (query.normalize("NFKC").match(index.word) || []).forEach(function (n) {
      if (seen.indexOf(n.toLowerCase()) !== -1) return;
      seen.push(n.toLowerCase());
      out.push(n);
    });
    return out;
  }

  /**
   * 突き合わせに使う形。送り仮名で終わる語は、送り仮名を除いた部分で探す(「見出し」で「見出して」と書いたページも拾う)。
   * 除くと1文字になる語(高い・読み)は、当たりすぎるので、そのまま探す。
   */
  function stem(n) {
    var s = n.replace(/[\u3041-\u3096]+$/, "");
    return s.length >= 2 ? s : n;
  }

  /** 探す語(stem を通したもの)のすべてが、索引の語の一部として出てくるページ。ページの番号 → 一致した索引の語 */
  function hits(stems) {
    var hit = null;
    stems.forEach(function (n) {
      var found = new Map();
      index.words.forEach(function (w) {
        if (w.lower.indexOf(n) === -1) return;
        w.pages.forEach(function (p) {
          var list = found.get(p);
          if (list) list.push(w);
          else found.set(p, [w]);
        });
      });
      if (hit === null) {
        hit = found;
        return;
      }
      hit.forEach(function (list, p) {
        if (found.has(p)) hit.set(p, list.concat(found.get(p)));
        else hit.delete(p);
      });
    });
    return hit || new Map();
  }

  /** 探す語のすべてが出てくるページを、索引の並び順で返す */
  function search(ns) {
    var lowers = ns.map(function (n) {
      return n.toLowerCase();
    });
    var stems = lowers.map(stem);
    var hit = hits(stems);
    function exact(w) {
      return lowers.indexOf(w.lower) !== -1 || stems.indexOf(w.lower) !== -1 ? 1 : 0;
    }
    return Array.from(hit.keys())
      .sort(function (a, b) {
        return a - b;
      })
      .map(function (p) {
        // 「一致」には、探す語そのものを先に出す
        var words = hit.get(p).slice().sort(function (a, b) {
          return exact(b) - exact(a);
        });
        return {
          page: index.pages[p],
          matched: words.map(function (w) {
            return w.word;
          }),
        };
      });
  }

  // ---- 検索結果(本文の代わりに出す一覧) ----

  var status = el("p", "search-status");
  status.setAttribute("role", "status");
  var list = el("ul", "entry-list");
  var close = el("button", "search-close", "× 検索をやめる");
  close.type = "button";
  (function () {
    var head = el("div", "search-head");
    head.appendChild(el("h1", "", "検索結果"));
    head.appendChild(close);
    results.appendChild(head);
    results.appendChild(status);
    results.appendChild(list);
  })();

  function resultRow(r) {
    var li = el("li");
    var time = el("time", "", r.page.date);
    time.dateTime = r.page.date;
    // まとめの日付(2026-11・2026)は、見えない文字で日記の日付と同じ幅にする(一覧と同じ)
    var pad = "-00-00".slice(0, Math.max(0, 10 - r.page.date.length));
    if (pad) time.appendChild(el("span", "time-pad", pad));
    var title = el("span", "entry-title");
    var a = el("a", "", r.page.title);
    a.href = r.page.url;
    title.appendChild(a);
    title.appendChild(el("span", "search-kind", r.page.kind));
    var rest = r.matched.length - MAX_MATCHED;
    title.appendChild(
      el("span", "search-match", "一致: " + r.matched.slice(0, MAX_MATCHED).join("・") + (rest > 0 ? " ほか" + rest + "語" : "")),
    );
    li.appendChild(time);
    li.appendChild(title);
    return li;
  }

  function renderResults() {
    var query = input.value.trim();
    list.textContent = "";
    if (query === "") {
      results.hidden = true;
      main.hidden = false;
      return;
    }
    var ns = index ? needles(query) : [];
    if (!index) {
      status.textContent = failed ? "検索の索引を取得できませんでした。" : "索引を読み込んでいます…";
    } else if (ns.length === 0) {
      status.textContent = "英数字・カタカナ・漢字の語で探せます(ひらがなだけの語は探せません)。";
    } else {
      var found = search(ns);
      var label = ns
        .map(function (n) {
          return "「" + n + "」";
        })
        .join("");
      status.textContent =
        found.length === 0
          ? label + "が出てくるページは見つかりませんでした。"
          : label + "が出てくるページ: " + found.length + "件" + (found.length > MAX_RESULTS ? "(新しいほうから" + MAX_RESULTS + "件を表示。語を足すと絞り込めます)" : "");
      found.slice(0, MAX_RESULTS).forEach(function (r) {
        list.appendChild(resultRow(r));
      });
    }
    main.hidden = true;
    results.hidden = false;
  }

  // ---- 候補(サジェスト) ----

  function buildOptions() {
    options = [];
    if (!index) return;
    var value = input.value;
    // 語の候補: 入力の最後のひと区切りを含む語。同じ順位の中では、出てくるページが多い順(索引の並び順)
    //   0: 入力の全体を含む語(空白を含む用語。「store now」→「store now, decrypt later」)
    //   1: 前方一致  2: 語の途中の一致  3: 英数字の語の、区切りでない所の一致(「now」→「known」)
    var whole = norm(value.trim());
    var last = /(\S+)$/.exec(value);
    if (last) {
      var n = norm(last[1]);
      var ranks = [[], [], [], []];
      for (var i = 0; i < index.words.length && ranks[0].length + ranks[1].length < MAX_WORDS; i++) {
        var w = index.words[i];
        if (w.lower === n || w.lower === whole) continue;
        if (whole !== n && w.lower.indexOf(whole) !== -1) {
          ranks[0].push({ w: w, from: 0 });
          continue;
        }
        var at = w.lower.indexOf(n);
        if (at === -1) continue;
        var inside = at > 0 && /^[a-z0-9]/.test(n) && /[a-z0-9]/.test(w.lower.charAt(at - 1));
        ranks[at === 0 ? 1 : inside ? 3 : 2].push({ w: w, from: last.index });
      }
      ranks[0]
        .concat(ranks[1], ranks[2], ranks[3])
        .slice(0, MAX_WORDS)
        .forEach(function (c) {
          options.push({
            label: c.w.word,
            // 右に出す「Nページ」は、ここでは数えない(fillNotes が、入力が止まってから数える)
            count: c.w.word,
            pick: function () {
              input.value = value.slice(0, c.from) + c.w.word;
              update();
              closeSuggest();
            },
          });
        });
    }
    // タイトルの候補: 入力の全体を含むタイトル。選ぶと、そのページを開く
    if (whole === "") return;
    var count = 0;
    index.pages.some(function (p) {
      if (p.lower.indexOf(whole) === -1) return false;
      options.push({
        label: p.title,
        note: p.kind + " " + p.date,
        pick: function () {
          location.href = p.url;
        },
      });
      return ++count >= MAX_TITLES;
    });
  }

  function renderSuggest() {
    suggest.textContent = "";
    active = -1;
    input.removeAttribute("aria-activedescendant");
    options.forEach(function (o, i) {
      var li = el("li");
      li.id = "search-option-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.appendChild(el("span", "option-label", o.label));
      li.appendChild(el("span", "option-note", o.count === undefined ? o.note : counts.has(o.count) ? counts.get(o.count) + "ページ" : ""));
      // 押しても入力欄からフォーカスを外さない(外れると、click の前に候補が閉じる)
      li.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      li.addEventListener("click", function () {
        o.pick();
      });
      suggest.appendChild(li);
    });
    var open = options.length > 0 && document.activeElement === input;
    suggest.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    fillNotes();
  }

  /**
   * 語の候補の右に、その語を選んだときに出るページの数を入れる(「検証」は「形式検証」と書いたページも数える)。
   * 数えるには、候補1件ごとに索引を端から端まで見る。入力のたびに全部を数えると、索引が大きくなったときに入力がもたつくので、
   * 入力が止まってから、1件ずつ間を空けて数える(docs/decisions/2026-12-06-search-index.md)。
   */
  function fillNotes() {
    clearTimeout(noteTimer);
    var current = options; // 数えている間に候補が作り直されたら、やめる
    function next() {
      if (current !== options || suggest.hidden) return;
      for (var i = 0; i < current.length; i++) {
        var word = current[i].count;
        if (word === undefined || counts.has(word)) continue;
        counts.set(word, hits(needles(word).map(norm).map(stem)).size);
        suggest.children[i].lastChild.textContent = counts.get(word) + "ページ";
        noteTimer = setTimeout(next, 0);
        return;
      }
    }
    noteTimer = setTimeout(next, NOTE_DELAY);
  }

  function closeSuggest() {
    options = [];
    renderSuggest();
  }

  function setActive(i) {
    var items = suggest.children;
    if (active >= 0) items[active].setAttribute("aria-selected", "false");
    active = i;
    items[i].setAttribute("aria-selected", "true");
    items[i].scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", items[i].id);
  }

  /** 入力が変わるたびに、候補と検索結果を作り直す */
  function update() {
    buildOptions();
    renderSuggest();
    renderResults();
  }

  // ---- 狭い画面での折りたたみ ----

  function setOpen(open) {
    header.classList.toggle("search-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "検索フォームを閉じる" : "検索フォームを開く");
  }

  /** 検索をやめて、元のページの表示に戻す */
  function clearSearch() {
    input.value = "";
    setOpen(false);
    update();
  }

  toggle.addEventListener("click", function () {
    if (header.classList.contains("search-open")) {
      clearSearch();
      return;
    }
    setOpen(true);
    load();
    input.focus();
  });

  close.addEventListener("click", clearSearch);

  input.addEventListener("focus", function () {
    load();
    buildOptions();
    renderSuggest();
  });

  input.addEventListener("input", function () {
    load();
    update();
  });

  input.addEventListener("blur", function () {
    // 候補を押した click が先に届くよう、少し待ってから閉じる
    setTimeout(function () {
      if (document.activeElement !== input) closeSuggest();
    }, 150);
  });

  input.addEventListener("keydown", function (e) {
    // かな漢字変換の途中のキー(確定の Enter など)は IME のものなので、触らない
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (suggest.hidden) {
        buildOptions();
        renderSuggest();
      }
      var n = options.length;
      if (suggest.hidden || n === 0) return;
      e.preventDefault();
      setActive(e.key === "ArrowDown" ? (active + 1) % n : active <= 0 ? n - 1 : active - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!suggest.hidden && active >= 0) options[active].pick();
      else closeSuggest();
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (!suggest.hidden) closeSuggest();
      else clearSearch();
    }
  });

  // スマホのキーボードの「検索」キー。結果は入力のたびに出しているので、候補とキーボードを閉じるだけ
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    closeSuggest();
    input.blur();
  });

  // JavaScript が動くときだけフォームを出す(HTML では hidden にしてある)
  form.hidden = false;
  toggle.hidden = false;
})();
