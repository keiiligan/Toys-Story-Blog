const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", false);
    }
  });
}
const quotes = [
  "“Reach for the sky!”",
  "“To infinity and beyond!”",
  "“There's a snake in my boot!”",
  "“You are a toy!”",
  "“Somebody's poisoned the water hole!”",
  "“I am Mr. Potato Head!”",
  "“Yee-haw! Giddy-up, partner!”",
];
const pullbox = document.querySelector("#pullbox");
if (pullbox) {
  const ring = pullbox.querySelector("#pull"),
    bubble = pullbox.querySelector("#quote"),
    vbox = pullbox.querySelector("#voicebox");
  const MAX = 120,
    TRIGGER = 45;
  let pull = 0,
    startY = 0,
    dragging = false,
    moved = false,
    anim = null,
    last = -1,
    typing = null;
  const set = (p) => pullbox.style.setProperty("--pull", p + "px");

  function say() {
    let i;
    do {
      i = Math.floor(Math.random() * quotes.length);
    } while (i === last);
    last = i;
    const text = quotes[i];
    let n = 0;
    clearInterval(typing);
    bubble.textContent = "";
    vbox.classList.remove("talk");
    void vbox.offsetWidth;
    vbox.classList.add("talk");
    typing = setInterval(() => {
      bubble.textContent = text.slice(0, ++n);
      if (n >= text.length) clearInterval(typing);
    }, 35);
  }
  function springBack(speak) {
    cancelAnimationFrame(anim);
    let x = pull,
      v = 0;
    if (speak) {
      pullbox.classList.add("used");
      setTimeout(say, 180);
    }
    (function step() {
      v += -0.22 * x;
      v *= 0.74;
      x = Math.max(-6, x + v);
      set(x);
      if (Math.abs(x) < 0.4 && Math.abs(v) < 0.4) {
        pull = 0;
        set(0);
        return;
      }
      anim = requestAnimationFrame(step);
    })();
    pull = 0;
  }
  ring.addEventListener("pointerdown", (e) => {
    cancelAnimationFrame(anim);
    dragging = true;
    moved = false;
    startY = e.clientY - pull;
    ring.setPointerCapture(e.pointerId);
  });
  ring.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const raw = Math.max(0, e.clientY - startY);
    pull = raw > MAX ? MAX + (raw - MAX) * 0.15 : raw;
    if (pull > 4) moved = true;
    set(pull);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      const p = pull;
      pull = p;
      springBack(p > TRIGGER);
    }
  };
  ring.addEventListener("pointerup", release);
  ring.addEventListener("pointercancel", release);
  ring.addEventListener("click", () => {
    if (moved) {
      moved = false;
      return;
    }
    cancelAnimationFrame(anim);
    const t0 = performance.now();
    (function down(t) {
      const k = Math.min(1, (t - t0) / 260);
      pull = MAX * 0.85 * (1 - (1 - k) * (1 - k));
      set(pull);
      if (k < 1) anim = requestAnimationFrame(down);
      else setTimeout(() => springBack(true), 120);
    })(t0);
  });
}

const etch = document.querySelector("#etch");
if (etch) {
  const sets = [...etch.querySelectorAll(".etch-set")];
  let cur = 0,
    turns = 0,
    busy = false;
  requestAnimationFrame(() => etch.classList.add("drawn"));
  etch.querySelectorAll(".eknob").forEach((k) =>
    k.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      turns += 1;
      etch
        .querySelectorAll(".eknob")
        .forEach(
          (x, i) =>
            (x.style.transform = `rotate(${(i ? -1 : 1) * turns * 300}deg)`),
        );
      etch.classList.remove("shake");
      void etch.offsetWidth;
      etch.classList.add("shake", "wiping");
      sets[cur].classList.add("erase");
      setTimeout(() => {
        sets[cur].classList.remove("on", "erase");
        cur = (cur + 1) % sets.length;
        etch.classList.remove("wiping", "drawn");
        void etch.offsetWidth;
        sets[cur].classList.add("on");
        etch.classList.add("drawn");
        busy = false;
      }, 750);
    }),
  );
}

const chest = document.querySelector("#chest");
if (chest) {
  const body = chest.querySelector(".chest-body"),
    tagsBox = chest.querySelector(".chest-tags"),
    hint = document.querySelector("#chest-hint");
  body.addEventListener("click", () => {
    const open = chest.classList.toggle("open");
    body.setAttribute("aria-expanded", open);
    body.setAttribute(
      "aria-label",
      open ? "Close the toy chest" : "Open the toy chest",
    );
    chest.style.paddingTop = open ? tagsBox.offsetHeight + 8 + "px" : "";
    chest.style.setProperty("--lid-h", tagsBox.offsetHeight + 6 + "px");
    if (hint)
      hint.textContent = open
        ? "Pick a tag to find its posts"
        : "Click the chest to see what's inside";
  });
}

const fbtns = document.querySelectorAll(".filters button");
const grid = document.querySelector(".filters + .grid");
let findNote = null;
if (grid) {
  findNote = document.createElement("p");
  findNote.className = "find-note";
  findNote.hidden = true;
  grid.before(findNote);
}
fbtns.forEach((b) =>
  b.addEventListener("click", () => {
    fbtns.forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    if (findNote) findNote.hidden = true;
    document.querySelectorAll(".post").forEach((p) => {
      p.hidden = !(b.dataset.tag === "all" || p.dataset.tag === b.dataset.tag);
    });
  }),
);
const find = new URLSearchParams(location.search).get("find");
if (find && findNote) {
  const word = find.toLowerCase();
  let count = 0;
  document.querySelectorAll(".post").forEach((p) => {
    const hit = p.textContent.toLowerCase().includes(word);
    p.hidden = !hit;
    if (hit) count++;
  });
  fbtns.forEach((x) => x.classList.remove("on"));
  if (!count)
    document.querySelectorAll(".post").forEach((p) => (p.hidden = false));
  findNote.innerHTML = count
    ? `Posts from the toy chest: <strong></strong> <button type="button">Show all posts</button>`
    : `No posts about <strong></strong> yet. Here are all of them. <button type="button">OK</button>`;
  findNote.querySelector("strong").textContent = find;
  findNote.hidden = false;
  findNote.querySelector("button").addEventListener("click", () => {
    const all = document.querySelector('.filters button[data-tag="all"]');
    if (all) all.click();
    history.replaceState(null, "", "blogs.html");
  });
}

const posts = [...document.querySelectorAll(".post[id]")];
const onBlogs = !!document.querySelector(".filters");
if (onBlogs) {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.hidden = true;
  modal.innerHTML = `<article class="postview" role="dialog" aria-modal="true" aria-labelledby="pv-title">
    <header class="pv-head"><span class="ic ic-woody pv-avatar" aria-hidden="true"></span><div><strong>Andy's Room</strong><time id="pv-time"></time></div><button class="pv-close" type="button">Close</button></header>
    <div class="pv-thumb thumb" id="pv-thumb"></div>
    <div class="pv-body"><span class="tag" id="pv-tag"></span><h2 id="pv-title"></h2><div id="pv-text"></div></div>
    <footer class="pv-foot"><button class="like" type="button"><span class="ic ic-star" aria-hidden="true"></span><span class="n">0</span> Likes</button><span class="pv-hint">Press Esc to close</span></footer></article>`;
  document.body.appendChild(modal);
  const $ = (id) => modal.querySelector(id),
    likes = {};
  let current = null;
  function openPost(p) {
    current = p.id;
    const th = p.querySelector(".thumb");
    $("#pv-thumb").className = "pv-thumb " + th.className;
    $("#pv-thumb").innerHTML = th.innerHTML;
    $("#pv-tag").textContent = p.querySelector(".tag").textContent;
    $("#pv-title").textContent = p.querySelector("h3").textContent;
    $("#pv-time").textContent = p.querySelector("time").textContent;
    const full = p.querySelector(".full");
    $("#pv-text").innerHTML = full
      ? full.innerHTML
      : p.querySelector("p").outerHTML;
    const l = likes[current] || { n: 0, on: false };
    $(".like .n").textContent = l.n;
    $(".like").classList.toggle("on", l.on);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $(".pv-close").focus();
  }
  function closePost() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  posts.forEach((p) => {
    p.tabIndex = 0;
    p.setAttribute("role", "button");
    p.addEventListener("click", () => openPost(p));
    p.addEventListener("keydown", (e) => {
      if (e.key === "Enter") openPost(p);
    });
  });
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest(".pv-close")) closePost();
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closePost();
  });
  $(".like").addEventListener("click", () => {
    const l = (likes[current] = likes[current] || { n: 0, on: false });
    l.on = !l.on;
    l.n += l.on ? 1 : -1;
    $(".like .n").textContent = l.n;
    $(".like").classList.toggle("on", l.on);
  });

  window.glowPost = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const all = document.querySelector('.filters button[data-tag="all"]');
    if (all) all.click();
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.classList.remove("glow");
    void el.offsetWidth;
    el.classList.add("glow");
    setTimeout(() => el.classList.remove("glow"), 7000);
  };
  const pick = sessionStorage.getItem("clawPick");
  if (pick) {
    sessionStorage.removeItem("clawPick");
    setTimeout(() => glowPost(pick), 400);
  } else if (location.hash.startsWith("#post")) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) openPost(el);
  }
}

const machine = document.querySelector("#claw-machine");
if (machine) {
  const glass = machine.querySelector("#cm-glass"),
    clawEl = machine.querySelector("#cm-claw"),
    grip = machine.querySelector("#cm-grip");
  const btn = machine.querySelector("#cm-btn"),
    stick = machine.querySelector("#cm-stick"),
    ticket = document.querySelector("#cm-ticket");
  const COLORS = [
    "#e0312b",
    "#f4c430",
    "#4aa8e8",
    "#6cbf3c",
    "#7b4fb3",
    "#f59ac0",
    "#ff9a3c",
    "#2fb5a8",
    "#c9302c",
    "#5b8def",
  ];
  const POSTS = 10,
    SIZE = 28,
    HOME_X = 34,
    CABLE = 10;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let curX = HOME_X;

  const W = glass.clientWidth,
    H = glass.clientHeight,
    left0 = 66,
    perRow = Math.max(3, Math.floor((W - left0 - 6) / (SIZE + 2)));
  const caps = [];
  for (let i = 0, row = 0, col = 0; i < POSTS; i++) {
    const n = perRow - (row % 2);
    const cap = document.createElement("span");
    cap.className = "cap";
    cap.dataset.post = "post" + (i + 1);
    cap.style.setProperty("--c", COLORS[i % COLORS.length]);
    cap.style.left =
      left0 + (row % 2) * (SIZE / 2 + 1) + col * (SIZE + 2) + "px";
    cap.style.top = H - SIZE - 2 - row * 23 + "px";
    glass.appendChild(cap);
    caps.push(cap);
    if (++col >= n) {
      col = 0;
      row++;
    }
  }
  function moveTo(x) {
    stick.className = "cm-stick " + (x > curX ? "r" : x < curX ? "l" : "");
    clawEl.style.setProperty("--x", x + "px");
    curX = x;
    return sleep(950).then(() => {
      stick.className = "cm-stick";
    });
  }
  async function play() {
    btn.disabled = true;
    btn.textContent = "Here it goes...";
    ticket.hidden = true;
    const cap = caps[Math.floor(Math.random() * caps.length)];
    await moveTo(cap.offsetLeft + SIZE / 2);
    machine.classList.add("open");
    await sleep(320);
    const drop =
      cap.getBoundingClientRect().top - grip.getBoundingClientRect().top;
    clawEl.style.setProperty("--cable", CABLE + drop + "px");
    await sleep(1050);
    machine.classList.remove("open");
    await sleep(350);
    grip.appendChild(cap);
    clawEl.style.setProperty("--cable", CABLE + "px");
    await sleep(1050);
    await moveTo(HOME_X);
    machine.classList.add("open");
    cap.classList.add("fall");
    await sleep(600);
    machine.classList.remove("open");
    reveal(cap.dataset.post);
    setTimeout(() => {
      cap.classList.remove("fall");
      glass.appendChild(cap);
      cap.classList.remove("respawn");
      void cap.offsetWidth;
      cap.classList.add("respawn");
      btn.disabled = false;
      btn.textContent = "Drop the claw";
    }, 1400);
  }
  function reveal(id) {
    const num = id.replace("post", "");
    const post = document.getElementById(id);
    ticket.innerHTML = "<strong>The claw has chosen!</strong><span></span>";
    ticket.querySelector("span").textContent = post
      ? post.querySelector("h3").textContent
      : "Post #" + num + ". Taking you there...";
    ticket.hidden = false;
    ticket.style.animation = "none";
    void ticket.offsetWidth;
    ticket.style.animation = "";
    if (onBlogs && window.glowPost) setTimeout(() => glowPost(id), 700);
    else {
      sessionStorage.setItem("clawPick", id);
      setTimeout(() => {
        location.href = "blogs.html";
      }, 1800);
    }
  }
  btn.addEventListener("click", play);
}

const MUSIC_SRC = "music/friend-in-me.mp3";
const START_AT = 13;
(function () {
  const landing = document.body.classList.contains("landing");
  if (landing) {
    sessionStorage.removeItem("bgTime");
    sessionStorage.removeItem("bgOn");
    return;
  }
  const saved = sessionStorage.getItem("bgTime");
  const startTime = saved !== null ? +saved : START_AT;

  const audio = new Audio();
  audio.src = MUSIC_SRC;
  audio.preload = "auto";
  audio.volume = 0.4;
  window.bgMusic = audio;
  audio.addEventListener(
    "loadedmetadata",
    () => {
      audio.currentTime = startTime;
    },
    { once: true },
  );
  audio.addEventListener("ended", () => {
    audio.currentTime = START_AT;
    audio.play();
  });
  audio.addEventListener("error", () =>
    console.warn("Music file not found:", MUSIC_SRC),
  );

  const btn = document.createElement("button");
  btn.className = "music-btn show off";
  btn.setAttribute("aria-label", "Toggle music");
  btn.innerHTML = '<span class="ic ic-note" aria-hidden="true"></span>';
  document.body.appendChild(btn);
  const sync = () => btn.classList.toggle("off", audio.paused);
  audio.addEventListener("play", sync);
  audio.addEventListener("pause", sync);
  audio.addEventListener("timeupdate", () =>
    sessionStorage.setItem("bgTime", audio.currentTime),
  );
  addEventListener("pagehide", () =>
    sessionStorage.setItem("bgTime", audio.currentTime),
  );

  const wantOn = () => sessionStorage.getItem("bgOn") !== "0";
  const start = () => {
    if (wantOn()) audio.play().catch(() => {});
  };
  start();
  ["pointerdown", "keydown"].forEach((ev) =>
    addEventListener(
      ev,
      function once() {
        removeEventListener(ev, once);
        if (audio.paused) start();
      },
      true,
    ),
  );

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
      sessionStorage.setItem("bgOn", "1");
      audio.play().catch(() => {});
    } else {
      sessionStorage.setItem("bgOn", "0");
      audio.pause();
    }
  });
})();
