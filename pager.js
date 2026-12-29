"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const ink = "#28331e";
  const glyphs = [
    [
      "우산",
      [
        ".......##......#",
        ".#.....##..#....",
        "....########....",
        "..###..##..###..",
        ".###..####..###.",
        ".##...####...##.",
        "###..######..###",
        "################",
        "#..##..##..##..#",
        ".......##.......",
        "..#....##....#..",
        ".......##.......",
        ".......##..##...",
        ".......######...",
        "........####....",
      ],
    ],
    [
      "하트",
      [
        "..####....####..",
        ".######..######.",
        "################",
        "###..###########",
        "##..############",
        "##.#############",
        "################",
        ".##############.",
        "..############..",
        "...##########...",
        "....########....",
        ".....######.....",
        "......####......",
        ".......##.......",
      ],
    ],
    [
      "비구름",
      [
        ".....#####......",
        "....##...##.....",
        "....#.....##....",
        "..###......###..",
        ".##..........##.",
        "##............##",
        "#..............#",
        "##............##",
        ".##############.",
        "................",
        "...##...##...##.",
        "..##...##...##..",
        "................",
        "...##...##...##.",
        "..##...##...##..",
      ],
    ],
    [
      "귤",
      [
        "....#......####.",
        "....##...#####..",
        ".....##.####....",
        "......####......",
        "...####..####...",
        ".###........###.",
        ".#............#.",
        "##..##....##..##",
        "#...##....##...#",
        "#......##......#",
        "#..............#",
        "##..#.......#.##",
        ".##....#.....##.",
        "..###......###..",
        "....########....",
      ],
    ],
    [
      "편지",
      [
        "################",
        "#..............#",
        "##............##",
        "#.##........##.#",
        "#...##....##...#",
        "#.....####.....#",
        "#....##..##....#",
        "#..##......##..#",
        "#.#..........#.#",
        "##............##",
        "#..............#",
        "################",
      ],
    ],
    [
      "별",
      [
        ".......##.......",
        "......####......",
        "......####......",
        ".....######.....",
        "....########....",
        "################",
        "################",
        ".#####.##.#####.",
        "..####.##.####..",
        "...##########...",
        "...##########...",
        "..############..",
        "..####....####..",
        "..##........##..",
      ],
    ],
    [
      "바다",
      [
        "........##......",
        "...#........#...",
        "......####......",
        ".....##..##.....",
        ".#..##....##..#.",
        "....##....##....",
        "################",
        "................",
        "...###.....###..",
        ".##...##.##...##",
        "................",
        "##...###...###..",
        "..###...###...##",
      ],
    ],
    [
      "기차",
      [
        ".....######.....",
        "..############..",
        ".##...####...##.",
        ".##############.",
        ".#.....##.....#.",
        ".#.....##.....#.",
        ".#.....##.....#.",
        ".##############.",
        ".##..######..##.",
        ".##..######..##.",
        ".##############.",
        "..############..",
        "....##....##....",
        "...##########...",
        "..##........##..",
      ],
    ],
    [
      "고양이",
      [
        ".##..........##.",
        ".###........###.",
        ".#..#......#..#.",
        ".#...######...#.",
        ".#............#.",
        "##............##",
        "#...##....##...#",
        "#...##....##...#",
        "#......##......#",
        "##............##",
        ".#.##......##.#.",
        ".##..........##.",
        "...##########...",
      ],
    ],
  ];
  const drawPic = (ctx, id, x, y, unit, color = ink) => {
    const grid = glyphs[id][1];
    ctx.fillStyle = color;
    for (let j = 0; j < grid.length; j++)
      for (let k = 0; k < grid[j].length; k++) {
        if (grid[j][k] === "#")
          ctx.fillRect(x + k * unit, y + (j + Math.floor((16 - grid.length) / 2)) * unit, unit, unit);
      }
  };
  function icon(canvas, id) {
    canvas.width = 64;
    canvas.height = 64;
    canvas.setAttribute("aria-hidden", "true");
    drawPic(canvas.getContext("2d"), id, 0, 0, 4);
  }
  function elt(tag, className, txt) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (txt != null) e.textContent = txt;
    return e;
  }
  const keys = Array.from(document.querySelectorAll(".key"));
  const ctx = $("letters").getContext("2d");
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  const empty = () => ({ to: "", from: "", color: 0, pics: [5, 1, 4], lines: ["", "", ""] });
  let view = "sample",
    origin = "sample",
    active = 0,
    page = 0,
    opened = new Set(),
    incoming = null;
  let draft = empty(),
    complete = null,
    builtURL = "",
    dirty = false;
  let tone = false,
    deviceAudio,
    timer,
    lampTimer,
    pressTimer,
    pulseTimer;
  const read = (e) => e.value;
  const value = (v) =>
    v === "sample" ? Notes.examples[page] : v === "got" ? incoming : v === "sent" ? complete : draft;
  const ID = "https://hyunsikparker.github.io/three-beeps/";
  const status = (s) => {
    clearTimeout(timer);
    $("notice").textContent = s;
    timer = setTimeout(() => ($("notice").textContent = ""), 3500);
  };
  function buzzer() {
    if (!tone) return;
    try {
      deviceAudio ??= new AudioContext();
      if (deviceAudio.state === "suspended") deviceAudio.resume().catch(disableSound);
      const o = deviceAudio.createOscillator(),
        g = deviceAudio.createGain(),
        now = deviceAudio.currentTime;
      o.frequency.value = 1250;
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.006);
      g.gain.linearRampToValueAtTime(0, now + 0.066);
      o.connect(g).connect(deviceAudio.destination);
      o.start(now);
      o.stop(now + 0.075);
      o.onended = () => {
        o.disconnect();
        g.disconnect();
      };
    } catch {
      disableSound();
    }
  }
  function soundState() {
    $("sound").setAttribute("aria-pressed", String(tone));
    $("sound-mark").setAttribute("href", tone ? "#i-on" : "#i-off");
    $("sound").querySelector("span").textContent = tone ? "소리 켬" : "소리 끔";
  }
  function disableSound() {
    tone = false;
    soundState();
    status("이 브라우저에서는 효과음을 켤 수 없어요.");
  }
  $("sound").onclick = () => {
    tone = !tone;
    soundState();
    buzzer();
  };
  $("help").onclick = () => $("guide").showModal();
  const largeKeys = Array.from($("large-keys").children);
  largeKeys.forEach((e, i) => (e.onclick = () => tap(i)));
  $("large").onclick = () => {
    if (active < 0) tap(0);
    $("reading").showModal();
    paint();
  };
  function showArt(id, canvas) {
    icon(canvas, id);
    canvas.parentElement.setAttribute(
      "aria-label",
      "그림 바꾸기 · " + (Number(canvas.parentElement.dataset.k) + 1) + "번. 지금은 " + glyphs[id][0],
    );
  }
  const field = [],
    mini = [],
    meters = [],
    rows = [],
    samples = ["같이 웃었던 일", "고마웠던 한 가지", "다음에 같이 할 일"];
  for (let k = 0; k < 3; k++) {
    const row = elt("div", "note"),
      top = elt("div", "note-caption"),
      name = elt("label"),
      n = elt("span", "note-index", k + 1),
      txt = elt("textarea"),
      length = elt("span", "meter"),
      block = elt("div", "note-input");
    name.append(n, document.createTextNode("번 안부"));
    txt.id = "line" + k;
    name.htmlFor = txt.id;
    length.id = "length" + k;
    txt.setAttribute("aria-describedby", length.id);
    txt.maxLength = 256;
    txt.rows = 2;
    txt.placeholder = samples[k];
    txt.spellcheck = false;
    txt.onfocus = () => {
      if (view === "edit") {
        active = k;
        paint();
      }
    };
    txt.oninput = () => {
      active = k;
      editChange();
    };
    const b = elt("button", "pick-art"),
      canvas = elt("canvas");
    b.type = "button";
    b.dataset.k = k;
    b.append(canvas, elt("span", "", "그림"));
    b.onclick = () => {
      active = k;
      paint();
      pickPicture(k);
    };
    top.append(name, length);
    block.append(txt, b);
    row.append(top, block);
    $("slots").append(row);
    field.push(txt);
    mini.push(canvas);
    meters.push(length);
    rows.push(row);
    $("stamps").append(elt("i"));
  }
  function pickPicture(k) {
    $("stamp-title").textContent = k + 1 + "번째 그림";
    const all = [];
    glyphs.forEach(([label], n) => {
      const b = elt("button"),
        canvas = elt("canvas");
      b.type = "button";
      icon(canvas, n);
      b.append(canvas, elt("span", "", label));
      b.setAttribute("aria-pressed", String(draft.pics[k] === n));
      b.onclick = () => {
        draft.pics[k] = n;
        showArt(n, mini[k]);
        $("art").close();
        editChange();
      };
      all.push(b);
    });
    $("art-choices").replaceChildren(...all);
    $("art").showModal();
    all[draft.pics[k]].focus();
  }
  const radios = Notes.colors.map(([color, name], n) => {
    const label = elt("label", "swatch"),
      radio = elt("input");
    radio.type = "radio";
    radio.name = "case";
    radio.value = color;
    radio.setAttribute("aria-label", name);
    radio.checked = n === 0;
    radio.onchange = () => {
      draft.color = n;
      editChange();
    };
    label.dataset.shell = color;
    label.title = name;
    label.append(radio, elt("span"));
    $("swatches").append(label);
    return radio;
  });
  function checkMsg(ctx, txt) {
    const s = Notes.normalize({ lines: [txt], to: "", from: "", pics: [] }).lines[0];
    return (
      Notes.problem(s) || (Notes.flow(ctx, s, 283) ? "" : "줄바꿈을 옮기거나 글을 조금 줄여 주세요.")
    );
  }
  function collect() {
    const current = Notes.normalize({
      ...draft,
      from: $("from").value,
      to: $("to").value,
      lines: field.map(read),
    });
    draft = current;
    return current;
  }
  function editChange() {
    dirty = true;
    collect();
    const current = document.activeElement;
    if (current && current.getAttribute("aria-invalid") === "true") {
      current.removeAttribute("aria-invalid");
      current.removeAttribute("aria-errormessage");
    }
    $("feedback").hidden = true;
    paint();
  }
  $("to").oninput = editChange;
  $("from").oninput = editChange;
  function fitName(x) {
    return Notes.split(x).slice(0, Notes.nameMax).join("");
  }
  function drawText(c, text, stamp) {
    c.clearRect(0, 0, 364, 95);
    let layout = Notes.flow(c, text, 283);
    // A longer fallback font can wrap more than the sender's font did. The
    // keyboard-accessible text always contains the entire original string.
    if (!layout) {
      const letters = Notes.split(text.replace(/\n/g, " "));
      const lines = [letters.slice(0, 12), letters.slice(12, 24), letters.slice(24)]
        .map((row) => row.join(""))
        .filter(Boolean);
      layout = { lines, size: 18 };
    }
    c.fillStyle = ink;
    c.textBaseline = "middle";
    c.textAlign = "left";
    c.font = layout.size + 'px Galmuri,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    const rowH = layout.size + 6;
    layout.lines.forEach((line, i) =>
      c.fillText(line, 0, 48 + (i - (layout.lines.length - 1) / 2) * rowH, 283),
    );
    drawPic(c, stamp, 298, 16, 4);
  }
  function paint() {
    if (view === "bad") return;
    const d = value(view),
      editing = view === "edit",
      unread = active < 0;
    $("pager").dataset.shell = Notes.colors[d.color][0];
    const sender = fitName(d.from) || "보낸 이",
      recipient = fitName(d.to) || "받는 이";
    $("at").textContent = d.to ? recipient + " 앞" : editing ? "새 안부" : "안부 도착";
    $("which").textContent = unread ? "3통" : active + 1 + " / 3";
    $("owner").textContent = d.from ? sender + " 보냄" : "";
    $("mark").textContent =
      view === "sample"
        ? "예시 " + (page + 1)
        : view === "edit"
          ? "미리보기"
          : view === "sent"
            ? "보낼 안부"
            : opened.size === 3
              ? "모두 읽음"
              : "안 읽은 안부 " + (3 - opened.size) + "통";
    keys.forEach((key, k) => {
      let lit = editing ? !!d.lines[k] : opened.has(k);
      key.setAttribute("aria-pressed", String(k === active));
      key.setAttribute(
        "aria-label",
        k + 1 + " · 안부 " + (editing ? "미리 보기" : lit ? "다시 읽기" : "열기"),
      );
      $("stamps").children[k].className = lit ? "read" : "";
      if (editing) {
        rows[k].dataset.picked = k === active ? "yes" : "no";
        const n = Notes.count(d.lines[k]);
        meters[k].textContent = n + " / " + Notes.max + "자";
        const issue = d.lines[k] && checkMsg(ctx, d.lines[k]);
        if (issue) field[k].setAttribute("aria-invalid", "true");
        else if (d.lines[k]) field[k].removeAttribute("aria-invalid");
      }
    });
    let message = unread ? "안부 세 통이 왔어요." : d.lines[active];
    let stamp = unread ? 4 : d.pics[active];
    if (editing) message = !message ? "여기에 안부가 보여요." : checkMsg(ctx, message) || message;
    drawText(ctx, message, stamp);
    $("voice").textContent = [
      $("at").textContent,
      $("owner").textContent,
      unread ? "" : active + 1 + "번 안부",
      message,
      "그림: " + glyphs[stamp][0],
    ]
      .filter(Boolean)
      .map((s) => (/[.!?…。！？]$/u.test(s) ? s : s + "."))
      .join(" ");
    if ($("reading").open && !unread) {
      $("reading-who").textContent = [$("at").textContent, d.from ? sender + " 보냄" : ""]
        .filter(Boolean)
        .join(" · ");
      $("reading-body").textContent = message;
      $("reading-foot").textContent = active + 1 + " / 3 · " + glyphs[stamp][0] + " 그림";
      largeKeys.forEach((e, i) => e.setAttribute("aria-pressed", String(i === active)));
    }
    $("tip").querySelector("span").textContent = unread
      ? "숫자 하나를 눌러 보세요"
      : opened.size === 3
        ? "한 번 더 눌러 보세요"
        : "숫자 버튼을 눌러 보세요";
    $("keep").hidden = !(view === "got" && opened.size === 3);
  }
  function tap(k) {
    if (view === "bad") return;
    active = k;
    opened.add(k);
    paint();
    buzzer();
    $("pager").dataset.glow = "yes";
    const charm = document.querySelector(".charm");
    charm.dataset.tap = "yes";
    keys.forEach((el, i) => (el.dataset.click = i === k ? "yes" : "no"));
    clearTimeout(pressTimer);
    clearTimeout(lampTimer);
    clearTimeout(pulseTimer);
    pressTimer = setTimeout(() => (keys[k].dataset.click = "no"), 115);
    lampTimer = setTimeout(() => ($("pager").dataset.glow = "no"), 210);
    pulseTimer = setTimeout(() => (charm.dataset.tap = "no"), 460);
  }
  keys.forEach((key, i) => (key.onclick = () => tap(i)));
  document.addEventListener("keydown", (e) => {
    if (
      e.isComposing ||
      e.defaultPrevented ||
      e.repeat ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      document.querySelector("dialog[open]:not(#reading)") ||
      e.target.closest("textarea,input,select,[contenteditable]")
    )
      return;
    let k = -1;
    if (/^[123]$/.test(e.key)) k = Number(e.key) - 1;
    else if (e.key === "ArrowLeft") k = active < 0 ? 2 : (active + 2) % 3;
    else if (e.key === "ArrowRight") k = (active + 1) % 3;
    if (k >= 0) {
      e.preventDefault();
      tap(k);
    }
  });
  function show(v, focus = true) {
    view = v;
    $("app").dataset.view = v;
    $("large").hidden = v === "bad" || v === "edit";
    $("composer").hidden = v !== "edit";
    $("back").hidden = v === "sample" || v === "got" || v === "bad";
    $("back").querySelector("span").textContent =
      v === "sent" ? "글 고치기" : origin === "got" ? "받은 안부" : "예시 보기";
    $("bad-link").hidden = v !== "bad";
    $("reader").hidden = !["sample", "got", "bad"].includes(v);
    $("outbox").hidden = v !== "sent";
    $("example").hidden = v !== "sample";
    $("compose").querySelector("span").textContent =
      v === "got" ? "답장 만들기" : v === "bad" ? "새 삐삐 만들기" : "내 삐삐 만들기";
    const leads = {
      sample: "버튼 세 개에 한 통씩,\n짧은 안부를 담아 보내세요.",
      got: "1, 2, 3번을 누르면\n안부가 한 통씩 열려요.",
      sent: "링크를 복사해 건네세요.\n링크를 아는 사람은 누구나 읽을 수 있어요.",
    };
    $("lead").textContent = leads[v] || "";
    $("manual").hidden = true;
    $("manual-link").value = "";
    $("copy").querySelector("span").textContent = "링크 복사";
    $("notice").textContent = "";
    $("share").hidden = !navigator.share;
    paint();
    if (focus) {
      (v === "edit" ? $("edit-title") : $("title")).focus({ preventScroll: true });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }
  function compose(fresh) {
    if (view !== "sent" && view !== "edit") {
      origin = view;
      returnRead = { active, opened: new Set(opened) };
    }
    if (fresh || !dirty) {
      draft = empty();
      if (origin === "got" && incoming && !fresh) {
        draft.to = incoming.from;
        draft.from = incoming.to;
        draft.color = incoming.color;
      }
      dirty = false;
    }
    [
      [$("to"), draft.to],
      [$("from"), draft.from],
      ...field.map((f, k) => [f, draft.lines[k]]),
    ].forEach(([e, s]) => {
      e.value = s;
      e.removeAttribute("aria-invalid");
      e.removeAttribute("aria-errormessage");
    });
    mini.forEach((e, k) => showArt(draft.pics[k], e));
    radios.forEach((r, n) => (r.checked = n === draft.color));
    $("feedback").hidden = true;
    active = 0;
    opened = new Set();
    show("edit");
  }
  let returnRead = { active: 0, opened: new Set([0]) };
  $("compose").onclick = () => compose(false);
  $("another").onclick = () => compose(true);
  $("back").onclick = () => {
    if (view === "sent") {
      compose(false);
      return;
    }
    const saved = returnRead;
    active = saved.active;
    opened = new Set(saved.opened);
    show(origin);
    if (dirty) $("compose").querySelector("span").textContent = "이어서 쓰기";
  };
  $("example").onclick = () => {
    page = (page + 1) % Notes.examples.length;
    active = 0;
    opened = new Set([0]);
    paint();
    buzzer();
  };
  function invalid(el, why) {
    el.setAttribute("aria-invalid", "true");
    el.setAttribute("aria-errormessage", "feedback");
    $("feedback").textContent = why;
    $("feedback").hidden = false;
    el.focus();
    return false;
  }
  $("composer").onsubmit = (e) => {
    e.preventDefault();
    const d = collect();
    for (const name of ["to", "from"]) {
      let issue = Notes.problem(d[name], true);
      if (issue)
        return invalid($(name), (name === "to" ? "받는 사람" : "보내는 사람") + ": " + issue);
    }
    for (let k = 0; k < 3; k++) {
      const issue = checkMsg(ctx, d.lines[k]);
      if (issue) return invalid(field[k], k + 1 + "번 안부: " + issue);
    }
    const encoded = Notes.pack(d);
    complete = Notes.unpack(encoded);
    builtURL = (location.protocol === "file:" ? ID : location.origin + location.pathname) + encoded;
    dirty = true;
    active = 0;
    opened = new Set([0]);
    show("sent");
  };
  // Copy only on a deliberate click. Never send any messages on the user's behalf.
  $("copy").onclick = async () => {
    const copyURL = builtURL;
    try {
      await navigator.clipboard.writeText(copyURL);
      if (copyURL === builtURL && view === "sent") {
        $("manual").hidden = true;
        $("manual-link").value = "";
        $("copy").querySelector("span").textContent = "복사했어요";
        status("링크를 복사했어요. 대화방에 붙여 넣으세요.");
      }
    } catch {
      if (view !== "sent" || builtURL !== copyURL) return;
      $("manual").hidden = false;
      $("manual-link").value = copyURL;
      $("manual-link").focus();
      $("manual-link").select();
    }
  };
  $("share").onclick = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({ title: "세칸삐삐", url: builtURL });
    } catch (e) {
      if (e.name !== "AbortError") status("공유창이 열리지 않으면 링크를 복사해 주세요.");
    }
  };
  async function save() {
    const card = value(view);
    if (!card) return;
    try {
      await document.fonts.ready;
      const c = elt("canvas");
      c.width = 1152;
      c.height = 1464;
      const g = c.getContext("2d");
      g.scale(2, 2);
      g.fillStyle = "#fbf8ef";
      g.fillRect(0, 0, 576, 732);
      const accent = Notes.colors[card.color][2];
      g.fillStyle = accent;
      g.fillRect(0, 0, 576, 12);
      g.fillStyle = ink;
      g.font = "bold 38px Galmuri,sans-serif";
      g.fillText("세칸삐삐", 39, 80);
      g.fillStyle = accent;
      g.fillRect(208, 48, 5, 11);
      g.fillRect(220, 42, 5, 17);
      g.fillRect(232, 36, 5, 23);
      g.textAlign = "right";
      g.fillStyle = ink;
      g.font = "20px Galmuri,sans-serif";
      g.fillText(card.to ? card.to + " 앞" : "안부 세 통", 536, 79, 275);
      for (let i = 0; i < 3; i++) {
        g.save();
        const y = 114 + i * 174;
        g.fillStyle = ink;
        g.beginPath();
        g.roundRect(38, y, 500, 152, 20);
        g.fill();
        g.fillStyle = "#d6dfa6";
        g.beginPath();
        g.roundRect(42, y + 4, 492, 144, 16);
        g.fill();
        g.fillStyle = ink;
        g.font = "bold 21px Galmuri,sans-serif";
        g.textAlign = "left";
        g.fillText("0" + (i + 1), 60, y + 36);
        g.strokeStyle = "#35432b";
        g.setLineDash([2, 4]);
        g.beginPath();
        g.moveTo(110, y + 28);
        g.lineTo(513, y + 28);
        g.stroke();
        g.translate(57, y + 41);
        g.scale(1.05, 1.05);
        const small = elt("canvas");
        small.width = 1092;
        small.height = 285;
        const s = small.getContext("2d");
        s.scale(3, 3);
        drawText(s, card.lines[i], card.pics[i]);
        g.drawImage(small, 0, 0, 288 * 3, 95 * 3, 0, 0, 288, 95);
        drawPic(g, card.pics[i], 344, 8, 5);
        g.restore();
      }
      g.fillStyle = ink;
      g.textAlign = "left";
      g.font = "19px Galmuri,sans-serif";
      g.fillText(card.from ? card.from + " 보냄" : "세 통의 안부", 40, 683, 317);
      for (let j = 0; j < 3; j++) {
        g.fillStyle = j === 2 ? accent : ink;
        g.beginPath();
        g.arc(473 + 26 * j, 675, 8, 0, 2 * Math.PI);
        g.fill();
      }
      const file = await new Promise((resolve) => c.toBlob(resolve, "image/png"));
      if (!file) throw Error("no file");
      const href = URL.createObjectURL(file),
        link = elt("a");
      link.href = href;
      link.download = "세칸삐삐.png";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(href), 60000);
    } catch {
      status("그림을 만들지 못했어요. 링크를 복사해 두세요.");
    }
  }
  $("save").onclick = save;
  $("keep").onclick = save;
  function enter() {
    if ($("art").open) $("art").close();
    if ($("guide").open) $("guide").close();
    if ($("reading").open) $("reading").close();
    draft = empty();
    complete = null;
    dirty = false;
    builtURL = "";
    incoming = null;
    for (const el of [$("to"), $("from"), ...field]) el.value = "";
    for (const id of ["reading-body", "reading-who", "reading-foot", "voice", "at", "owner"])
      $(id).textContent = "";
    ctx.clearRect(0, 0, 364, 95);
    active = 0;
    opened = new Set([0]);
    page = 0;
    if (!location.hash) {
      origin = "sample";
      show("sample", false);
      return;
    }
    try {
      incoming = Notes.unpack(location.hash);
    } catch {
      origin = "bad";
      show("bad", false);
      return;
    }
    active = -1;
    opened.clear();
    origin = "got";
    show("got", false);
  }
  window.addEventListener("hashchange", enter);
  enter();
  // Canvas is redrawn only when the measured fonts change, not on each resize.
  document.fonts
    .load("24px Galmuri", "세칸삐삐")
    .then(() => paint())
    .catch(() => paint());
  document.fonts.ready.then(() => paint());
})();
