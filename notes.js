"use strict";
// A card consists only of short strings and preselected case and stamp IDs.
// The fragment is a portable container, not a lock. Never treat its text as HTML.
const Notes = (() => {
  const max = 36,
    nameMax = 7,
    stampCount = 9;
  const colors = [
    ["tomato", "다홍", "#fb5631"],
    ["blue", "파랑", "#456fdf"],
    ["mint", "민트", "#78c5a1"],
    ["grape", "보라", "#b08cdf"],
  ];
  const examples = [
    {
      to: "수현",
      from: "민지",
      color: 0,
      pics: [0, 1, 2],
      lines: [
        "정류장까지 같이 걸은 날\n네 왼쪽 어깨만 젖었더라.",
        "우산을 다 내 쪽으로\n기울여 줘서 고마웠어.",
        "내일 또 비 온대.\n이번엔 내가 마중 갈게.",
      ],
    },
    {
      to: "아빠",
      from: "막내",
      color: 1,
      pics: [3, 4, 1],
      lines: [
        "아빠, 귤 보낸 거 받았어.\n큰 거 골라 보냈지?",
        "귤을 다 먹어 가는데\n맨 밑에 쪽지가 있더라.",
        "밥 잘 챙겨 먹고 있어.\n주말에 얼굴 보러 갈게!",
      ],
    },
    {
      to: "연우",
      from: "희진",
      color: 3,
      pics: [5, 6, 7],
      lines: [
        "새해에 뭐 할 거야?\n난 계획 하나 세웠어.",
        "네가 입버릇처럼 말하던\n그 바다 보러 가자.",
        "이번엔 빈말 아냐.\n기차표는 내가 맡을게!",
      ],
    },
  ];
  const segmenter =
    typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter("ko", { granularity: "grapheme" })
      : null;
  const split = (s) =>
    segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s);
  const count = (s) => split(s).length;
  const clean = (s) => s.normalize("NFC").replace(/\r\n?/g, "\n").replace(/\t/g, " ").trim();
  function normalize(d) {
    return {
      to: clean(d.to),
      from: clean(d.from),
      lines: d.lines.map(clean),
      pics: d.pics.slice(),
      color: d.color,
    };
  }
  function problem(s, name = false) {
    if (
      typeof s !== "string" ||
      s.length > 256 ||
      /[\u0000-\u0009\u000B-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff\ud800-\udfff]/u.test(
        s,
      )
    )
      return "보이지 않는 특수 문자를 빼 주세요.";
    if ((!name || s) && !s.replace(/[\s\u200c\u200d\uFE00-\uFE0F\p{Mark}]/gu, ""))
      return name ? "이름을 비우거나 글자를 넣어 주세요." : "안부를 한 줄 남겨 주세요.";
    if (name && s.includes("\n")) return "이름은 한 줄로 적어 주세요.";
    if (!name && s.split("\n").length > 3) return "세 줄 안에 적어 주세요.";
    if (count(s) > (name ? nameMax : max)) return (name ? nameMax : max) + "자 안에 적어 주세요.";
    if (new TextEncoder().encode(s).length > (name ? 52 : 230))
      return "긴 조합 문자를 조금 줄여 주세요.";
    return "";
  }
  function check(d) {
    if (
      !Number.isSafeInteger(d.color) ||
      !colors[d.color] ||
      problem(d.to, true) ||
      problem(d.from, true)
    )
      throw Error("invalid case or names");
    if (d.lines.length !== 3 || d.pics.length !== 3) throw Error("expected three slots");
    for (const k of [0, 1, 2]) {
      if (
        problem(d.lines[k]) ||
        !Number.isSafeInteger(d.pics[k]) ||
        d.pics[k] < 0 ||
        d.pics[k] >= stampCount
      )
        throw Error("invalid slot");
    }
    return d;
  }
  function pack(d) {
    const { color, to, from, pics, lines } = check(normalize(d));
    const json = JSON.stringify([1, color, to, from, pics, lines]);
    const raw = String.fromCharCode(...new TextEncoder().encode(json));
    return "#b=" + btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unpack(hash) {
    if (!/^#b=[A-Za-z0-9_-]{10,1900}$/.test(hash)) throw Error("invalid link");
    const raw = atob(hash.slice(3).replace(/-/g, "+").replace(/_/g, "/"));
    const values = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(raw, (c) => c.charCodeAt(0))),
    );
    if (
      !Array.isArray(values) ||
      values.length !== 6 ||
      values[0] !== 1 ||
      !Array.isArray(values[4]) ||
      !Array.isArray(values[5])
    )
      throw Error("invalid format");
    const [, color, to, from, pics, lines] = values;
    const d = check({ color, to, from, pics, lines });
    if (pack(d) !== hash) throw Error("incomplete or nonstandard link");
    return d;
  }
  // Prefer space breaks when the remainder can still fit. Never discard a character.
  function flow(ctx, text, maxWidth, unit = 1) {
    for (let size = 24; size >= 16; size -= 1) {
      ctx.font = unit * size + 'px Galmuri, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
      const lines = [];
      for (const paragraph of text.split("\n")) {
        let pending = split(paragraph);
        if (!pending.length) lines.push("");
        while (pending.length) {
          let take = 0;
          while (take < pending.length) {
            if (ctx.measureText(pending.slice(0, take + 1).join("")).width > maxWidth) break;
            take++;
          }
          if (!take) {
            lines.push(pending.shift());
            continue;
          }
          if (take < pending.length && pending[take] !== " ") {
            let sep = pending.slice(0, take + 1).lastIndexOf(" ");
            if (sep > take * 0.69) take = sep + 1;
          }
          lines.push(pending.splice(0, take).join("").trimEnd());
          while (pending[0] === " ") pending.shift();
        }
      }
      if (lines.length <= 3 && lines.every((row) => ctx.measureText(row).width <= maxWidth))
        return { lines, size };
    }
    return null;
  }
  return {
    normalize,
    count,
    split,
    colors,
    examples,
    max,
    nameMax,
    check,
    problem,
    pack,
    unpack,
    flow,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Notes;
