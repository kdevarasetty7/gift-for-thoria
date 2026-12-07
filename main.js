"use strict";
// Thoria's Cat Café: a chill cat café game with synthesized ASMR sounds.
// Build with `npm run build` (main.ts -> main.js).
const W = 800;
const H = 450;
const ICON = { fish: "🐟", milk: "🥛", cake: "🧁", tea: "🍵" };
const ITEMS = Object.keys(ICON);
const LOOKS = [
    { body: "#e8873a", accent: "#c9622a", belly: "#fbe3c4", eye: "#2a2033" },
    { body: "#a9adb8", accent: "#8a8e9c", belly: "#e4e6ec", eye: "#2a2033" },
    { body: "#f6efe4", accent: "#f6efe4", belly: "#ffffff", eye: "#2a2033" },
    { body: "#2e2b3a", accent: "#2e2b3a", belly: "#4a4660", eye: "#ffd36b" },
    { body: "#d9b98c", accent: "#b8946a", belly: "#f4e6cf", eye: "#2a2033" },
];
const SPOTS = [{ x: 250, y: 395 }, { x: 440, y: 405 }, { x: 630, y: 395 }];
const rand = () => Math.random();
const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const ctx = canvas.getContext("2d");
const vol = $("vol");
const guests = [];
let attack = null;
const hearts = [];
let selected = null;
let coins = 0, served = 0, pets = 0, milk = 0, caught = 0;
let spawnIn = 1.5, attackIn = 12 + rand() * 8, shake = 0;
const quests = [
    { text: "Serve 3 hungry cats", got: () => served, goal: 3, done: false },
    { text: "Pet 5 cats", got: () => pets, goal: 5, done: false },
    { text: "Serve 2 glasses of milk", got: () => milk, goal: 2, done: false },
    { text: "Say hi to a surprise cat", got: () => caught, goal: 1, done: false },
    { text: "Earn 30 coins", got: () => coins, goal: 30, done: false },
];
function newCat(x, y, s) {
    const l = LOOKS[Math.floor(rand() * LOOKS.length)];
    return { ...l, x, y, s, phase: rand() * 6, happy: 0, lift: 0, rot: 0 };
}
// ---------- drawing ----------
function ell(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}
const drops = Array.from({ length: 60 }, () => ({ x: 90 + rand() * 180, y: 40 + rand() * 210, v: 2.5 + rand() * 2.5 }));
function drawRoom(t) {
    const wall = ctx.createLinearGradient(0, 0, 0, 340);
    wall.addColorStop(0, "#2a2346");
    wall.addColorStop(1, "#4b3150");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, 340);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(90, 250);
    ctx.lineTo(90, 130);
    ctx.arc(180, 130, 90, Math.PI, 0);
    ctx.lineTo(270, 250);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = "#26306a";
    ctx.fillRect(80, 30, 200, 230);
    ctx.fillStyle = "rgba(255,196,107,.3)";
    for (const b of [[120, 200, 12], [210, 170, 9], [160, 120, 7], [235, 215, 11]])
        ell(b[0], b[1] + Math.sin(t + b[0]) * 2, b[2], b[2]);
    ctx.strokeStyle = "rgba(207,224,255,.5)";
    ctx.lineWidth = 1.2;
    for (const d of drops) {
        d.y += d.v;
        if (d.y > 250) {
            d.y = 30;
            d.x = 90 + rand() * 190;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1.5, d.y + 12);
        ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "#6b4a2e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(90, 250);
    ctx.lineTo(90, 130);
    ctx.arc(180, 130, 90, Math.PI, 0);
    ctx.lineTo(270, 250);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#8a6140";
    ctx.fillRect(78, 250, 204, 12);
    for (const lx of [400, 620]) {
        ctx.strokeStyle = "#1a1530";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 70);
        ctx.stroke();
        ctx.fillStyle = "#e8a85a";
        ctx.beginPath();
        ctx.arc(lx, 96, 28, Math.PI, 0);
        ctx.fill();
    }
    ctx.fillStyle = "#5a3b24";
    ctx.fillRect(0, 336, W, H - 336);
    ctx.fillStyle = "rgba(201,120,138,.5)";
    ell(440, 410, 340, 40);
    ctx.fillStyle = "#e58fa3";
    for (const p of SPOTS)
        ell(p.x, p.y + 4, 46, 12);
    ctx.fillStyle = "#5a3b24";
    ctx.fillRect(560, 262, 240, 76);
    ctx.fillStyle = "#8a6140";
    ctx.fillRect(550, 252, 250, 14);
    ctx.font = "26px sans-serif";
    ctx.textAlign = "center";
    ITEMS.forEach((it, i) => { ctx.fillText(ICON[it], 600 + i * 50, 246); });
}
function head(c, shut) {
    ctx.fillStyle = c.body;
    for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 22, -6);
        ctx.lineTo(sd * 18, -36);
        ctx.lineTo(sd * 3, -19);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = "#f4a6b8";
    for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 18, -12);
        ctx.lineTo(sd * 16, -28);
        ctx.lineTo(sd * 7, -19);
        ctx.closePath();
        ctx.fill();
    }
    ctx.fillStyle = c.body;
    ell(0, 0, 25, 21);
    ctx.lineCap = "round";
    if (c.accent !== c.body) {
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 3;
        for (const x of [-6, 0, 6]) {
            ctx.beginPath();
            ctx.moveTo(x, -20);
            ctx.lineTo(x, -12);
            ctx.stroke();
        }
    }
    ctx.strokeStyle = c.eye;
    ctx.lineWidth = 2.5;
    for (const sd of [-1, 1]) {
        if (shut || c.happy > 0) {
            ctx.beginPath();
            ctx.arc(sd * 9, 2, 4, Math.PI, 0);
            ctx.stroke();
        }
        else {
            ctx.fillStyle = c.eye;
            ell(sd * 9, 0, 3.6, 4.6);
            ctx.fillStyle = "#fff";
            ell(sd * 9 + 1.2, -1.8, 1.3, 1.3);
        }
    }
    ctx.fillStyle = "rgba(244,166,184,.55)";
    ell(-16, 8, 5, 3);
    ell(16, 8, 5, 3);
    ctx.fillStyle = "#f08aa0";
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(3, 5);
    ctx.lineTo(0, 8.5);
    ctx.fill();
    ctx.strokeStyle = "#f08aa0";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2.5, 8.5, 2.5, 0, Math.PI);
    ctx.arc(2.5, 8.5, 2.5, 0, Math.PI);
    ctx.stroke();
}
function drawCat(c, t) {
    ctx.save();
    ctx.translate(c.x, c.y - c.lift);
    ctx.scale(c.s, c.s);
    ctx.rotate(c.rot);
    if (c.happy > 0)
        ctx.rotate(Math.sin(t * 22) * 0.025);
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ell(0, 2 + c.lift, 30, 6);
    const sway = Math.sin(t * 1.3 + c.phase), br = 1 + Math.sin(t * 1.7 + c.phase) * 0.02;
    ctx.strokeStyle = c.body;
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(20, -8);
    ctx.quadraticCurveTo(66, -4, 54 + sway * 12, -54);
    ctx.stroke();
    ctx.fillStyle = c.body;
    ell(0, -30, 27, 32 * br);
    ctx.fillStyle = c.belly;
    ell(0, -24, 15, 20 * br);
    ell(-11, -4, 10, 6);
    ell(11, -4, 10, 6);
    ctx.save();
    ctx.translate(0, -70 + Math.sin(t * 1.7 + c.phase));
    ctx.rotate(Math.sin(t * 0.6 + c.phase) * 0.04);
    head(c, (t * 0.8 + c.phase) % 5 < 0.14);
    ctx.restore();
    ctx.restore();
}
function bubble(x, y, text, rx) {
    ctx.fillStyle = "#fff1d6";
    ell(x, y, rx, 20);
    ell(x - 6, y + 25, 5, 5);
    ell(x - 9, y + 33, 3, 3);
    ctx.fillStyle = "#2a2033";
    ctx.font = text.length > 3 ? "600 15px Fredoka, sans-serif" : "22px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y + 6);
}
function drawLight(t) {
    ctx.globalCompositeOperation = "lighter";
    for (const lx of [400, 620]) {
        const g = ctx.createRadialGradient(lx, 96, 6, lx, 96, 250);
        g.addColorStop(0, `rgba(255,196,107,${0.2 + Math.sin(t * 3 + lx) * 0.02})`);
        g.addColorStop(1, "rgba(255,196,107,0)");
        ctx.fillStyle = g;
        ctx.fillRect(lx - 250, 0, 500, H);
    }
    ctx.globalCompositeOperation = "source-over";
    const v = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 520);
    v.addColorStop(0, "rgba(12,8,28,0)");
    v.addColorStop(1, "rgba(12,8,28,.55)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
}
// ---------- sound (all synthesized) ----------
let mix = null;
const on = { rain: true, music: true, purr: true };
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let step = 2;
function noise(ac, brown) {
    const len = ac.sampleRate * 3, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) {
            prev = (prev + 0.02 * w) / 1.02;
            d[i] = prev * 3.5;
        }
        else
            d[i] = w;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start();
    return src;
}
function filter(ac, type, freq) {
    const f = ac.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    return f;
}
function applyMix() {
    if (!mix)
        return;
    const t = mix.ac.currentTime;
    mix.rain.gain.setTargetAtTime(on.rain ? 0.35 : 0, t, 0.3);
    mix.music.gain.setTargetAtTime(on.music ? 0.9 : 0, t, 0.3);
    mix.purr.gain.setTargetAtTime(on.purr ? 0.3 : 0, t, 0.3);
    mix.master.gain.setTargetAtTime(Number(vol.value) / 100, t, 0.1);
}
function startAudio() {
    if (mix)
        return;
    const ac = new AudioContext();
    const g = () => ac.createGain();
    const master = g(), rain = g(), purr = g(), music = g(), sfx = g();
    master.connect(ac.destination);
    [rain, purr, music, sfx].forEach((n) => { n.connect(master); });
    const wg = g();
    wg.gain.value = 0.4;
    wg.connect(rain);
    noise(ac, false).connect(filter(ac, "highpass", 900)).connect(filter(ac, "lowpass", 7000)).connect(wg);
    noise(ac, true).connect(filter(ac, "lowpass", 380)).connect(rain);
    const am = g();
    am.gain.value = 0.5;
    am.connect(purr);
    const lfo = ac.createOscillator();
    lfo.frequency.value = 24;
    const depth = g();
    depth.gain.value = 0.5;
    lfo.connect(depth);
    depth.connect(am.gain);
    lfo.start();
    noise(ac, true).connect(filter(ac, "lowpass", 260)).connect(am);
    const delay = ac.createDelay(1);
    delay.delayTime.value = 0.38;
    const fb = g();
    fb.gain.value = 0.38;
    const wet = g();
    wet.gain.value = 0.5;
    music.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    mix = { ac, master, rain, music, purr, sfx };
    void ac.resume();
    applyMix();
    nextNote();
    nextTap();
}
function tone(freq, dur, v, bus, delay = 0, type = "sine") {
    if (!mix)
        return;
    const t = mix.ac.currentTime + delay, o = mix.ac.createOscillator(), g = mix.ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(mix[bus]);
    o.start(t);
    o.stop(t + dur + 0.1);
}
function burst(type, freq, len, v, bus, delay = 0) {
    if (!mix)
        return;
    const ac = mix.ac, n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++)
        d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource();
    s.buffer = b;
    const f = filter(ac, type, freq);
    f.Q.value = 3;
    const g = ac.createGain();
    g.gain.value = v;
    s.connect(f);
    f.connect(g);
    g.connect(mix[bus]);
    s.start(ac.currentTime + delay);
}
function mew(pitch) {
    if (!mix)
        return;
    const t = mix.ac.currentTime, o = mix.ac.createOscillator(), g = mix.ac.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(520 * pitch, t);
    o.frequency.linearRampToValueAtTime(900 * pitch, t + 0.12);
    o.frequency.linearRampToValueAtTime(600 * pitch, t + 0.32);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    o.connect(g);
    g.connect(mix.sfx);
    o.start(t);
    o.stop(t + 0.4);
}
const ding = () => { tone(880, 1.2, 0.12, "sfx"); tone(1318, 1, 0.06, "sfx"); };
const lap = () => { for (let i = 0; i < 4; i++)
    burst("bandpass", 1300, 0.05, 1.2, "sfx", i * 0.16); };
const chime = () => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(f, 1.6, 0.1, "sfx", i * 0.14); }); };
function purrBurst() {
    if (!mix || !on.purr)
        return;
    mix.purr.gain.cancelScheduledValues(mix.ac.currentTime);
    mix.purr.gain.setTargetAtTime(1.4, mix.ac.currentTime, 0.2);
    window.setTimeout(applyMix, 2500);
}
function nextNote() {
    if (mix && on.music) {
        step = Math.max(0, Math.min(SCALE.length - 1, step + Math.floor(rand() * 5) - 2));
        tone(SCALE[step], 2.4, 0.12, "music");
        tone(SCALE[step] * 2, 2.4, 0.025, "music");
    }
    window.setTimeout(nextNote, 1400 + rand() * 1800);
}
function nextTap() {
    if (on.rain)
        burst("bandpass", 1800 + rand() * 1800, 0.03, 1.5, "rain");
    window.setTimeout(nextTap, 250 + rand() * 1100);
}
// ---------- game logic ----------
const statusEl = $("status");
const say = (m) => { statusEl.textContent = m; };
function renderQuests() {
    $("quests").innerHTML = quests.map((q) => `<li class="${q.done ? "done" : ""}">${q.done ? "✔" : "○"} ${q.text} (${Math.min(q.got(), q.goal)}/${q.goal})</li>`).join("");
}
function bump() {
    $("coins").textContent = String(coins);
    let fresh = false;
    for (const q of quests)
        if (!q.done && q.got() >= q.goal) {
            q.done = true;
            fresh = true;
            say("Quest complete: " + q.text + " ✨");
        }
    renderQuests();
    if (!fresh)
        return;
    chime();
    if (quests.every((q) => q.done))
        window.setTimeout(() => { $("win").showModal(); }, 1500);
}
function loveBurst(c, n) {
    for (let i = 0; i < n; i++)
        hearts.push({ x: c.x + (rand() - 0.5) * 40, y: c.y - 90 * c.s, vx: (rand() - 0.5) * 0.6, vy: -0.7 - rand() * 0.5, life: 1, r: 10 + rand() * 8 });
}
function spawnGuest() {
    const free = SPOTS.map((_p, i) => i).filter((i) => !guests.some((g) => g.spot === i));
    if (!free.length)
        return;
    const spot = free[Math.floor(rand() * free.length)];
    guests.push({ ...newCat(-60, SPOTS[spot].y, 1), want: ITEMS[Math.floor(rand() * ITEMS.length)], spot, state: "in", t: 0 });
}
function launchAttack() {
    const left = rand() < 0.5, c = newCat(0, 0, 1.5);
    attack = { ...c, state: "fly", t: 0, sx: left ? -80 : W + 80, sy: 200 + rand() * 80, fx: 200 + rand() * 400, fy: 345 + rand() * 50 };
    say("A surprise cat is pouncing in! 🐾");
}
function update(dt) {
    const all = attack ? [...guests, attack] : [...guests];
    for (const c of all)
        if (c.happy > 0)
            c.happy -= dt;
    spawnIn -= dt;
    if (spawnIn <= 0 && guests.length < 3) {
        spawnGuest();
        spawnIn = 3 + rand() * 4;
    }
    for (let i = guests.length - 1; i >= 0; i--) {
        const g = guests[i], sp = SPOTS[g.spot];
        if (g.state === "in") {
            g.x += 150 * dt;
            g.lift = Math.abs(Math.sin(g.x / 14)) * 7;
            if (g.x >= sp.x) {
                g.x = sp.x;
                g.lift = 0;
                g.state = "wait";
                mew(1);
            }
        }
        else if (g.state === "eat") {
            g.t -= dt;
            if (g.t <= 0)
                g.state = "out";
        }
        else if (g.state === "out") {
            g.x += 170 * dt;
            g.lift = Math.abs(Math.sin(g.x / 14)) * 7;
            if (g.x > W + 80)
                guests.splice(i, 1);
        }
    }
    attackIn -= dt;
    if (!attack && attackIn <= 0)
        launchAttack();
    const a = attack;
    if (!a)
        return;
    a.t += dt;
    if (a.state === "fly") {
        const p = Math.min(1, a.t / 0.7);
        a.x = a.sx + (a.fx - a.sx) * p;
        a.y = a.sy + (a.fy - a.sy) * p;
        a.lift = Math.sin(p * Math.PI) * 150;
        a.rot = (1 - p) * 0.8 * (a.sx < a.fx ? 1 : -1);
        if (p >= 1) {
            a.state = "sit";
            a.t = 0;
            a.lift = 0;
            a.rot = 0;
            shake = 12;
            burst("lowpass", 160, 0.25, 3, "sfx");
            mew(1.3);
        }
    }
    else if (a.state === "sit") {
        if (a.t > 8) {
            a.state = "leave";
            a.t = 0;
        }
    }
    else {
        a.x += (a.x < W / 2 ? -1 : 1) * 230 * dt;
        a.lift = Math.abs(Math.sin(a.t * 12)) * 20;
        if (a.x < -100 || a.x > W + 100) {
            attack = null;
            attackIn = 20 + rand() * 15;
        }
    }
}
function frame(now) {
    const t = now / 1000;
    update(Math.min(0.05, t - last));
    last = t;
    ctx.save();
    if (shake > 0.2) {
        ctx.translate((rand() - 0.5) * shake, (rand() - 0.5) * shake);
        shake *= 0.88;
    }
    drawRoom(t);
    const all = attack ? [...guests, attack] : [...guests];
    all.sort((a, b) => a.y - b.y).forEach((c) => { drawCat(c, t); });
    for (const g of guests)
        if (g.state === "wait")
            bubble(g.x, g.y - 135, ICON[g.want], 24);
    if (attack && attack.state === "sit")
        bubble(attack.x, attack.y - 175, "Pet me!", 46);
    for (let i = hearts.length - 1; i >= 0; i--) {
        const h = hearts[i];
        h.x += h.vx;
        h.y += h.vy;
        h.life -= 0.012;
        if (h.life <= 0) {
            hearts.splice(i, 1);
            continue;
        }
        ctx.globalAlpha = h.life;
        ctx.fillStyle = "#f4a6b8";
        ctx.font = `${h.r * 2}px sans-serif`;
        ctx.fillText("♥", h.x, h.y);
    }
    ctx.globalAlpha = 1;
    drawLight(t);
    ctx.restore();
    requestAnimationFrame(frame);
}
let last = 0;
// ---------- input ----------
function catAt(e) {
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) * W) / r.width, my = ((e.clientY - r.top) * H) / r.height;
    const list = attack && attack.state === "sit" ? [attack, ...guests] : [...guests];
    return list.find((c) => Math.hypot(mx - c.x, my - (c.y - c.lift - 45 * c.s)) < 50 * c.s);
}
canvas.addEventListener("mousemove", (e) => { canvas.style.cursor = catAt(e) ? "pointer" : "default"; });
canvas.addEventListener("click", (e) => {
    const c = catAt(e);
    if (!c)
        return;
    if (c === attack && attack) {
        attack.happy = 2;
        attack.state = "leave";
        attack.t = 0;
        loveBurst(c, 12);
        caught++;
        coins += 5;
        purrBurst();
        say("What a sweet surprise! +5 🪙");
    }
    else {
        const g = c;
        if (selected && g.state === "wait") {
            if (g.want === selected) {
                g.state = "eat";
                g.t = 2.2;
                g.happy = 2.2;
                loveBurst(g, 6);
                served++;
                coins += 3;
                if (selected === "milk")
                    milk++;
                ding();
                lap();
                say("Yum! +3 🪙");
            }
            else {
                mew(0.8);
                say("Hmm, they wanted a " + ICON[g.want] + " instead.");
                return;
            }
            setSelected(null);
        }
        else {
            g.happy = 2;
            loveBurst(g, 4);
            pets++;
            coins += 1;
            purrBurst();
            say("Purrrr. +1 🪙");
        }
    }
    bump();
});
const tools = document.querySelectorAll(".tool");
function setSelected(it) {
    selected = it;
    tools.forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.item === it)); });
}
tools.forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
        const it = b.dataset.item;
        setSelected(selected === it ? null : it);
        if (selected)
            say("Now click the cat who wants the " + ICON[it] + ".");
    });
});
["rain", "music", "purr"].forEach((k) => {
    const b = $("t-" + k);
    b.addEventListener("click", () => { on[k] = !on[k]; b.setAttribute("aria-pressed", String(on[k])); applyMix(); });
});
vol.addEventListener("input", applyMix);
$("start").addEventListener("click", () => {
    try {
        startAudio();
    }
    catch { /* sound is optional */ }
    $("intro").hidden = true;
    $("game").hidden = false;
    renderQuests();
    requestAnimationFrame(frame);
});
