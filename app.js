// app.js
(() => {
  // ---------- State ----------
  const now = new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  const yyyyMmDd = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const prettyMD = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
  const prettyYMD = (d) => `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;

  const KEYWORDS = ["絶対", "すぐ復職", "必ず", "当たり前", "無理", "怒り"];
  const LS = {
    settings: "returnwork_mock_settings_v1",
    guideNotes: "returnwork_mock_guide_notes_v1",
  };

  const defaultSettings = { theme: "dark", fontSize: "m", notifyEnabled: false };
  const loadSettings = () => {
    try {
      const raw = localStorage.getItem(LS.settings);
      return raw ? { ...defaultSettings, ...JSON.parse(raw) } : { ...defaultSettings };
    } catch {
      return { ...defaultSettings };
    }
  };
  const saveSettings = () => localStorage.setItem(LS.settings, JSON.stringify(state.settings));

  const loadGuideNotes = () => {
    try {
      const raw = localStorage.getItem(LS.guideNotes);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };
  const saveGuideNotes = () => localStorage.setItem(LS.guideNotes, JSON.stringify(state.guideNotes));

  const state = {
    screen: "chat",
    settings: loadSettings(),
    guideNotes: loadGuideNotes(),

    chat: {
      groupId: "g1",
      search: "",
      draft: "",
      proof: null, // { warning, suggestion }
      // Used when coming from flow template insert
      pendingPrefill: null,
      groups: [
        { id: "g1", name: "本人 ↔ 上司", badge: "new" },
        { id: "g2", name: "本人 ↔ 人事", badge: "" },
        { id: "g3", name: "本人 ↔ 産業医", badge: "" },
        { id: "g4", name: "内部メモ（関係者）", badge: "lock" },
      ],
      messages: {
        g1: [
          { id: "m1", date: "2026-01-28", who: "other", text: "体調はいかがですか？今週の生活リズムを一緒に整えていきましょう。", time: "09:10", read: true },
          { id: "m2", date: "2026-01-28", who: "me", text: "ありがとうございます。睡眠が少し乱れています。", time: "09:12", read: true },
          { id: "m3", date: "2026-01-31", who: "other", text: "来週、短時間勤務の案も検討しましょう。", time: "16:05", read: false },
        ],
        g2: [
          { id: "m1", date: "2026-01-30", who: "other", text: "手続き関連で不明点があればここで相談ください。", time: "11:22", read: true },
        ],
        g3: [
          { id: "m1", date: "2026-01-29", who: "other", text: "通院状況と睡眠状況を次回の面談で確認します。", time: "13:40", read: true },
        ],
        g4: [
          { id: "m1", date: "2026-01-31", who: "other", text: "【内部】本人には見せないメモ例：負荷要因ヒアリング継続。", time: "18:10", read: true },
        ],
      },
      attachments: [
        { id: "a1", date: "2026-01-28", name: "診断書_サンプル.pdf", type: "pdf" },
        { id: "a2", date: "2026-01-29", name: "通勤経路_スクショ.png", type: "img" },
        { id: "a3", date: "2026-01-31", name: "面談メモ.txt", type: "txt" },
      ],
    },

    life: {
      view: "calendar", // calendar | list
      // Kanban lanes: Morning / Afternoon / Evening
      lanes: [
        { id: "morning", name: "午前（6:00〜12:00）" },
        { id: "afternoon", name: "午後（12:00〜18:00）" },
        { id: "evening", name: "夜（18:00〜24:00）" },
      ],
      // entries keyed by date, then lane list
      entries: {
        "2026-01-31": [
          { id: "e1", lane: "morning", cat: "sleep", title: "睡眠", duration: 6, note: "途中覚醒あり" },
          { id: "e2", lane: "afternoon", cat: "out", title: "外出", duration: 2, note: "散歩 30分 + 買い物" },
          { id: "e3", lane: "evening", cat: "meal", title: "食事", duration: 1, note: "自炊" },
        ],
        "2026-02-01": [
          { id: "e4", lane: "morning", cat: "sleep", title: "睡眠", duration: 7, note: "比較的良好" },
          { id: "e5", lane: "afternoon", cat: "work", title: "作業", duration: 1.5, note: "資料整理（短時間）" },
          { id: "e6", lane: "evening", cat: "free", title: "自由入力", duration: 1, note: "読書" },
        ],
      },
      selectedDate: yyyyMmDd(now),
    },

    interview: {
      open: "step1",
      data: {
        sleep: "6〜7時間",
        meds: "あり（詳細は面談で）",
        commute: "",
        concerns: "",
      },
    },

    plan: {
      checks: {
        workHours: false,
        taskScope: true,
        followUp: false,
      },
      data: {
        decidedBy: "人事",
        decidedAt: "2026-01-25",
        nextReview: "2026-02-10",
      },
    },

    flow: {
      step: "start",
      answerTrail: [],
      chosenTemplateId: "t1",
      chosenChatGroupId: "g1",
      templates: [
        {
          id: "t1",
          name: "体調変化の共有",
          text: "【共有】本日、体調に変化がありました。状況：＿＿＿ / 困っている点：＿＿＿ / 相談したいこと：＿＿＿",
        },
        {
          id: "t2",
          name: "面談日程の相談",
          text: "【面談日程】候補日：＿＿＿（複数可） / 希望時間帯：＿＿＿ / 留意点：＿＿＿",
        },
        {
          id: "t3",
          name: "復職条件の確認",
          text: "【復職条件確認】勤務時間：＿＿＿ / 業務範囲：＿＿＿ / 配慮事項：＿＿＿",
        },
      ],
    },

    guide: {
      toc: [
        { id: "g-1", title: "0. 全体フロー（休業→復職→定着）" },
        { id: "g-2", title: "1. 休業開始時の対応" },
        { id: "g-3", title: "2. 復職可否の判断" },
        { id: "g-4", title: "3. 試し出勤・リワーク" },
        { id: "g-5", title: "4. 復職直後のフォロー" },
        { id: "g-6", title: "5. 定着支援（再発予防）" },
      ],
      activeId: "g-1",
      search: "",
      content: {
        "g-1": "手引きの要点を「いつ/誰が/何を」の形で整理します。ここはダミー本文です。チェックリストと連絡先の分岐を用意します。",
        "g-2": "休業開始時：本人への説明、就業規則の案内、連絡頻度の合意など。ここはダミー本文です。",
        "g-3": "復職可否：主治医意見書、産業医面談、業務適合性の確認。ここはダミー本文です。",
        "g-4": "試し出勤：短時間勤務、段階的な業務復帰。ここはダミー本文です。",
        "g-5": "復職直後：週次フォロー、負荷調整、記録の確認。ここはダミー本文です。",
        "g-6": "定着：再発兆候の早期察知、支援プランの見直し。ここはダミー本文です。",
      },
    },

    ai: {
      examples: [
        "上司への連絡文をやわらかく整えて",
        "生活記録の書き方の例を出して",
        "復職面談で伝えるポイントを整理して",
        "不安が強い日の過ごし方のヒントは？（UIのみ）",
      ],
      draft: "",
      log: [
        { who: "bot", text: "AIチャット（UIのみ）です。ここではダミー応答が返ります。" },
      ],
    },

    // mini calendar events mapping
    miniEvents: {
      // date -> {screen, anchor, label}
      "2026-02-01": { screen: "life", anchor: "lifeAnchor", label: "生活記録チェック" },
      "2026-02-05": { screen: "interview", anchor: "interviewAnchor", label: "面談予定（ダミー）" },
      "2026-02-10": { screen: "plan", anchor: "planAnchor", label: "プラン見直し（ダミー）" },
    },
  };

  // ---------- DOM ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const appEl = $("#app");
  const sideDynamicEl = $("#sideDynamic");
  const miniCalEl = $("#miniCalendar");
  const mainContentEl = $("#mainContent");
  const screenTitleEl = $("#screenTitle");
  const screenDescEl = $("#screenDesc");
  const btnExport = $("#btnExport");
  const btnBack = $("#btnBack");
  const btnSettingsIcon = $("#btnSettingsIcon");

  // modal
  const modalOverlay = $("#modalOverlay");
  const modalTitle = $("#modalTitle");
  const modalSub = $("#modalSub");
  const modalBody = $("#modalBody");
  const modalClose = $("#modalClose");
  const modalCancel = $("#modalCancel");
  const modalOk = $("#modalOk");

  // toasts
  const toastsEl = $("#toasts");

  // ---------- UI Helpers ----------
  function toast(title, detail = "", type = "info", ms = 2200) {
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `
      <div class="t-title">${escapeHtml(title)}</div>
      ${detail ? `<div class="muted small">${escapeHtml(detail)}</div>` : ""}
    `;
    toastsEl.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      el.style.transition = "all .25s ease";
      setTimeout(() => el.remove(), 260);
    }, ms);
  }

  function openModal({ title, sub = "", bodyHtml = "", okText = "OK", cancelText = "閉じる", onOk = null }) {
    modalTitle.textContent = title;
    modalSub.textContent = sub;
    modalBody.innerHTML = bodyHtml;
    modalOk.textContent = okText;
    modalCancel.textContent = cancelText;
    modalOverlay.classList.remove("hidden");
    modalOverlay.setAttribute("aria-hidden", "false");

    const cleanup = () => {
      modalOverlay.classList.add("hidden");
      modalOverlay.setAttribute("aria-hidden", "true");
      modalOk.onclick = null;
    };

    modalOk.onclick = () => {
      if (onOk) onOk();
      cleanup();
    };

    modalClose.onclick = cleanup;
    modalCancel.onclick = cleanup;
    modalOverlay.onclick = (e) => {
      if (e.target === modalOverlay) cleanup();
    };
    document.addEventListener("keydown", function esc(e) {
      if (e.key === "Escape") {
        cleanup();
        document.removeEventListener("keydown", esc);
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setScreen(screen) {
    state.screen = screen;
    // clear chat proof UI when leaving screen
    if (screen !== "chat") state.chat.proof = null;

    renderAll();
    // keep nav highlight
    $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.screen === screen));
  }

  function applySettingsToApp() {
    appEl.dataset.theme = state.settings.theme;
    appEl.dataset.font = state.settings.fontSize;
    saveSettings();
  }

  // ---------- Mini Calendar ----------
  function renderMiniCalendar() {
    const d = new Date();
    const y = d.getFullYear();
    const m = d.getMonth();
    const first = new Date(y, m, 1);
    const last = new Date(y, m + 1, 0);

    const startDow = first.getDay(); // 0 Sun
    const daysInMonth = last.getDate();
    const todayKey = yyyyMmDd(d);

    const dow = ["日", "月", "火", "水", "木", "金", "土"];

    const dotsFor = (dateKey) => {
      const ev = state.miniEvents[dateKey];
      if (!ev) return "";
      // show 1-2 dots depending on screen type (dummy)
      const t = ev.screen === "interview" ? "danger" : ev.screen === "plan" ? "warn" : "";
      return `<div class="mini-cal__dots">
        <span class="mini-cal__dot ${t}"></span>
        ${ev.screen === "life" ? `<span class="mini-cal__dot"></span>` : ""}
      </div>`;
    };

    let grid = "";
    // dows
    grid += dow.map((w) => `<div class="mini-cal__dow">${w}</div>`).join("");

    // padding
    for (let i = 0; i < startDow; i++) {
      grid += `<div class="mini-cal__day muted" data-empty="1"></div>`;
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${y}-${pad2(m + 1)}-${pad2(day)}`;
      const isToday = key === todayKey;
      const hasEvent = !!state.miniEvents[key];
      grid += `
        <div class="mini-cal__day ${isToday ? "today" : ""}" data-date="${key}" title="${hasEvent ? state.miniEvents[key].label + "（クリックで移動）" : "日付（ダミー）"}">
          ${day}
          ${dotsFor(key)}
        </div>
      `;
    }

    miniCalEl.innerHTML = `
      <div class="mini-cal__header">
        <div class="mini-cal__title">${y}/${pad2(m + 1)}</div>
        <button class="btn ghost small" id="miniToday" title="今日へ（ダミー）">今日</button>
      </div>
      <div class="mini-cal__grid">${grid}</div>
      <div class="muted small" style="margin-top:8px;">赤枠＝今日 / ドット＝予定（ダミー）</div>
    `;

    $("#miniToday").onclick = () => {
      toast("今日を表示", "ミニカレンダーは簡易表示です", "info");
    };

    $$(".mini-cal__day", miniCalEl).forEach((cell) => {
      const dateKey = cell.dataset.date;
      if (!dateKey) return;
      cell.onclick = () => {
        const ev = state.miniEvents[dateKey];
        if (!ev) {
          toast("予定なし", `${dateKey}`, "info");
          return;
        }
        // “飛ぶ風”：画面切替 → アンカーへスクロール
        setScreen(ev.screen);
        // small delay to allow render; use requestAnimationFrame
        requestAnimationFrame(() => {
          const anchor = document.getElementById(ev.anchor);
          if (anchor) anchor.scrollIntoView({ behavior: "smooth", block: "start" });
          toast("予定へ移動", `${ev.label}`, "info");
          if (ev.screen === "life") state.life.selectedDate = dateKey;
          renderAll(); // reflect selected date
        });
      };
    });
  }

  // ---------- Sidebar dynamic render ----------
  function renderSideDynamic() {
    // Wrap in a card-like block for consistency
    if (state.screen === "chat") {
      sideDynamicEl.innerHTML = `
        <div class="card side-block">
          <div class="side-block__title">
            <span>グループ一覧</span>
            <button class="btn ghost small" id="btnNewGroup" title="未実装（新規グループ作成）">＋</button>
          </div>
          <div class="muted small">Discord風：グループ選択→右にチャット</div>
          <div class="list" id="groupList"></div>
        </div>
      `;
      $("#btnNewGroup").onclick = () => toast("未実装です", "新規グループ作成は未実装です", "warn");

      const list = $("#groupList");
      state.chat.groups.forEach((g) => {
        const item = document.createElement("div");
        item.className = "list-item" + (g.id === state.chat.groupId ? " active" : "");
        item.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:3px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <b>${escapeHtml(g.name)}</b>
              ${g.badge ? `<span class="badge ${g.badge}">${g.badge === "new" ? "NEW" : "内部"}</span>` : ""}
            </div>
            <small class="muted"># チャンネル風（ダミー）</small>
          </div>
          <span class="badge">›</span>
        `;
        item.onclick = () => {
          state.chat.groupId = g.id;
          state.chat.search = "";
          state.chat.proof = null;
          renderAll();
        };
        list.appendChild(item);
      });
      return;
    }

    if (state.screen === "life") {
      sideDynamicEl.innerHTML = `
        <div class="card side-block">
          <div class="side-block__title">
            <span>生活記録カレンダー</span>
            <span class="badge" title="休職満了までしか表示しない“風”">満了まで</span>
          </div>
          <div class="muted small">年/月タブ風（簡易）</div>
          <div class="row wrap">
            <button class="btn ghost small" id="lifeYearTab" title="未実装（年切替）">年</button>
            <button class="btn ghost small" id="lifeMonthTab" title="未実装（月切替）">月</button>
            <span class="muted small">選択日: <b>${escapeHtml(state.life.selectedDate)}</b></span>
          </div>
          <div id="lifeSideDates" class="list" style="margin-top:6px;"></div>
        </div>
      `;
      $("#lifeYearTab").onclick = () => toast("未実装です", "年の切替は未実装です", "warn");
      $("#lifeMonthTab").onclick = () => toast("未実装です", "月の切替は未実装です", "warn");

      const dates = Object.keys(state.life.entries).sort().slice(-10).reverse();
      const container = $("#lifeSideDates");
      dates.forEach((k) => {
        const it = document.createElement("div");
        it.className = "list-item" + (k === state.life.selectedDate ? " active" : "");
        const count = state.life.entries[k].length;
        it.innerHTML = `
          <div>
            <b>${escapeHtml(k)}</b>
            <div class="muted small">記録: ${count} 件</div>
          </div>
          <span class="badge">表示</span>
        `;
        it.onclick = () => {
          state.life.selectedDate = k;
          renderAll();
          const anchor = document.getElementById("lifeAnchor");
          if (anchor) anchor.scrollIntoView({ behavior: "smooth", block: "start" });
        };
        container.appendChild(it);
      });
      return;
    }

    if (state.screen === "guide") {
      sideDynamicEl.innerHTML = `
        <div class="card side-block">
          <div class="side-block__title">
            <span>目次</span>
            <button class="btn ghost small" id="btnGuidePin" title="未実装（ピン留め）">📌</button>
          </div>
          <input class="input" id="guideSideSearch" placeholder="目次を検索（簡易）" value="${escapeHtml(state.guide.search)}" />
          <div class="list" id="guideToc"></div>
        </div>
      `;
      $("#btnGuidePin").onclick = () => toast("未実装です", "ピン留めは未実装です", "warn");

      $("#guideSideSearch").oninput = (e) => {
        state.guide.search = e.target.value;
        renderSideDynamic();
        renderGuideMain(); // keep in sync
      };

      const list = $("#guideToc");
      const q = state.guide.search.trim();
      const items = state.guide.toc.filter((x) => !q || x.title.includes(q));
      items.forEach((x) => {
        const it = document.createElement("div");
        it.className = "list-item" + (x.id === state.guide.activeId ? " active" : "");
        it.innerHTML = `
          <div>
            <b>${escapeHtml(x.title)}</b>
            <div class="muted small">クリックでジャンプ</div>
          </div>
          <span class="badge">↘</span>
        `;
        it.onclick = () => {
          state.guide.activeId = x.id;
          renderAll();
          const anchor = document.getElementById("guideAnchor");
          if (anchor) anchor.scrollIntoView({ behavior: "smooth", block: "start" });
        };
        list.appendChild(it);
      });
      return;
    }

    if (state.screen === "ai") {
      sideDynamicEl.innerHTML = `
        <div class="card side-block">
          <div class="side-block__title"><span>質問例</span><span class="badge">UI</span></div>
          <div class="muted small">クリックで入力欄に挿入</div>
          <div class="list" id="aiExamples"></div>
        </div>
      `;
      const list = $("#aiExamples");
      state.ai.examples.forEach((ex) => {
        const it = document.createElement("div");
        it.className = "list-item";
        it.innerHTML = `<div><b>${escapeHtml(ex)}</b><div class="muted small">→ 右の入力欄へ</div></div><span class="badge">＋</span>`;
        it.onclick = () => {
          state.ai.draft = ex;
          renderAiMain();
          toast("入力に挿入", "自動送信はしません", "info");
          const input = $("#aiInput");
          if (input) input.focus();
        };
        list.appendChild(it);
      });
      return;
    }

    // default: show a quick help panel
    sideDynamicEl.innerHTML = `
      <div class="card side-block">
        <div class="side-block__title"><span>ヒント</span><span class="badge">案内</span></div>
        <div class="muted small">左のメニューから機能を選びます。</div>
        <div class="list">
          <div class="list-item" id="help1" title="未実装（操作ガイド）">
            <div><b>操作ガイド</b><div class="muted small">よくある操作の説明（未実装）</div></div>
            <span class="badge">?</span>
          </div>
          <div class="list-item" id="help2" title="未実装（問い合わせ）">
            <div><b>問い合わせ</b><div class="muted small">サポート窓口（未実装）</div></div>
            <span class="badge">↗</span>
          </div>
        </div>
      </div>
    `;
    $("#help1").onclick = () => toast("未実装です", "操作ガイドは未実装です", "warn");
    $("#help2").onclick = () => toast("未実装です", "問い合わせは未実装です", "warn");
  }

  // ---------- Main header ----------
  function renderHeader() {
    const map = {
      chat: { t: "チャット", d: "グループを選ぶと右にチャットが表示されます。" },
      life: { t: "生活記録", d: "カレンダー/リスト切替、タイムライン風カンバンで記録します。" },
      interview: { t: "復職面談問診票", d: "アコーディオン/ステップ形式で入力します（通勤ルートは未実装）。" },
      plan: { t: "復帰支援プラン", d: "誰が/いつ確認して決めたかが見える形で整理します。" },
      flow: { t: "相談・連絡フロー", d: "質問→選択肢で誘導し、テンプレ文をチャットに挿入します。" },
      guide: { t: "社内復職手引き", d: "検索・目次ジャンプ・メモ（localStorage）付きの閲覧UIです。" },
      ai: { t: "AIチャット（UI）", d: "実AIは呼びません。ダミー応答のチャットUIです。" },
      settings: { t: "設定", d: "外観・文字サイズなどを切り替えます（通知/エクスポートは未実装）。" },
    };
    const meta = map[state.screen] || { t: "画面", d: "" };
    screenTitleEl.textContent = meta.t;
    screenDescEl.textContent = meta.d;
  }

  // ---------- Main content render ----------
  function renderMain() {
    // always show export button; clicking is toast
    btnExport.onclick = () => toast("未実装です", "エクスポートは未実装です（UIのみ）", "warn");
    btnBack.onclick = () => toast("未実装です", "戻る動作は未実装です（UIのみ）", "warn");
    btnSettingsIcon.onclick = () => setScreen("settings");

    mainContentEl.innerHTML = "";
    if (state.screen === "chat") return renderChatMain();
    if (state.screen === "life") return renderLifeMain();
    if (state.screen === "interview") return renderInterviewMain();
    if (state.screen === "plan") return renderPlanMain();
    if (state.screen === "flow") return renderFlowMain();
    if (state.screen === "guide") return renderGuideMain();
    if (state.screen === "ai") return renderAiMain();
    if (state.screen === "settings") return renderSettingsMain();
  }

  function renderChatMain() {
    const group = state.chat.groups.find((g) => g.id === state.chat.groupId);
    const msgs = state.chat.messages[state.chat.groupId] || [];

    const groupedDates = Array.from(new Set(msgs.map((m) => m.date)));
    const buildLog = () => {
      // filter by search (simple)
      const q = state.chat.search.trim();
      const filtered = !q ? msgs : msgs.filter((m) => m.text.includes(q));
      const dates = Array.from(new Set(filtered.map((m) => m.date)));

      let html = "";
      dates.forEach((date) => {
        const dayMsgs = filtered.filter((m) => m.date === date);
        html += `<div class="day-sep"><span>${escapeHtml(date)}（${escapeHtml(dateToJpDay(date))}）</span></div>`;
        dayMsgs.forEach((m) => {
          const whoClass = m.who === "me" ? "me" : "other";
          html += `
            <div class="bubble-row ${whoClass}">
              <div class="bubble ${whoClass}">
                <div>${escapeHtml(m.text)}</div>
                <div class="meta">
                  <span>${escapeHtml(m.time)}</span>
                  ${m.who === "me"
                    ? `<span class="read" title="既読表示（ダミー）">
                        <span class="check">${m.read ? "✓✓" : "✓"}</span>
                        <span>${m.read ? "既読" : "未読"}</span>
                      </span>`
                    : ""
                  }
                </div>
              </div>
            </div>
          `;
        });
      });
      if (!filtered.length) {
        html += `<div class="muted small">検索条件に一致するメッセージがありません。</div>`;
      }
      return html;
    };

    mainContentEl.innerHTML = `
      <div id="chatAnchor"></div>

      <section class="card section">
        <div class="chat-head">
          <div class="chat-meta">
            <span class="pill">${escapeHtml(group?.name || "グループ")}</span>
            <span class="pill ${state.chat.groupId === "g4" ? "warn" : "ok"}" title="内部メモグループは表示制御が必要（ここではダミー）">
              ${state.chat.groupId === "g4" ? "内部メモ（ダミー）" : "本人表示（ダミー）"}
            </span>
            <span class="muted small">日付セパレータ / 吹き出し / 既読が“それっぽく”</span>
          </div>
          <div class="row">
            <input id="chatSearch" class="input" style="width:220px" placeholder="検索（簡易フィルタ）" value="${escapeHtml(state.chat.search)}" />
            <button id="btnAttachList" class="btn" title="添付一覧モーダル（ダミー）">📎 添付一覧</button>
          </div>
        </div>

        <div id="chatLog" class="chat-log">${buildLog()}</div>
      </section>

      <section class="card section">
        <h2>送信</h2>
        <p class="desc muted">添付/通話はボタンのみ（未実装）。送信後、特定キーワードがあると校正UIが出ます。</p>

        <div class="chat-compose">
          <textarea id="chatDraft" placeholder="メッセージを入力（例：今週の体調は…）">${escapeHtml(state.chat.draft)}</textarea>

          <div class="compose-actions">
            <div class="left">
              <button id="btnAttach" class="btn" title="未実装（画像/PDFアップロード）">📎 添付</button>
              <button id="btnCall" class="btn" title="未実装（通話）">📞 通話</button>
              <button id="btnTemplate" class="btn" title="未実装（テンプレ管理）">🧾 テンプレ</button>
            </div>
            <div class="right">
              <button id="btnSend" class="btn primary">送信</button>
            </div>
          </div>

          <div id="proofZone">
            ${state.chat.proof ? renderProofHtml(state.chat.proof) : ""}
          </div>
        </div>
      </section>
    `;

    // wire
    const chatLog = $("#chatLog");
    chatLog.scrollTop = chatLog.scrollHeight;

    $("#chatSearch").oninput = (e) => {
      state.chat.search = e.target.value;
      renderChatMain();
    };

    // apply pending prefill if any
    if (state.chat.pendingPrefill) {
      state.chat.draft = state.chat.pendingPrefill;
      state.chat.pendingPrefill = null;
      // rerender to show filled draft
      renderChatMain();
      toast("テンプレを挿入しました", "チャット入力欄に反映（自動送信はしません）", "info");
      return;
    }

    $("#chatDraft").oninput = (e) => (state.chat.draft = e.target.value);

    $("#btnAttach").onclick = () => toast("未実装です", "画像/PDFのアップロードは未実装です", "warn");
    $("#btnCall").onclick = () => toast("未実装です", "通話は未実装です", "warn");
    $("#btnTemplate").onclick = () => toast("未実装です", "テンプレ管理は未実装です（フローから挿入は可能）", "warn");

    $("#btnAttachList").onclick = () => {
      const items = state.chat.attachments
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1))
        .map((a) => `
          <div class="attach-item">
            <div>
              <b>${escapeHtml(a.name)}</b>
              <div class="muted small">添付日: ${escapeHtml(a.date)} / 種別: ${escapeHtml(a.type)}</div>
            </div>
            <button class="btn ghost small" data-aid="${a.id}" title="未実装（プレビュー）">表示</button>
          </div>
        `)
        .join("");

      openModal({
        title: "添付一覧（ダミー）",
        sub: "画像検索・添付履歴の“それっぽい”UI（実ファイルはありません）",
        bodyHtml: `<div class="attach-list">${items || `<div class="muted small">添付がありません。</div>`}</div>`,
        okText: "閉じる",
        cancelText: "閉じる",
        onOk: null,
      });

      // delegate preview buttons
      setTimeout(() => {
        $$("#modalBody [data-aid]").forEach((b) => {
          b.onclick = () => toast("未実装です", "添付プレビューは未実装です", "warn");
        });
      }, 0);
    };

    $("#btnSend").onclick = () => {
      const text = (state.chat.draft || "").trim();
      if (!text) {
        toast("入力が空です", "メッセージを入力してください", "warn");
        return;
      }

      // check keywords
      const hit = KEYWORDS.find((k) => text.includes(k));
      if (hit) {
        state.chat.proof = {
          warning: `キーワード「${hit}」が含まれています。強い言い切りに見える可能性があります。`,
          suggestion: softenText(text),
        };
        toast("校正の確認", "警告と修正案を表示しました", "warn");
        renderChatMain();
        return;
      }

      pushChatMessage(text);
      state.chat.draft = "";
      state.chat.proof = null;
      toast("送信しました（ダミー）", group?.name || "", "info");
      renderChatMain();
    };

    // proof zone buttons
    const fixBtn = $("#btnFixSend");
    if (fixBtn) {
      fixBtn.onclick = () => {
        const t = ($("#proofText")?.value || "").trim();
        if (!t) return toast("修正案が空です", "テキストを入力してください", "warn");
        pushChatMessage(t);
        state.chat.draft = "";
        state.chat.proof = null;
        toast("修正して送信（ダミー）", "やわらかい表現で送信しました", "info");
        renderChatMain();
      };
    }
    const cancelProof = $("#btnCancelProof");
    if (cancelProof) {
      cancelProof.onclick = () => {
        state.chat.proof = null;
        renderChatMain();
      };
    }
  }

  function renderProofHtml(proof) {
    return `
      <div class="proof">
        <strong>⚠ 校正チェック</strong>
        <div class="muted small">${escapeHtml(proof.warning)}</div>
        <textarea id="proofText" class="input" style="min-height:88px;">${escapeHtml(proof.suggestion)}</textarea>
        <div class="row between">
          <button id="btnCancelProof" class="btn ghost">今回はそのまま戻る</button>
          <button id="btnFixSend" class="btn primary">修正して送信</button>
        </div>
      </div>
    `;
  }

  function softenText(text) {
    // very simple softener
    let t = text;
    t = t.replaceAll("絶対", "できれば");
    t = t.replaceAll("すぐ復職", "状況を見ながら復職");
    t = t.replaceAll("必ず", "可能な範囲で");
    t = t.replaceAll("当たり前", "一般的には");
    t = t.replaceAll("無理", "難しいかもしれません");
    t = t.replaceAll("怒り", "不快感");
    // add gentle prefix if not exists
    if (!t.startsWith("お忙しいところ恐れ入りますが")) {
      t = "お忙しいところ恐れ入りますが、" + t;
    }
    return t;
  }

  function pushChatMessage(text) {
    const gid = state.chat.groupId;
    const list = state.chat.messages[gid] || (state.chat.messages[gid] = []);
    const d = new Date();
    const date = yyyyMmDd(d);
    const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    const id = `m_${Math.random().toString(16).slice(2)}`;
    list.push({ id, date, who: "me", text, time, read: false });

    // mark previous other as read (dummy), and set this as read after a moment (dummy)
    setTimeout(() => {
      const myMsg = list.find((m) => m.id === id);
      if (myMsg) myMsg.read = true;
      renderChatMain();
    }, 800);
  }

  function dateToJpDay(ymd) {
    const [y, m, d] = ymd.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return ["日", "月", "火", "水", "木", "金", "土"][dt.getDay()];
  }

  // ---------- LIFE ----------
  function renderLifeMain() {
    const dateKey = state.life.selectedDate;
    const items = state.life.entries[dateKey] || [];
    const byLane = (laneId) => items.filter((x) => x.lane === laneId);

    mainContentEl.innerHTML = `
      <div id="lifeAnchor"></div>

      <section class="card section">
        <div class="row between wrap">
          <div>
            <h2>表示</h2>
            <p class="desc muted">カレンダー形式 / リスト形式（トグル）。タイムラインはカンバン風（横スクロール）。</p>
          </div>
          <div class="row wrap">
            <div class="toggle" title="表示切替（UI）">
              <button id="lifeViewCal" class="${state.life.view === "calendar" ? "active" : ""}">カレンダー</button>
              <button id="lifeViewList" class="${state.life.view === "list" ? "active" : ""}">リスト</button>
            </div>
            <button id="btnLifeExport" class="btn" title="未実装（生活記録エクスポート）">🧾 生活記録を保存</button>
          </div>
        </div>

        <div class="card section" style="padding:12px; margin-top:10px;">
          <div class="row between wrap">
            <div>
              <b>選択日: ${escapeHtml(dateKey)}</b>
              <div class="muted small">休職満了までしか表示しない“風”のUI（実ロジックは無し）</div>
            </div>
            <button id="btnPickDate" class="btn ghost" title="未実装（詳細カレンダー）">日付を選ぶ（未実装）</button>
          </div>

          <div id="lifeViewArea" style="margin-top:10px;"></div>
        </div>
      </section>

      <section class="card section">
        <div class="row between wrap">
          <div>
            <h2>カンバン（タイムライン風）</h2>
            <p class="desc muted">30分/1時間刻みっぽい目盛り → カード追加 → 時間入力で幅が変わる（見せ方重視）。</p>
          </div>
          <div class="row wrap">
            <button id="btnAddLife" class="btn primary">＋ カード追加</button>
          </div>
        </div>

        <div class="timeline">
          <div class="time-scale" aria-hidden="true">
            ${["6:00","7:00","8:00","9:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00"].map(t=>`<div class="tick">${t}</div>`).join("")}
          </div>

          <div class="lanes">
            ${state.life.lanes.map(l => `
              <div class="lane">
                <div class="lane-head">
                  <b>${escapeHtml(l.name)}</b>
                  <span class="pill" title="カテゴリ色は固定（ダミー）">
                    <span class="dot ok"></span>睡眠
                    <span class="dot" style="background:var(--primary)"></span>外出
                    <span class="dot warn"></span>食事
                    <span class="dot danger"></span>作業
                  </span>
                </div>
                <div class="cards-row" data-lane="${escapeHtml(l.id)}">
                  ${byLane(l.id).map(x => `
                    <div class="life-card" data-id="${escapeHtml(x.id)}" data-cat="${escapeHtml(x.cat)}" style="--dur:${Number(x.duration) || 1}">
                      <button class="x" title="削除" data-del="${escapeHtml(x.id)}">×</button>
                      <div class="cap">
                        <div class="cat"><b>${escapeHtml(x.title)}</b> <span class="badge">${escapeHtml(x.cat)}</span></div>
                        <div class="dur">${escapeHtml(String(x.duration))}h</div>
                      </div>
                      <div class="note">💬 ${escapeHtml(x.note || "（コメントなし）")}</div>
                      <div class="row" style="margin-top:8px;">
                        <label class="muted small" style="min-width:90px;">時間（h）</label>
                        <input class="input" style="width:120px;" type="number" step="0.5" min="0.5" value="${escapeHtml(String(x.duration))}" data-dur="${escapeHtml(x.id)}" title="入力でカード幅が変わります" />
                      </div>
                    </div>
                  `).join("") || `<div class="muted small">この時間帯の記録はまだありません。</div>`}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;

    $("#btnLifeExport").onclick = () => toast("未実装です", "生活記録のエクスポートは未実装です", "warn");
    $("#btnPickDate").onclick = () => toast("未実装です", "詳細カレンダー選択は未実装です", "warn");

    $("#lifeViewCal").onclick = () => { state.life.view = "calendar"; renderLifeMain(); };
    $("#lifeViewList").onclick = () => { state.life.view = "list"; renderLifeMain(); };

    renderLifeViewArea();

    $("#btnAddLife").onclick = () => {
      openModal({
        title: "生活カードを追加（ダミー）",
        sub: "テンプレ（睡眠/外出/食事/作業/自由入力）を選んで追加",
        bodyHtml: `
          <div class="row top" style="gap:12px; flex-wrap:wrap;">
            <div style="flex:1; min-width:220px;">
              <label class="muted small">テンプレ</label>
              <select id="lifeTpl" class="input">
                <option value="sleep">睡眠</option>
                <option value="out">外出</option>
                <option value="meal">食事</option>
                <option value="work">作業</option>
                <option value="free">自由入力</option>
              </select>
            </div>
            <div style="flex:1; min-width:220px;">
              <label class="muted small">時間帯</label>
              <select id="lifeLane" class="input">
                ${state.life.lanes.map(l => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.name)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="row top" style="gap:12px; flex-wrap:wrap; margin-top:10px;">
            <div style="flex:1; min-width:220px;">
              <label class="muted small">時間（h）</label>
              <input id="lifeDur" class="input" type="number" step="0.5" min="0.5" value="1" />
            </div>
            <div style="flex:2; min-width:260px;">
              <label class="muted small">コメント</label>
              <input id="lifeNote" class="input" placeholder="例：散歩 30分 / 眠気が強い など" />
            </div>
          </div>
          <div class="muted small" style="margin-top:10px;">※保存すると右のカードとして追加されます（ローカルのみ）</div>
        `,
        okText: "追加",
        cancelText: "キャンセル",
        onOk: () => {
          const cat = $("#lifeTpl").value;
          const lane = $("#lifeLane").value;
          const duration = Number($("#lifeDur").value) || 1;
          const note = $("#lifeNote").value || "";
          const titleMap = { sleep: "睡眠", out: "外出", meal: "食事", work: "作業", free: "自由入力" };
          const entry = {
            id: `e_${Math.random().toString(16).slice(2)}`,
            lane,
            cat,
            title: titleMap[cat] || "自由入力",
            duration: Math.max(0.5, duration),
            note,
          };
          const key = state.life.selectedDate;
          state.life.entries[key] = state.life.entries[key] || [];
          state.life.entries[key].push(entry);
          toast("追加しました", `${state.life.selectedDate} / ${entry.title}`, "info");
          renderLifeMain();
        },
      });
    };

    // duration input changes card width
    $$("[data-dur]").forEach((inp) => {
      inp.oninput = (e) => {
        const id = e.target.dataset.dur;
        const val = Math.max(0.5, Number(e.target.value) || 1);
        const key = state.life.selectedDate;
        const arr = state.life.entries[key] || [];
        const item = arr.find((x) => x.id === id);
        if (item) item.duration = val;
        // update width quickly by re-rendering only main (fine for mock)
        renderLifeMain();
      };
    });

    // delete
    $$("[data-del]").forEach((btn) => {
      btn.onclick = (e) => {
        const id = e.target.dataset.del;
        const key = state.life.selectedDate;
        const arr = state.life.entries[key] || [];
        state.life.entries[key] = arr.filter((x) => x.id !== id);
        toast("削除しました", `id=${id}`, "info");
        renderLifeMain();
      };
    });
  }

  function renderLifeViewArea() {
    const key = state.life.selectedDate;
    const items = (state.life.entries[key] || []).slice();

    const wrap = $("#lifeViewArea");
    if (!wrap) return;

    if (state.life.view === "calendar") {
      wrap.innerHTML = `
        <div class="row between wrap">
          <span class="muted small">カレンダー形式（簡易）：この日の記録件数だけ表示</span>
          <span class="pill">${items.length} 件</span>
        </div>
        <div class="row wrap" style="margin-top:10px;">
          ${items.map((x) => `<span class="pill" title="カテゴリ=${escapeHtml(x.cat)}">${escapeHtml(x.title)} <span class="muted small">(${escapeHtml(String(x.duration))}h)</span></span>`).join("") || `<span class="muted small">記録なし</span>`}
        </div>
      `;
      return;
    }

    // list view
    const rows = items
      .sort((a, b) => a.lane.localeCompare(b.lane))
      .map((x) => `
        <div class="list-item">
          <div>
            <b>${escapeHtml(x.title)}</b>
            <div class="muted small">時間帯: ${escapeHtml(x.lane)} / ${escapeHtml(String(x.duration))}h / ${escapeHtml(x.cat)}</div>
          </div>
          <span class="badge">詳細</span>
        </div>
      `)
      .join("");

    wrap.innerHTML = `
      <div class="muted small">リスト形式（簡易）</div>
      <div class="list" style="margin-top:8px;">${rows || `<div class="muted small">記録なし</div>`}</div>
    `;
  }

  // ---------- INTERVIEW ----------
  function renderInterviewMain() {
    mainContentEl.innerHTML = `
      <div id="interviewAnchor"></div>

      <section class="card section">
        <h2>入力ステップ</h2>
        <p class="desc muted">アコーディオン形式。通勤ルートはボタンのみ（未実装）。</p>

        <div class="accordion">
          ${renderAcc("step1", "① 体調・睡眠", `
            <div class="row top" style="flex-wrap:wrap;">
              <div style="flex:1; min-width:240px;">
                <label class="muted small">睡眠時間/質</label>
                <input class="input" id="ivSleep" value="${escapeHtml(state.interview.data.sleep)}" placeholder="例：6時間、途中覚醒あり" />
              </div>
              <div style="flex:1; min-width:240px;">
                <label class="muted small">服薬/通院</label>
                <input class="input" id="ivMeds" value="${escapeHtml(state.interview.data.meds)}" placeholder="例：服薬あり/なし、通院頻度" />
              </div>
            </div>
            <div class="muted small" style="margin-top:10px;">※入力はダミー（保存は画面内状態のみ）</div>
          `)}

          ${renderAcc("step2", "② 通勤ルート", `
            <div class="row top wrap">
              <div style="flex:2; min-width:260px;">
                <label class="muted small">通勤ルート（メモ）</label>
                <textarea id="ivCommute" placeholder="例：最寄駅まで徒歩10分 → 電車30分 → 徒歩5分">${escapeHtml(state.interview.data.commute)}</textarea>
              </div>
              <div style="flex:1; min-width:220px;">
                <label class="muted small">操作</label>
                <button id="btnRouteUpload" class="btn full" title="未実装（画像添付）">🖼 画像添付</button>
                <div style="height:8px"></div>
                <button id="btnRouteBuild" class="btn full" title="未実装（通勤ルート作成）">🗺 ルート作成</button>
                <div style="height:8px"></div>
                <button id="btnRoutePdf" class="btn full" title="未実装（PDF出力）">📄 ルートをPDF</button>
              </div>
            </div>
          `)}

          ${renderAcc("step3", "③ 不安・配慮事項", `
            <label class="muted small">困りごと/配慮希望</label>
            <textarea id="ivConcerns" placeholder="例：混雑が負担、午前中に疲労が出やすい など">${escapeHtml(state.interview.data.concerns)}</textarea>

            <div class="row wrap" style="margin-top:10px;">
              <span class="pill"><span class="dot warn"></span>不安が強い</span>
              <span class="pill"><span class="dot ok"></span>睡眠改善中</span>
              <span class="pill"><span class="dot danger"></span>通勤負荷</span>
            </div>

            <div class="row between wrap" style="margin-top:10px;">
              <button id="btnIvSave" class="btn primary">入力を保存（ダミー）</button>
              <button id="btnIvNext" class="btn" title="未実装（次ステップ自動誘導）">次へ（未実装）</button>
            </div>
          `)}
        </div>
      </section>
    `;

    // accordion behavior
    $$(".acc-head").forEach((h) => {
      h.onclick = () => {
        const id = h.dataset.acc;
        state.interview.open = state.interview.open === id ? "" : id;
        renderInterviewMain();
      };
    });

    // bind inputs
    const bind = (id, key) => {
      const el = $(id);
      if (!el) return;
      el.oninput = (e) => (state.interview.data[key] = e.target.value);
    };
    bind("#ivSleep", "sleep");
    bind("#ivMeds", "meds");
    bind("#ivCommute", "commute");
    bind("#ivConcerns", "concerns");

    $("#btnRouteUpload").onclick = () => toast("未実装です", "画像添付は未実装です", "warn");
    $("#btnRouteBuild").onclick = () => toast("未実装です", "通勤ルート作成は未実装です", "warn");
    $("#btnRoutePdf").onclick = () => toast("未実装です", "PDF出力は未実装です", "warn");
    $("#btnIvSave").onclick = () => toast("保存しました（ダミー）", "面談問診票の入力を保持しました", "info");
    $("#btnIvNext").onclick = () => toast("未実装です", "自動誘導は未実装です", "warn");
  }

  function renderAcc(id, title, bodyHtml) {
    const open = state.interview.open === id;
    return `
      <div class="acc-item">
        <div class="acc-head" data-acc="${escapeHtml(id)}" title="クリックで開閉">
          <b>${escapeHtml(title)}</b>
          <span class="badge">${open ? "開" : "閉"}</span>
        </div>
        <div class="acc-body ${open ? "" : "hidden"}">${bodyHtml}</div>
      </div>
    `;
  }

  // ---------- PLAN ----------
  function renderPlanMain() {
    mainContentEl.innerHTML = `
      <div id="planAnchor"></div>

      <section class="card section">
        <div class="row between wrap">
          <div>
            <h2>基本情報</h2>
            <p class="desc muted">「誰が/いつ確認して決めたか」が見えるUI（バッジ＋日付）。</p>
          </div>
          <div class="stamp">
            <span class="pill"><b>確認者</b>：${escapeHtml(state.plan.data.decidedBy)}</span>
            <span class="pill"><b>決定日</b>：${escapeHtml(state.plan.data.decidedAt)}</span>
            <span class="pill warn"><b>次回見直し</b>：${escapeHtml(state.plan.data.nextReview)}</span>
          </div>
        </div>

        <hr class="sep"/>

        <div class="row top wrap">
          <div class="card section" style="flex:1; min-width:260px;">
            <h2>勤務条件（入力）</h2>
            <p class="desc muted">入力フォーム＋確認チェック（ダミー）。</p>

            <label class="muted small">勤務時間（例：短時間→段階的に）</label>
            <input class="input" id="plHours" placeholder="例：1週目 4h/日、2週目 6h/日…" />

            <div style="height:10px;"></div>

            <label class="muted small">業務範囲（例：軽作業→通常業務）</label>
            <textarea id="plScope" placeholder="例：定型作業中心、対人負荷の高い業務は避ける…"></textarea>

            <div style="height:10px;"></div>

            <label class="muted small">フォロー頻度</label>
            <select id="plFollow" class="input">
              <option>週1（上司）+ 月1（人事/産業保健）</option>
              <option>週2（上司）+ 隔週（産業保健）</option>
              <option>都度（必要に応じて）</option>
            </select>
          </div>

          <div class="card section" style="flex:1; min-width:260px;">
            <h2>確認チェック</h2>
            <p class="desc muted">チェックすると「確認済み」表示（ダミー）。</p>

            ${renderCheck("workHours","勤務時間を本人と合意した")}
            ${renderCheck("taskScope","業務範囲（負荷）を調整した")}
            ${renderCheck("followUp","フォロー担当/頻度を決めた")}

            <div class="row between wrap" style="margin-top:12px;">
              <button id="btnPlanSave" class="btn primary">保存（ダミー）</button>
              <button id="btnPlanNotify" class="btn" title="未実装（通知）">🔔 通知</button>
            </div>

            <div class="muted small" style="margin-top:8px;">
              ※通知はUIのみ（押すと「未実装です」）
            </div>
          </div>
        </div>
      </section>

      <section class="card section">
        <h2>履歴（ダミー）</h2>
        <p class="desc muted">誰がいつ更新したかをカードで表示。</p>
        <div class="list">
          <div class="list-item">
            <div>
              <b>2026-01-25 人事</b>
              <div class="muted small">短時間勤務案を作成 → 次回見直し 2026-02-10</div>
            </div>
            <span class="badge">更新</span>
          </div>
          <div class="list-item">
            <div>
              <b>2026-01-31 上司</b>
              <div class="muted small">業務範囲の候補を追記（対人負荷低め）</div>
            </div>
            <span class="badge">更新</span>
          </div>
        </div>
      </section>
    `;

    // bind checkboxes
    $$("[data-check]").forEach((box) => {
      box.onchange = (e) => {
        const k = e.target.dataset.check;
        state.plan.checks[k] = e.target.checked;
        renderPlanMain();
      };
    });

    $("#btnPlanSave").onclick = () => toast("保存しました（ダミー）", "復帰支援プランを更新しました", "info");
    $("#btnPlanNotify").onclick = () => toast("未実装です", "通知（誰に/何を/いつ）は未実装です", "warn");
  }

  function renderCheck(key, label) {
    const v = !!state.plan.checks[key];
    return `
      <label class="list-item" style="cursor:pointer;">
        <div>
          <b>${escapeHtml(label)}</b>
          <div class="muted small">${v ? "✅ 確認済み（ダミー）" : "未確認（ダミー）"}</div>
        </div>
        <input type="checkbox" data-check="${escapeHtml(key)}" ${v ? "checked" : ""} />
      </label>
    `;
  }

  // ---------- FLOW ----------
  function renderFlowMain() {
    const step = state.flow.step;

    const stepHtml = (() => {
      if (step === "start") {
        return `
          <div class="flow-step">
            <b>Q1. いま困っているのはどれですか？</b>
            <div class="muted small">選択肢で分岐する“風”のUI（カスタマーセンター風）</div>
            <div class="flow-choices">
              <button class="btn" data-ans="体調が不安定">体調が不安定</button>
              <button class="btn" data-ans="連絡文が作れない">連絡文が作れない</button>
              <button class="btn" data-ans="面談/手続き">面談/手続き</button>
              <button class="btn" data-ans="分からない">分からない</button>
            </div>
          </div>
        `;
      }
      if (step === "triage") {
        const last = state.flow.answerTrail[state.flow.answerTrail.length - 1] || "";
        return `
          <div class="flow-step">
            <b>Q2. 緊急性はありますか？（ダミー）</b>
            <div class="muted small">直前の選択: <span class="kbd">${escapeHtml(last)}</span></div>
            <div class="flow-choices">
              <button class="btn" data-ans="高い（至急）">高い（至急）</button>
              <button class="btn" data-ans="中（今日中）">中（今日中）</button>
              <button class="btn" data-ans="低い（数日内）">低い（数日内）</button>
            </div>
          </div>
        `;
      }
      return `
        <div class="flow-step">
          <b>テンプレ選択 → チャットへ挿入</b>
          <div class="muted small">チェックしたチャットへ移動し、入力欄に自動入力された状態にします（自動送信しません）。</div>

          <div class="row top wrap" style="margin-top:10px;">
            <div style="flex:1; min-width:260px;">
              <label class="muted small">相談テンプレ</label>
              <select id="flowTpl" class="input">
                ${state.flow.templates.map(t => `<option value="${escapeHtml(t.id)}" ${t.id===state.flow.chosenTemplateId ? "selected":""}>${escapeHtml(t.name)}</option>`).join("")}
              </select>
              <div class="muted small" style="margin-top:8px;">プレビュー</div>
              <textarea id="flowPreview" readonly>${escapeHtml(getTemplateById(state.flow.chosenTemplateId).text)}</textarea>
            </div>

            <div style="flex:1; min-width:260px;">
              <label class="muted small">挿入先チャット</label>
              <select id="flowChat" class="input">
                ${state.chat.groups.filter(g=>g.id!=="g4").map(g => `<option value="${escapeHtml(g.id)}" ${g.id===state.flow.chosenChatGroupId ? "selected":""}>${escapeHtml(g.name)}</option>`).join("")}
              </select>

              <div style="height:10px;"></div>

              <button id="btnInsertTpl" class="btn primary full">チャットに挿入して移動</button>

              <div style="height:10px;"></div>

              <button id="btnFlowReset" class="btn ghost full">最初からやり直す</button>

              <div class="muted small" style="margin-top:10px;">
                ※ここでは通知/担当割当は未実装（UIのみ）
              </div>

              <button id="btnFlowNotify" class="btn full" title="未実装（通知）">🔔 担当へ通知（未実装）</button>
            </div>
          </div>
        </div>
      `;
    })();

    mainContentEl.innerHTML = `
      <section class="card section">
        <h2>質問フロー</h2>
        <p class="desc muted">「◯の場合は…」と誘導するカスタマーセンター的UI。分岐は簡易ロジックです。</p>

        <div class="flow">
          ${stepHtml}

          <div class="card section" style="padding:12px;">
            <div class="row between wrap">
              <b>回答履歴（ダミー）</b>
              <span class="badge">${state.flow.answerTrail.length} 件</span>
            </div>
            <div class="muted small" style="margin-top:6px;">
              ${state.flow.answerTrail.length ? state.flow.answerTrail.map((a,i)=>`<span class="kbd">${i+1}. ${escapeHtml(a)}</span>`).join(" ") : "まだ回答がありません。"}
            </div>
          </div>
        </div>
      </section>

      <section class="card section">
        <h2>ショートカット</h2>
        <p class="desc muted">よくある導線（ダミー）。</p>
        <div class="row wrap">
          <button class="btn" id="scLife">生活記録へ</button>
          <button class="btn" id="scInterview">問診票へ</button>
          <button class="btn" id="scGuide">手引きへ</button>
        </div>
      </section>
    `;

    // flow handlers
    $$("[data-ans]").forEach((b) => {
      b.onclick = () => {
        state.flow.answerTrail.push(b.dataset.ans);
        if (state.flow.step === "start") state.flow.step = "triage";
        else state.flow.step = "template";
        renderFlowMain();
      };
    });

    const tplSel = $("#flowTpl");
    if (tplSel) {
      tplSel.onchange = (e) => {
        state.flow.chosenTemplateId = e.target.value;
        renderFlowMain();
      };
    }
    const chatSel = $("#flowChat");
    if (chatSel) {
      chatSel.onchange = (e) => {
        state.flow.chosenChatGroupId = e.target.value;
      };
    }

    const insertBtn = $("#btnInsertTpl");
    if (insertBtn) {
      insertBtn.onclick = () => {
        const t = getTemplateById(state.flow.chosenTemplateId);
        state.chat.groupId = state.flow.chosenChatGroupId;
        state.chat.pendingPrefill = t.text;
        setScreen("chat");
      };
    }

    const resetBtn = $("#btnFlowReset");
    if (resetBtn) {
      resetBtn.onclick = () => {
        state.flow.step = "start";
        state.flow.answerTrail = [];
        toast("リセットしました", "最初の質問に戻りました", "info");
        renderFlowMain();
      };
    }

    const notifyBtn = $("#btnFlowNotify");
    if (notifyBtn) notifyBtn.onclick = () => toast("未実装です", "通知/担当割当は未実装です", "warn");

    $("#scLife").onclick = () => setScreen("life");
    $("#scInterview").onclick = () => setScreen("interview");
    $("#scGuide").onclick = () => setScreen("guide");
  }

  function getTemplateById(id) {
    return state.flow.templates.find((t) => t.id === id) || state.flow.templates[0];
  }

  // ---------- GUIDE ----------
  function renderGuideMain() {
    const active = state.guide.activeId;
    const text = state.guide.content[active] || "";
    const note = state.guideNotes[active] || "";
    const tocItem = state.guide.toc.find((x) => x.id === active);

    mainContentEl.innerHTML = `
      <div id="guideAnchor"></div>

      <section class="card section">
        <div class="guide-top">
          <input id="guideSearch" class="input" style="max-width:320px;" placeholder="本文検索（簡易）" value="${escapeHtml(state.guide.search)}" />
          <button id="btnGuideJump" class="btn" title="目次ジャンプ（左の目次を使用）">目次ジャンプ</button>
          <button id="btnGuidePdf" class="btn" title="未実装（PDF保存）">📄 PDF保存</button>
          <span class="pill" title="ショートカット（ダミー）">ショートカット</span>
          <button class="btn ghost" id="scKouro">傷病手当金申請書</button>
          <button class="btn ghost" id="scMhlw">厚労省手引き</button>
          <button class="btn ghost" id="scLife2">生活記録</button>
          <button class="btn ghost" id="scPlan2">復帰支援プラン</button>
        </div>

        <hr class="sep"/>

        <div class="row between wrap">
          <div>
            <h2>${escapeHtml(tocItem?.title || "手引き")}</h2>
            <p class="desc muted">検索・目次・メモ（localStorage）つき。本文はダミーです。</p>
          </div>
          <div class="row wrap">
            <span class="pill"><b>セクションID</b>：${escapeHtml(active)}</span>
            <button id="btnGuideCopy" class="btn" title="未実装（リンクコピー）">🔗 リンク</button>
          </div>
        </div>

        <div class="card section" style="padding:12px;">
          <div id="guideBody" style="white-space:pre-wrap; line-height:1.6;">${escapeHtml(filterText(text, state.guide.search))}</div>
        </div>
      </section>

      <section class="card section">
        <h2>メモ</h2>
        <p class="desc muted">セクションごとに保存（localStorage）。「本人に見せる/内部メモ」を分ける想定のUI例。</p>

        <div class="row top wrap">
          <div class="note-box" style="flex:1; min-width:260px;">
            <label class="muted small">内部メモ（関係者向け）</label>
            <textarea id="guideNote" placeholder="例：この項目は上司に確認依頼、次回面談で確認…">${escapeHtml(note)}</textarea>
            <div class="row between wrap">
              <button id="btnNoteSave" class="btn primary">保存</button>
              <button id="btnNoteClear" class="btn ghost">クリア</button>
            </div>
          </div>

          <div class="note-box" style="flex:1; min-width:260px;">
            <label class="muted small">本人に見せる文面（テンプレ例）</label>
            <textarea readonly>${escapeHtml("ご共有ありがとうございます。次回は「睡眠状況」「通勤負荷」「業務の負荷」を一緒に確認しましょう。困る点があれば遠慮なく教えてください。")}</textarea>
            <button id="btnInsertToChat" class="btn" title="テンプレをチャットに挿入（自動送信しない）">チャットに挿入</button>
          </div>
        </div>
      </section>
    `;

    $("#guideSearch").oninput = (e) => {
      state.guide.search = e.target.value;
      renderSideDynamic();
      renderGuideMain();
    };

    $("#btnGuideJump").onclick = () => toast("案内", "左の目次からジャンプできます", "info");
    $("#btnGuidePdf").onclick = () => toast("未実装です", "PDF保存は未実装です", "warn");
    $("#btnGuideCopy").onclick = () => toast("未実装です", "リンクコピーは未実装です", "warn");

    $("#scKouro").onclick = () => toast("未実装です", "申請書へのリンクは未実装です", "warn");
    $("#scMhlw").onclick = () => toast("未実装です", "厚労省手引きへのリンクは未実装です", "warn");
    $("#scLife2").onclick = () => setScreen("life");
    $("#scPlan2").onclick = () => setScreen("plan");

    $("#btnNoteSave").onclick = () => {
      state.guideNotes[active] = $("#guideNote").value;
      saveGuideNotes();
      toast("保存しました", "メモをlocalStorageに保存しました", "info");
    };
    $("#btnNoteClear").onclick = () => {
      $("#guideNote").value = "";
      state.guideNotes[active] = "";
      saveGuideNotes();
      toast("クリアしました", "メモを空にしました", "info");
    };

    $("#btnInsertToChat").onclick = () => {
      const pre = "ご共有ありがとうございます。次回は「睡眠状況」「通勤負荷」「業務の負荷」を一緒に確認しましょう。";
      state.chat.groupId = "g1";
      state.chat.pendingPrefill = pre;
      setScreen("chat");
    };
  }

  function filterText(text, q) {
    if (!q) return text;
    // keep it simple: just show the text, no highlighting
    // but if q doesn't exist, append a note
    if (!text.includes(q)) return text + `\n\n（※検索語「${q}」はこのセクションに見つかりません：ダミー）`;
    return text;
  }

  // ---------- AI ----------
  function renderAiMain() {
    mainContentEl.innerHTML = `
      <section class="card section">
        <h2>AIチャット（UIのみ）</h2>
        <p class="desc muted">実AIは呼びません。送信するとダミー応答が返ります。</p>

        <div class="ai-log" id="aiLog">
          ${state.ai.log.map(m => `
            <div class="ai-msg ${m.who === "user" ? "user" : "bot"}">
              <div class="who">${m.who === "user" ? "あなた" : "AI（ダミー）"}</div>
              <div style="white-space:pre-wrap;">${escapeHtml(m.text)}</div>
            </div>
          `).join("")}
        </div>

        <div class="chat-compose" style="margin-top:12px;">
          <textarea id="aiInput" placeholder="例：上司への連絡文を整えて…">${escapeHtml(state.ai.draft)}</textarea>
          <div class="row between wrap">
            <div class="row wrap">
              <button class="btn" id="btnAiAttach" title="未実装（添付）">📎 添付</button>
              <button class="btn" id="btnAiExport" title="未実装（会話エクスポート）">🧾 エクスポート</button>
            </div>
            <button class="btn primary" id="btnAiSend">送信</button>
          </div>
        </div>
      </section>

      <section class="card section">
        <h2>例文テンプレ（ダミー）</h2>
        <p class="desc muted">クリックで入力欄へ（左にもあります）。</p>
        <div class="list" id="aiTplList"></div>
      </section>
    `;

    $("#btnAiAttach").onclick = () => toast("未実装です", "添付は未実装です", "warn");
    $("#btnAiExport").onclick = () => toast("未実装です", "エクスポートは未実装です", "warn");

    $("#aiInput").oninput = (e) => (state.ai.draft = e.target.value);

    $("#btnAiSend").onclick = () => {
      const text = (state.ai.draft || "").trim();
      if (!text) return toast("入力が空です", "質問を入力してください", "warn");
      state.ai.log.push({ who: "user", text });
      state.ai.draft = "";

      // dummy response
      const reply = dummyAiReply(text);
      state.ai.log.push({ who: "bot", text: reply });

      renderAiMain();
      const log = $("#aiLog");
      log.scrollTop = log.scrollHeight;
    };

    const list = $("#aiTplList");
    state.ai.examples.forEach((ex) => {
      const it = document.createElement("div");
      it.className = "list-item";
      it.innerHTML = `<div><b>${escapeHtml(ex)}</b><div class="muted small">クリックで入力欄に挿入</div></div><span class="badge">＋</span>`;
      it.onclick = () => {
        state.ai.draft = ex;
        renderAiMain();
        $("#aiInput")?.focus();
      };
      list.appendChild(it);
    });

    // scroll to bottom
    const log = $("#aiLog");
    log.scrollTop = log.scrollHeight;
  }

  function dummyAiReply(text) {
    const base = [
      "（ダミー）伝えたいことを「事実→気持ち→希望」の順で整理すると伝わりやすいです。",
      "（ダミー）強い言い切りを避けて「〜かもしれません」「可能なら〜」にすると柔らかくなります。",
      "（ダミー）相手にお願いする前に、現在の状況を一言で添えると誤解が減ります。",
    ];
    if (text.includes("連絡文")) {
      return `（ダミー整形例）\nお疲れさまです。現在の体調は＿＿＿です。\n差し支えなければ、＿＿＿について相談させてください。\nよろしくお願いいたします。`;
    }
    if (text.includes("生活記録")) {
      return `（ダミー例）\n睡眠：就寝＿＿時/起床＿＿時（途中覚醒：有/無）\n外出：＿＿＿（時間：＿＿＿）\n作業：＿＿＿（負担感：低/中/高）\nメモ：＿＿＿`;
    }
    return base[Math.floor(Math.random() * base.length)];
  }

  // ---------- SETTINGS ----------
  function renderSettingsMain() {
    mainContentEl.innerHTML = `
      <section class="card section">
        <h2>外観</h2>
        <p class="desc muted">白/グレー等の切替“風”。（このモックでは dark/light）</p>

        <div class="row wrap">
          <button id="thDark" class="btn ${state.settings.theme === "dark" ? "primary" : ""}">ダーク</button>
          <button id="thLight" class="btn ${state.settings.theme === "light" ? "primary" : ""}">ライト</button>
        </div>

        <hr class="sep"/>

        <h2>文字サイズ</h2>
        <p class="desc muted">大/中/小 → 全体に反映します。</p>

        <div class="row wrap">
          <button id="fsS" class="btn ${state.settings.fontSize === "s" ? "primary" : ""}">小</button>
          <button id="fsM" class="btn ${state.settings.fontSize === "m" ? "primary" : ""}">中</button>
          <button id="fsL" class="btn ${state.settings.fontSize === "l" ? "primary" : ""}">大</button>
          <span class="muted small">現在: <b>${escapeHtml(state.settings.fontSize)}</b></span>
        </div>
      </section>

      <section class="card section">
        <h2>通知</h2>
        <p class="desc muted">トグルは表示のみ（未実装）。押すとトーストで通知します。</p>

        <div class="row between wrap">
          <div>
            <b>通知を有効にする</b>
            <div class="muted small">誰に/何を/いつ通知するかの自動化は未実装</div>
          </div>
          <button id="btnNotifyToggle" class="btn ${state.settings.notifyEnabled ? "primary" : ""}">
            ${state.settings.notifyEnabled ? "ON（ダミー）" : "OFF（ダミー）"}
          </button>
        </div>
      </section>

      <section class="card section">
        <h2>エクスポート</h2>
        <p class="desc muted">チャット/生活記録/手引き（未実装）</p>
        <div class="row wrap">
          <button class="btn" id="exChat" title="未実装">チャット</button>
          <button class="btn" id="exLife" title="未実装">生活記録</button>
          <button class="btn" id="exGuide" title="未実装">手引き</button>
        </div>
      </section>
    `;

    $("#thDark").onclick = () => {
      state.settings.theme = "dark";
      applySettingsToApp();
      toast("外観を変更", "ダークに切り替えました", "info");
      renderSettingsMain();
    };
    $("#thLight").onclick = () => {
      state.settings.theme = "light";
      applySettingsToApp();
      toast("外観を変更", "ライトに切り替えました", "info");
      renderSettingsMain();
    };

    $("#fsS").onclick = () => {
      state.settings.fontSize = "s";
      applySettingsToApp();
      toast("文字サイズ", "小に切り替えました", "info");
      renderSettingsMain();
    };
    $("#fsM").onclick = () => {
      state.settings.fontSize = "m";
      applySettingsToApp();
      toast("文字サイズ", "中に切り替えました", "info");
      renderSettingsMain();
    };
    $("#fsL").onclick = () => {
      state.settings.fontSize = "l";
      applySettingsToApp();
      toast("文字サイズ", "大に切り替えました", "info");
      renderSettingsMain();
    };

    $("#btnNotifyToggle").onclick = () => {
      // requirement: notification is unimplemented -> toast
      toast("未実装です", "通知の実動作は未実装です（トグルUIのみ）", "warn");
      // still flip visually “風”
      state.settings.notifyEnabled = !state.settings.notifyEnabled;
      saveSettings();
      renderSettingsMain();
    };

    $("#exChat").onclick = () => toast("未実装です", "チャットのエクスポートは未実装です", "warn");
    $("#exLife").onclick = () => toast("未実装です", "生活記録のエクスポートは未実装です", "warn");
    $("#exGuide").onclick = () => toast("未実装です", "手引きのエクスポートは未実装です", "warn");
  }

  // ---------- Render All ----------
  function renderAll() {
    applySettingsToApp();
    renderHeader();
    renderSideDynamic();
    renderMiniCalendar();
    renderMain();
    // nav active
    $$(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.screen === state.screen));
  }

  // ---------- Nav events ----------
  function bindNav() {
    $$(".nav-item").forEach((btn) => {
      btn.onclick = () => setScreen(btn.dataset.screen);
    });
  }

  // ---------- init ----------
  function init() {
    bindNav();
    renderAll();
    toast("UIモック", "Vanilla HTML/CSS/JS で動作中（ダミーデータ）", "info", 1800);
  }

  init();
})();
