"use strict";
// Thoria's Cat Café: a cozy, calming gift scene with synthesized ASMR sounds.
// Build with `npm run build` (outputs dist/main.js).
const W = 800;
const H = 450;
const CALM = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.4 : 1;
const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const ctx = canvas.getContext("2d");
const vol = $("vol");
const cats = [
    { x: 180, y: 252, s: 0.9, pose: "sit", body: "#2e2b3a", accent: "#2e2b3a", belly: "#4a4660", eye: "#ffd36b", phase: 0.5, happy: 0 },
    { x: 705, y: 252, s: 0.85, pose: "sit", body: "#a9adb8", accent: "#8a8e9c", belly: "#e4e6ec", eye: "#2a2033", phase: 2, happy: 0 },
    { x: 300, y: 398, s: 1, pose: "sleep", body: "#e8873a", accent: "#c9622a", belly: "#fbe3c4", eye: "#2a2033", phase: 1, happy: 0 },
    { x: 520, y: 410, s: 1.1, pose: "sit", body: "#f6efe4", accent: "#f6efe4", belly: "#ffffff", eye: "#2a2033", phase: 3.3, happy: 0 },
];
const rand = () => Math.random();
const drops = Array.from({ length: 70 }, () => ({ x: 90 + rand() * 180, y: 40 + rand() * 210, l: 8 + rand() * 10, v: 2.5 + rand() * 2.5 }));
const BOKEH_COLORS = ["#ffc46b", "#f4a6b8", "#8fb8ff"];
const bokeh = Array.from({ length: 9 }, () => ({ x: 95 + rand() * 170, y: 70 + rand() * 170, r: 6 + rand() * 12, c: BOKEH_COLORS[Math.floor(rand() * 3)], p: rand() * 6 }));
const dust = Array.from({ length: 26 }, () => ({ x: rand() * W, y: rand() * H, vx: (rand() - 0.5) * 0.15, vy: -0.05 - rand() * 0.12, life: rand() * 6, r: 1 + rand() * 1.6 }));
const steam = [];
const hearts = [];
let pets = 0;
function ell(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
}
function windowPath() {
    ctx.beginPath();
    ctx.moveTo(90, 250);
    ctx.lineTo(90, 130);
    ctx.arc(180, 130, 90, Math.PI, 0);
    ctx.lineTo(270, 250);
    ctx.closePath();
}
function drawRoom(t) {
    const wall = ctx.createLinearGradient(0, 0, 0, 340);
    wall.addColorStop(0, "#2a2346");
    wall.addColorStop(1, "#4b3150");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, 340);
    ctx.fillStyle = "rgba(255,255,255,.04)";
    for (let y = 20; y < 330; y += 30)
        for (let x = (y / 30) % 2 ? 15 : 0; x < W; x += 30)
            ell(x, y, 2, 2);
    // window with rain and city bokeh
    ctx.save();
    windowPath();
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 40, 0, 250);
    sky.addColorStop(0, "#1a2350");
    sky.addColorStop(1, "#3a3a78");
    ctx.fillStyle = sky;
    ctx.fillRect(80, 30, 200, 230);
    for (const b of bokeh) {
        ctx.globalAlpha = 0.25 + Math.sin(t * 0.8 * CALM + b.p) * 0.1;
        ctx.fillStyle = b.c;
        ell(b.x, b.y, b.r, b.r);
    }
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#cfe0ff";
    ctx.lineWidth = 1.2;
    for (const d of drops) {
        d.y += d.v * CALM;
        d.x -= 0.4 * CALM;
        if (d.y > 250) {
            d.y = 30;
            d.x = 90 + rand() * 190;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1.5, d.y + d.l);
        ctx.stroke();
    }
    ctx.restore();
    windowPath();
    ctx.strokeStyle = "#6b4a2e";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(180, 40);
    ctx.lineTo(180, 250);
    ctx.moveTo(90, 150);
    ctx.lineTo(270, 150);
    ctx.stroke();
    ctx.fillStyle = "#8a6140";
    ctx.fillRect(78, 250, 204, 12);
    // pendant lamps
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
        ctx.fillStyle = "#fff1d6";
        ell(lx, 98, 9, 5);
    }
    // shelf with plant, mug and books
    ctx.fillStyle = "#8a6140";
    ctx.fillRect(330, 170, 190, 8);
    ctx.fillStyle = "#c9788a";
    ctx.beginPath();
    ctx.moveTo(350, 170);
    ctx.lineTo(380, 170);
    ctx.lineTo(375, 146);
    ctx.lineTo(355, 146);
    ctx.fill();
    ctx.fillStyle = "#8fc79a";
    for (const k of [-1, 0, 1]) {
        ctx.save();
        ctx.translate(365, 146);
        ctx.rotate(k * 0.5 + Math.sin(t * 0.9 * CALM + k) * 0.05);
        ell(0, -16, 6, 16);
        ctx.restore();
    }
    ctx.fillStyle = "#fff1d6";
    ctx.fillRect(420, 152, 20, 18);
    ctx.fillStyle = "#f4a6b8";
    ctx.fillRect(470, 150, 12, 20);
    ctx.fillStyle = "#8fb8ff";
    ctx.fillRect(482, 154, 10, 16);
    ctx.fillStyle = "#ffc46b";
    ctx.fillRect(492, 148, 12, 22);
    // floor and rug
    ctx.fillStyle = "#5a3b24";
    ctx.fillRect(0, 336, W, H - 336);
    ctx.fillStyle = "rgba(0,0,0,.18)";
    for (let y = 360; y < H; y += 28)
        ctx.fillRect(0, y, W, 2);
    ctx.fillStyle = "rgba(201,120,138,.55)";
    ell(410, 405, 270, 40);
    // counter, mug
    ctx.fillStyle = "#5a3b24";
    ctx.fillRect(560, 262, 240, 78);
    ctx.fillStyle = "#8a6140";
    ctx.fillRect(550, 252, 250, 14);
    ctx.fillStyle = "#fff1d6";
    ctx.fillRect(610, 232, 24, 20);
    ctx.strokeStyle = "#fff1d6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(635, 242, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    // cushion for the sleeper
    ctx.fillStyle = "#e58fa3";
    ell(300, 402, 62, 16);
    ctx.fillStyle = "#f4a6b8";
    ell(300, 398, 56, 12);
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
    const squint = shut || c.happy > 0;
    ctx.strokeStyle = c.eye;
    ctx.lineWidth = 2.5;
    for (const sd of [-1, 1]) {
        if (squint) {
            ctx.beginPath();
            if (shut && c.happy <= 0)
                ctx.arc(sd * 9, -1, 4, 0, Math.PI);
            else
                ctx.arc(sd * 9, 2, 4, Math.PI, 0);
            ctx.stroke();
        }
        else {
            ctx.fillStyle = c.eye;
            ell(sd * 9, 0, 3.6, 4.6);
            ctx.fillStyle = "#ffffff";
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
    ctx.strokeStyle = "rgba(120,100,120,.55)";
    ctx.lineWidth = 1;
    for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sd * 15, 6);
        ctx.lineTo(sd * 31, 3);
        ctx.moveTo(sd * 15, 9);
        ctx.lineTo(sd * 31, 10);
        ctx.stroke();
    }
}
function drawCat(c, t) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.s, c.s);
    if (c.happy > 0)
        ctx.rotate(Math.sin(t * 22) * 0.025);
    ctx.lineCap = "round";
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ell(0, 2, c.pose === "sit" ? 30 : 48, 6);
    if (c.pose === "sit") {
        const sway = Math.sin(t * 1.3 * CALM + c.phase);
        const br = 1 + Math.sin(t * 1.7 * CALM + c.phase) * 0.02;
        ctx.strokeStyle = c.body;
        ctx.lineWidth = 11;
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
        ctx.translate(0, -70 + Math.sin(t * 1.7 * CALM + c.phase) * 1.2);
        ctx.rotate(Math.sin(t * 0.6 * CALM + c.phase) * 0.04);
        head(c, (t * 0.8 + c.phase) % 5 < 0.14);
        ctx.restore();
    }
    else {
        const br = 1 + Math.sin(t * 1.1 * CALM + c.phase) * 0.035;
        ctx.fillStyle = c.body;
        ell(6, -22, 42, 22 * br);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 3;
        for (const i of [0, 1, 2]) {
            ctx.beginPath();
            ctx.moveTo(-4 + i * 14, -40);
            ctx.lineTo(-1 + i * 14, -31);
            ctx.stroke();
        }
        ctx.strokeStyle = c.body;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(42, -14);
        ctx.quadraticCurveTo(56, 8, -14, 4);
        ctx.stroke();
        ctx.save();
        ctx.translate(-34, -20);
        ctx.scale(0.85, 0.85);
        head(c, true);
        ctx.restore();
        ctx.fillStyle = "#fff1d6";
        for (const k of [0, 1, 2]) {
            const p = (t * 0.3 * CALM + k / 3) % 1;
            ctx.globalAlpha = 1 - p;
            ctx.font = `600 ${12 + p * 10}px Fredoka, sans-serif`;
            ctx.fillText("z", -30 + p * 34, -46 - p * 44);
        }
        ctx.globalAlpha = 1;
    }
    ctx.restore();
}
function particles(t) {
    if (Math.floor(t * 8) !== Math.floor((t - 0.016) * 8))
        steam.push({ x: 622 + rand() * 8, y: 230, vx: 0, vy: -0.5 * CALM, life: 1, r: rand() * 6 });
    for (let i = steam.length - 1; i >= 0; i--) {
        const s = steam[i];
        s.y += s.vy;
        s.life -= 0.009;
        if (s.life <= 0) {
            steam.splice(i, 1);
            continue;
        }
        ctx.fillStyle = `rgba(255,241,214,${s.life * 0.22})`;
        ell(s.x + Math.sin(t * 2 + s.r) * 6, s.y, 4 + (1 - s.life) * 9, 4 + (1 - s.life) * 9);
    }
    for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < 0) {
            d.y = H;
            d.x = rand() * W;
        }
        ctx.fillStyle = `rgba(255,214,150,${0.25 + Math.sin(t + d.life) * 0.15})`;
        ell(d.x, d.y, d.r, d.r);
    }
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
}
function drawLight(t) {
    ctx.globalCompositeOperation = "lighter";
    for (const lx of [400, 620]) {
        const g = ctx.createRadialGradient(lx, 96, 6, lx, 96, 250);
        g.addColorStop(0, `rgba(255,196,107,${0.22 + Math.sin(t * 3 + lx) * 0.02})`);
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
let last = 0;
function frame(now) {
    const t = now / 1000;
    const dt = Math.min(0.05, t - last);
    last = t;
    for (const c of cats)
        if (c.happy > 0)
            c.happy -= dt;
    drawRoom(t);
    [...cats].sort((a, b) => a.y - b.y).forEach((c) => drawCat(c, t));
    particles(t);
    drawLight(t);
    requestAnimationFrame(frame);
}
// ---------- sound (all synthesized, no audio files) ----------
let mix = null;
const on = { rain: true, music: true, purr: true };
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let step = 2;
function noise(ac, brown) {
    const len = ac.sampleRate * 3;
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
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
    mix.purr.gain.setTargetAtTime(on.purr ? 0.5 : 0, t, 0.3);
    mix.master.gain.setTargetAtTime(Number(vol.value) / 100, t, 0.1);
}
function startAudio() {
    if (mix)
        return;
    const ac = new AudioContext();
    const master = ac.createGain();
    master.connect(ac.destination);
    const rain = ac.createGain();
    rain.connect(master);
    const purr = ac.createGain();
    purr.connect(master);
    const music = ac.createGain();
    music.connect(master);
    const wg = ac.createGain();
    wg.gain.value = 0.4;
    wg.connect(rain);
    noise(ac, false).connect(filter(ac, "highpass", 900)).connect(filter(ac, "lowpass", 7000)).connect(wg);
    noise(ac, true).connect(filter(ac, "lowpass", 380)).connect(rain);
    const am = ac.createGain();
    am.gain.value = 0.5;
    am.connect(purr);
    const lfo = ac.createOscillator();
    lfo.frequency.value = 24;
    const depth = ac.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth);
    depth.connect(am.gain);
    lfo.start();
    noise(ac, true).connect(filter(ac, "lowpass", 260)).connect(am);
    const delay = ac.createDelay(1);
    delay.delayTime.value = 0.38;
    const fb = ac.createGain();
    fb.gain.value = 0.38;
    const wet = ac.createGain();
    wet.gain.value = 0.5;
    music.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(wet);
    wet.connect(master);
    mix = { ac, master, rain, music, purr };
    void ac.resume();
    applyMix();
    nextNote();
    nextTap();
}
function playNote() {
    if (!mix || !on.music)
        return;
    step = Math.max(0, Math.min(SCALE.length - 1, step + Math.floor(Math.random() * 5) - 2));
    const { ac, music } = mix;
    const t = ac.currentTime;
    const parts = [[1, 0.12], [2, 0.025]];
    for (const [mult, v] of parts) {
        const o = ac.createOscillator();
        o.type = "sine";
        o.frequency.value = SCALE[step] * mult;
        const g = ac.createGain();
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
        o.connect(g);
        g.connect(music);
        o.start(t);
        o.stop(t + 2.5);
    }
}
function nextNote() { playNote(); window.setTimeout(nextNote, 1400 + Math.random() * 1800); }
function playTap() {
    if (!mix || !on.rain)
        return;
    const { ac, rain } = mix;
    const len = Math.floor(ac.sampleRate * 0.03);
    const b = ac.createBuffer(1, len, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++)
        d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource();
    s.buffer = b;
    const f = filter(ac, "bandpass", 1800 + Math.random() * 1800);
    f.Q.value = 3;
    const g = ac.createGain();
    g.gain.value = 1.5;
    s.connect(f);
    f.connect(g);
    g.connect(rain);
    s.start();
}
function nextTap() { playTap(); window.setTimeout(nextTap, 250 + Math.random() * 1100); }
function purrBurst() {
    if (!mix || !on.purr)
        return;
    mix.purr.gain.cancelScheduledValues(mix.ac.currentTime);
    mix.purr.gain.setTargetAtTime(1.4, mix.ac.currentTime, 0.2);
    window.setTimeout(applyMix, 2800);
}
// ---------- interaction ----------
function catAt(e) {
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) * W) / r.width;
    const my = ((e.clientY - r.top) * H) / r.height;
    return cats.find((c) => {
        const sit = c.pose === "sit";
        return Math.hypot(mx - c.x, my - (c.y - (sit ? 45 : 22) * c.s)) < (sit ? 48 : 56) * c.s;
    });
}
canvas.addEventListener("click", (e) => {
    const c = catAt(e);
    if (!c)
        return;
    c.happy = 2.4;
    for (let i = 0; i < 6; i++)
        hearts.push({ x: c.x + (rand() - 0.5) * 40, y: c.y - 90 * c.s, vx: (rand() - 0.5) * 0.6, vy: -0.7 - rand() * 0.5, life: 1, r: 10 + rand() * 8 });
    pets++;
    $("pets").textContent = String(pets);
    purrBurst();
});
canvas.addEventListener("mousemove", (e) => { canvas.style.cursor = catAt(e) ? "pointer" : "default"; });
["rain", "music", "purr"].forEach((k) => {
    const b = $("t-" + k);
    b.addEventListener("click", () => { on[k] = !on[k]; b.setAttribute("aria-pressed", String(on[k])); applyMix(); });
});
vol.addEventListener("input", applyMix);
const LINES = [
    "Your work keeps ArchMC running.",
    "Water break? The cats will wait.",
    "You're allowed to rest.",
    "The cats say you're doing great.",
    "Unclench your shoulders. Just a little.",
];
const whisper = $("whisper");
let li = 0;
function rotateWhisper() {
    whisper.classList.add("fade");
    window.setTimeout(() => { li = (li + 1) % LINES.length; whisper.textContent = LINES[li]; whisper.classList.remove("fade"); }, 700);
}
const breatheBtn = $("breathe");
const panel = $("breath");
const breathText = $("breathText");
let breathTimer = 0;
function stopBreath() {
    window.clearInterval(breathTimer);
    panel.hidden = true;
    breatheBtn.textContent = "Breathe with the cats";
}
breatheBtn.addEventListener("click", () => {
    if (!panel.hidden) {
        stopBreath();
        return;
    }
    panel.hidden = false;
    breatheBtn.textContent = "Stop";
    breathText.textContent = "Breathe in";
    let n = 0;
    breathTimer = window.setInterval(() => {
        n++;
        if (n >= 10) {
            stopBreath();
            whisper.textContent = "Nice. Whenever you're ready, you've got this.";
            return;
        }
        breathText.textContent = n % 2 === 0 ? "Breathe in" : "Breathe out";
    }, 4000);
});
const gift = $("gift");
gift.addEventListener("click", () => {
    try {
        startAudio();
    }
    catch { /* audio is optional */ }
    gift.classList.add("open");
    window.setTimeout(() => {
        $("intro").hidden = true;
        $("stage").hidden = false;
        requestAnimationFrame(frame);
        window.setInterval(rotateWhisper, 9000);
    }, 900);
});
