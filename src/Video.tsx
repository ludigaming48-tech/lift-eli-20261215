// VIDEO 11 — "Tali Dipotong, Liftnya Menolak Jatuh" (nomor 5, 14 Des 2026).
// Eli + Joss kustom baru, 15 take, 3 set, per daun 5 keadaan, dissolve 4-5 frame
// kedua sisi bergerak, timing suara H nyata. TANPA render full di nomor 5.
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, type ActName, type PersonP} from './engine/chars/rig';
import type {Expr} from './engine/chars/charparts';
import {CAPS, TAKES, TOTAL} from './timing';
export {TOTAL};
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#241a20';
function seg(t: number, ks: [number, number][]): number {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0])
    return lerp(ks[i - 1][1], ks[i][1], sm((t - ks[i - 1][0]) / Math.max(1e-6, ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
const denyut = (t: number, a: number, b: number, r = 0.15) => sm(cl((t - a) / r)) * (1 - sm(cl((t - b) / r)));
function peran(t: number, beats: [number, ActName, Expr][]): Pick<PersonP, 'act' | 'expr' | 'from' | 'k' | 'lf'> {
  let i = 0; while (i + 1 < beats.length && beats[i + 1][0] <= t) i++;
  const [a, act, expr] = beats[i], prev = i > 0 ? beats[i - 1] : null;
  return {act, expr, lf: Math.round((t - a) * 30), from: prev ? {act: prev[1], expr: prev[2]} : undefined,
    k: prev ? cl((t - a) * 30 / 7) : 1};
}
// ---------- tekstur kanvas kaya ----------
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const grain = (g: CanvasRenderingContext2D, w: number, h: number, n: number, col: string, a = 0.06) => {
  for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = a * (0.4 + rnd(i * 3 + w));
    g.beginPath(); g.ellipse(rnd(i + w) * w, rnd(i * 7) * h, 14 + rnd(i * 11) * 70, 6 + rnd(i * 13) * 26, rnd(i) * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const kayuTex = (key = 'kayu', base = '#8a653f') => makeTex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.strokeStyle = i % 3 ? 'rgba(66,42,22,0.42)' : 'rgba(198,158,100,0.45)';
    g.lineWidth = 2 + rnd(i) * 4; g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 170, x - 14, 340, x + 6, 512); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = 50 + rnd(i * 7) * 420, y = 50 + rnd(i * 11) * 420;
    g.strokeStyle = 'rgba(56,35,18,0.6)'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y, 12, 21, 0.2, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(x, y, 5, 9, 0.2, 0, 7); g.stroke(); }
  grain(g, 512, 512, 30, '#5a3d22', 0.10);
});
const lantaiTex = () => { const t = makeTex('lantai', 1024, 1024, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = ['#a87c4e', '#9a6f43', '#b18455', '#93683e'][i % 4]; g.fillRect(0, i * 128, 1024, 128); }
  for (let i = 0; i < 220; i++) { g.strokeStyle = i % 3 ? 'rgba(86,57,30,0.38)' : 'rgba(210,170,110,0.30)'; g.lineWidth = 2 + rnd(i) * 2;
    g.beginPath(); const y = rnd(i * 3) * 1024; g.moveTo(0, y); g.bezierCurveTo(340, y + 8, 680, y - 8, 1024, y + 4); g.stroke(); }
  g.fillStyle = 'rgba(36,24,18,0.9)'; for (let i = 0; i <= 8; i++) g.fillRect(0, i * 128 - 4, 1024, 8);
  for (let i = 0; i < 8; i++) { const x = (i * 397) % 1024; g.fillRect(x, i * 128, 7, 128);
    g.fillStyle = '#3a2c20'; for (const dx of [18, 1006]) { g.beginPath(); g.arc(dx, i * 128 + 24, 6, 0, 7); g.arc(dx, i * 128 + 104, 6, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(36,24,18,0.9)'; }
  grain(g, 1024, 1024, 70, '#6b4a2a', 0.10);
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; };
const bataTex = (key = 'bata', gelap = false) => makeTex(key, 1024, 1024, (g) => {
  g.fillStyle = gelap ? '#5a4038' : '#8a6a58'; g.fillRect(0, 0, 1024, 1024);
  const cols = gelap ? ['#7a4a3c', '#6e4236', '#83523f', '#75463a'] : ['#a86a52', '#9c604a', '#b27358', '#95573f'];
  for (let r = 0; r < 16; r++) for (let i = -1; i < 6; i++) {
    g.fillStyle = cols[Math.floor(rnd(r * 13 + i * 7) * 4)];
    g.beginPath(); g.roundRect(i * 205 + (r % 2) * 102 + 6, r * 64 + 6, 193, 52, 7); g.fill();
    g.fillStyle = 'rgba(255,220,190,0.13)'; g.fillRect(i * 205 + (r % 2) * 102 + 10, r * 64 + 8, 185, 7); }
  grain(g, 1024, 1024, 90, '#4a3026', 0.13); grain(g, 1024, 1024, 50, '#d8a880', 0.08);
});
/** Dinding kaca-besi Crystal Palace: lengkung, mullion, langit bergradasi, kubah, galeri. */
const aulaTex = () => makeTex('aula', 2048, 1152, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 1152);
  sky.addColorStop(0, '#2c5ca8'); sky.addColorStop(0.35, '#4a7cc4'); sky.addColorStop(0.68, '#8fb4dc'); sky.addColorStop(1, '#c8d8e4');
  g.fillStyle = sky; g.fillRect(0, 0, 2048, 1152);
  // awan lembut di balik kaca
  for (let i = 0; i < 26; i++) { const x = rnd(i * 7) * 2048, y = 40 + rnd(i * 11) * 420;
    for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(255,252,248,${0.20 + rnd(k + i) * 0.35})`;
      g.beginPath(); g.ellipse(x + (k - 3) * 46, y + Math.sin(k) * 14, 74 - Math.abs(k - 3) * 9, 24, 0, 0, 7); g.fill(); } }
  // siluet kota jauh
  g.fillStyle = 'rgba(90,110,145,0.55)';
  for (let i = 0; i < 34; i++) { const w = 40 + rnd(i * 3) * 70, h = 90 + rnd(i * 7) * 200;
    g.fillRect(i * 62, 860 - h, w, h); if (i % 5 === 0) { g.beginPath(); g.moveTo(i * 62 + w / 2 - 8, 860 - h); g.lineTo(i * 62 + w / 2, 800 - h); g.lineTo(i * 62 + w / 2 + 8, 860 - h); g.fill(); } }
  const besi = '#1d4038', besi2 = '#2a5a4c';
  // petak kaca halus
  g.strokeStyle = 'rgba(29,64,56,0.42)'; g.lineWidth = 3;
  for (let x = 0; x <= 2048; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 900); g.stroke(); }
  for (let y = 0; y <= 900; y += 62) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  // kilau kaca miring
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + rnd(i) * 0.10})`;
    const x = rnd(i * 13) * 2048, y = rnd(i * 17) * 760;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 130, y - 60); g.lineTo(x + 180, y - 60); g.lineTo(x + 50, y); g.closePath(); g.fill(); }
  // 5 lengkung besar + rusuk kipas
  for (let a = 0; a < 5; a++) { const cx = 205 + a * 410, w = 360, top = 70, spring = 430;
    g.lineWidth = 26; g.strokeStyle = besi;
    g.beginPath(); g.moveTo(cx - w / 2, 900); g.lineTo(cx - w / 2, spring);
    g.ellipse(cx, spring, w / 2, spring - top, 0, Math.PI, 0); g.lineTo(cx + w / 2, 900); g.stroke();
    g.lineWidth = 7; g.strokeStyle = besi2;
    g.beginPath(); g.moveTo(cx - w / 2 + 26, 900); g.lineTo(cx - w / 2 + 26, spring);
    g.ellipse(cx, spring, w / 2 - 26, spring - top - 22, 0, Math.PI, 0); g.lineTo(cx + w / 2 - 26, 900); g.stroke();
    g.lineWidth = 8; g.strokeStyle = besi;
    for (let k = 0; k <= 8; k++) { const th = Math.PI + k * Math.PI / 8;
      g.beginPath(); g.moveTo(cx, spring); g.lineTo(cx + Math.cos(th) * (w / 2 - 8), spring + Math.sin(th) * (spring - top - 8)); g.stroke(); }
    g.beginPath(); g.ellipse(cx, spring, w / 4, (spring - top) / 2, 0, Math.PI, 0); g.stroke();
    g.beginPath(); g.arc(cx, spring, 30, 0, 7); g.fillStyle = besi; g.fill();
    g.beginPath(); g.arc(cx, spring, 15, 0, 7); g.fillStyle = '#c9a13d'; g.fill();
    for (const dx of [-w / 4, 0, w / 4]) { g.lineWidth = 10; g.strokeStyle = besi;
      g.beginPath(); g.moveTo(cx + dx, spring); g.lineTo(cx + dx, 900); g.stroke(); } }
  // pita horizontal + ornamen lingkaran
  for (const y of [430, 660, 888]) { g.fillStyle = besi; g.fillRect(0, y - 13, 2048, 26);
    g.fillStyle = '#c9a13d'; for (let x = 40; x < 2048; x += 82) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
  // galeri bawah: panel krem, jeruji, lengkung kecil
  g.fillStyle = '#e4d3ac'; g.fillRect(0, 900, 2048, 252);
  g.fillStyle = '#1d4038'; g.fillRect(0, 900, 2048, 20); g.fillRect(0, 1010, 2048, 14);
  for (let x = 16; x < 2048; x += 42) { g.fillStyle = '#274d42'; g.fillRect(x, 920, 9, 90);
    g.beginPath(); g.arc(x + 4, 952, 11, 0, 7); g.fill(); }
  for (let a = 0; a < 10; a++) { const cx = 102 + a * 205;
    g.lineWidth = 12; g.strokeStyle = '#8a6a3e';
    g.beginPath(); g.moveTo(cx - 78, 1152); g.lineTo(cx - 78, 1090); g.ellipse(cx, 1090, 78, 58, 0, Math.PI, 0); g.lineTo(cx + 78, 1152); g.stroke();
    g.fillStyle = 'rgba(90,66,40,0.35)'; g.beginPath(); g.moveTo(cx - 72, 1152); g.lineTo(cx - 72, 1090);
    g.ellipse(cx, 1090, 72, 52, 0, Math.PI, 0); g.lineTo(cx + 72, 1152); g.closePath(); g.fill(); }
  grain(g, 2048, 1152, 60, '#7a6238', 0.06);
});
/** Dinding pabrik: bata, jendela tinggi menyala hangat, balok kayu. */
const pabrikTex = () => makeTex('pabrik', 2048, 1152, (g) => {
  g.fillStyle = '#a87c62'; g.fillRect(0, 0, 2048, 1152);
  const cols = ['#c07a56', '#b26e4e', '#cb8660', '#a86448'];
  for (let r = 0; r < 18; r++) for (let i = -1; i < 11; i++) {
    g.fillStyle = cols[Math.floor(rnd(r * 13 + i * 7) * 4)];
    g.beginPath(); g.roundRect(i * 205 + (r % 2) * 102 + 6, r * 64 + 6, 193, 52, 7); g.fill(); }
  grain(g, 2048, 1152, 110, '#7a4c34', 0.10); grain(g, 2048, 1152, 60, '#eec39a', 0.10);
  for (let a = 0; a < 4; a++) { const cx = 280 + a * 500, w = 300, top = 90, bot = 720;
    const gl = g.createLinearGradient(0, top, 0, bot);
    gl.addColorStop(0, '#f7dc9e'); gl.addColorStop(0.5, '#eeb96e'); gl.addColorStop(1, '#c9853e');
    g.fillStyle = gl; g.beginPath(); g.moveTo(cx - w / 2, bot); g.lineTo(cx - w / 2, top + 130);
    g.ellipse(cx, top + 130, w / 2, 130, 0, Math.PI, 0); g.lineTo(cx + w / 2, bot); g.closePath(); g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(255,246,214,${0.10 + rnd(i + a) * 0.2})`;
      g.fillRect(cx - w / 2 + rnd(i * 7 + a) * w, top, 20 + rnd(i) * 40, bot - top); }
    g.fillStyle = 'rgba(120,80,50,0.35)';
    for (let i = 0; i < 6; i++) g.fillRect(cx - w / 2 + i * 55, bot - 60 - rnd(i + a * 9) * 90, 44, 160);
    g.restore();
    g.lineWidth = 22; g.strokeStyle = '#3d2a1c';
    g.beginPath(); g.moveTo(cx - w / 2, bot); g.lineTo(cx - w / 2, top + 130);
    g.ellipse(cx, top + 130, w / 2, 130, 0, Math.PI, 0); g.lineTo(cx + w / 2, bot); g.stroke();
    g.lineWidth = 10;
    for (const dx of [-w / 4, 0, w / 4]) { g.beginPath(); g.moveTo(cx + dx, top + 20); g.lineTo(cx + dx, bot); g.stroke(); }
    for (let y = top + 130; y < bot; y += 98) { g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx + w / 2, y); g.stroke(); }
    g.fillStyle = '#4a3421'; g.fillRect(cx - w / 2 - 24, bot, w + 48, 26); }
  // balok kayu horizontal + tiang
  for (const y of [40, 770]) { g.fillStyle = '#4a3421'; g.fillRect(0, y, 2048, 54);
    g.strokeStyle = 'rgba(190,150,95,0.4)'; g.lineWidth = 3;
    for (let i = 0; i < 30; i++) { g.beginPath(); const yy = y + 6 + rnd(i + y) * 42; g.moveTo(0, yy); g.bezierCurveTo(700, yy + 5, 1400, yy - 5, 2048, yy); g.stroke(); } }
  g.fillStyle = 'rgba(90,58,38,0.28)'; g.fillRect(0, 980, 2048, 172);
});

/** Jendela pabrik besar t07 v9: gradasi senja, petak kaca beda terang, kusen,
 *  siluet atap/cerobong jauh, sinar miring, debu dan noda kaca. Bukan bidang polos. */
const jendelaTex = () => makeTex('jendela-t07', 1024, 1152, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 1152);
  sky.addColorStop(0, '#f7e3ae'); sky.addColorStop(0.38, '#f2c87e');
  sky.addColorStop(0.74, '#dd9a58'); sky.addColorStop(1, '#b97844');
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 1152);
  const sun = g.createRadialGradient(300, 250, 10, 300, 250, 560);
  sun.addColorStop(0, 'rgba(255,250,220,0.98)'); sun.addColorStop(0.28, 'rgba(255,224,150,0.62)');
  sun.addColorStop(1, 'rgba(255,205,120,0)');
  g.fillStyle = sun; g.fillRect(0, 0, 1024, 1152);
  g.beginPath(); g.arc(300, 250, 86, 0, 7); g.fillStyle = '#fff6d2'; g.fill();
  // awan tipis di balik kaca
  for (let i = 0; i < 14; i++) { const x = rnd(i * 11) * 1024, y = 60 + rnd(i * 7) * 480;
    g.fillStyle = i % 2 ? 'rgba(255,240,205,0.50)' : 'rgba(190,120,80,0.28)';
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (k - 2) * 58, y + Math.sin(k * 2) * 9, 84 - Math.abs(k - 2) * 14, 17, 0, 0, 7); g.fill(); } }
  // siluet kota pabrik jauh: atap, cerobong berasap, tandon air
  g.fillStyle = 'rgba(112,72,58,0.72)';
  for (let i = 0; i < 9; i++) { const x = i * 122 - 20, h = 130 + rnd(i * 13) * 190, w = 104 + rnd(i * 7) * 50;
    g.fillRect(x, 1152 - h, w, h);
    g.beginPath(); g.moveTo(x - 8, 1152 - h); g.lineTo(x + w / 2, 1152 - h - 58); g.lineTo(x + w + 8, 1152 - h); g.closePath(); g.fill();
    if (i % 3 === 0) g.fillRect(x + w * 0.68, 1152 - h - 210, 30, 220); }
  g.fillStyle = 'rgba(255,235,200,0.55)';
  for (let i = 0; i < 26; i++) { g.beginPath();
    g.ellipse(120 + (i % 3) * 370 + rnd(i * 7) * 130, 640 - rnd(i * 11) * 190, 34 + rnd(i) * 46, 13, -0.25, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(90,56,46,0.85)';
  g.fillRect(806, 760, 14, 250); g.fillRect(884, 760, 14, 250);
  g.beginPath(); g.roundRect(776, 650, 152, 122, 18); g.fill();
  g.beginPath(); g.moveTo(766, 656); g.lineTo(852, 588); g.lineTo(938, 656); g.closePath(); g.fill();
  // tiap petak kaca beda terang/warna + kilau miring + noda
  const cols = 4, rows = 5, pw = 1024 / cols, ph = 1152 / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = rnd(r * 17 + c * 29);
    g.fillStyle = k > 0.72 ? 'rgba(255,246,212,0.34)' : k > 0.4 ? 'rgba(255,220,165,0.13)' : 'rgba(150,95,60,0.16)';
    g.fillRect(c * pw, r * ph, pw, ph);
    if (k > 0.55) { g.fillStyle = 'rgba(255,255,255,0.20)'; g.beginPath();
      g.moveTo(c * pw + 26, (r + 1) * ph); g.lineTo(c * pw + pw * 0.72, r * ph);
      g.lineTo(c * pw + pw * 0.92, r * ph); g.lineTo(c * pw + 78, (r + 1) * ph); g.closePath(); g.fill(); } }
  grain(g, 1024, 1152, 80, '#8a5c34', 0.10); grain(g, 1024, 1152, 46, '#fff0c4', 0.12);
  // debu beterbangan menangkap sinar
  for (let i = 0; i < 240; i++) { g.globalAlpha = 0.18 + rnd(i * 3) * 0.65; g.fillStyle = '#fff6da';
    g.beginPath(); g.arc(rnd(i * 7) * 1024, rnd(i * 11) * 1152, 1.4 + rnd(i) * 2.8, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // kusen kayu gelap: bingkai, mullion, ambang, lengkung atas
  g.fillStyle = '#3d2a1c';
  for (let c = 0; c <= cols; c++) g.fillRect(c * pw - 13, 0, 26, 1152);
  for (let r = 0; r <= rows; r++) g.fillRect(0, r * ph - 12, 1024, 24);
  g.fillStyle = '#5a4030';
  for (let c = 0; c <= cols; c++) g.fillRect(c * pw - 13, 0, 6, 1152);
  for (let r = 0; r <= rows; r++) g.fillRect(0, r * ph - 12, 1024, 5);
  g.lineWidth = 34; g.strokeStyle = '#33241a';
  g.beginPath(); g.ellipse(512, 250, 496, 238, 0, Math.PI, 0); g.stroke();
  g.lineWidth = 12; g.strokeStyle = '#4a3421';
  for (let i = 0; i <= 8; i++) { const th = Math.PI + i * Math.PI / 8;
    g.beginPath(); g.moveTo(512, 250); g.lineTo(512 + Math.cos(th) * 492, 250 + Math.sin(th) * 234); g.stroke(); }
  g.beginPath(); g.arc(512, 250, 30, 0, 7); g.fillStyle = '#33241a'; g.fill();
  g.fillStyle = '#2e2016'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 1104, 1024, 48);
  g.fillStyle = 'rgba(240,210,160,0.5)'; g.fillRect(0, 1104, 1024, 7);
});
const papanTex = (key: string, baris: string[], bg = '#f0e2c0', fg = '#1d4038') => makeTex(key, 640, 420, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 640, 420); grain(g, 640, 420, 30, '#c8ab7c', 0.12);
  g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(16, 16, 608, 388);
  g.lineWidth = 4; g.strokeRect(42, 42, 556, 336);
  g.fillStyle = fg; g.textAlign = 'center';
  baris.forEach((s, i) => { g.font = `900 ${baris.length > 1 && i ? 92 : 150}px "Archivo Black", sans-serif`;
    g.fillText(s, 320, baris.length > 1 ? 175 + i * 140 : 265); });
});
const benderaTex = (key: string, c1: string, c2: string) => makeTex(key, 256, 512, (g) => {
  g.fillStyle = c1; g.fillRect(0, 0, 256, 512);
  g.fillStyle = c2; g.fillRect(0, 0, 256, 70); g.fillRect(0, 442, 256, 70);
  g.beginPath(); g.arc(128, 256, 82, 0, 7); g.fillStyle = c2; g.fill();
  g.beginPath(); g.arc(128, 256, 64, 0, 7); g.fillStyle = c1; g.fill();
  g.fillStyle = '#dcb26a'; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 54;
    g.lineTo(128 + Math.cos(a) * r, 256 + Math.sin(a) * r); } g.closePath(); g.fill();
  for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(i * 22, 0, 9, 512); }
  g.fillStyle = '#dcb26a'; for (let x = 8; x < 256; x += 20) { g.beginPath(); g.moveTo(x, 512); g.lineTo(x + 8, 512); g.lineTo(x + 4, 478); g.fill(); }
});
const petiTex = (key = 'peti', cap = 'OTIS') => makeTex(key, 512, 512, (g) => {
  for (let i = 0; i < 5; i++) { g.fillStyle = ['#a87c4e', '#9c7145', '#b18455'][i % 3]; g.fillRect(0, i * 103, 512, 103); }
  for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(86,57,30,0.4)'; g.lineWidth = 2;
    g.beginPath(); const y = rnd(i * 3) * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y); g.stroke(); }
  g.fillStyle = 'rgba(36,24,18,0.85)'; for (let i = 0; i <= 5; i++) g.fillRect(0, i * 103 - 3, 512, 6);
  g.strokeStyle = '#6b4a2a'; g.lineWidth = 44; g.strokeRect(22, 22, 468, 468);
  g.strokeStyle = 'rgba(36,24,18,0.8)'; g.lineWidth = 6; g.strokeRect(2, 2, 508, 508); g.strokeRect(46, 46, 420, 420);
  g.beginPath(); g.moveTo(46, 466); g.lineTo(466, 46); g.lineWidth = 34; g.strokeStyle = 'rgba(107,74,42,0.85)'; g.stroke();
  g.fillStyle = 'rgba(40,32,28,0.88)'; g.textAlign = 'center';
  g.font = '900 86px "Archivo Black", sans-serif'; g.fillText(cap, 256, 240);
  g.font = '900 44px "Archivo Black", sans-serif'; g.fillText('NEW YORK', 256, 320);
});
const taliTex = () => { const t = makeTex('tali', 128, 256, (g) => {
  g.fillStyle = '#a87f52'; g.fillRect(0, 0, 128, 256);
  for (let i = -4; i < 12; i++) { g.strokeStyle = i % 2 ? '#7a5a34' : '#c8a06a'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(-20, i * 32); g.lineTo(148, i * 32 + 52); g.stroke();
    g.strokeStyle = 'rgba(60,42,22,0.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-20, i * 32 + 9); g.lineTo(148, i * 32 + 61); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const gedungTex = (key: string, base: string, n: number) => makeTex(key, 512, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 1024);
  const cols = ['rgba(0,0,0,0.10)', 'rgba(255,210,170,0.08)', 'rgba(0,0,0,0.16)'];
  for (let r = 0; r < 32; r++) for (let i = -1; i < 5; i++) { g.fillStyle = cols[Math.floor(rnd(r * 9 + i + n) * 3)];
    g.fillRect(i * 128 + (r % 2) * 64 + 4, r * 32 + 4, 120, 24); }
  for (let r = 0; r < 7; r++) for (let i = 0; i < 4; i++) { const x = 44 + i * 122, y = 70 + r * 132;
    const nyala = rnd(r * 17 + i * 7 + n * 31) > 0.34;
    g.fillStyle = '#2e2119'; g.beginPath(); g.roundRect(x - 8, y - 14, 88, 112, 8); g.fill();
    const gl = g.createLinearGradient(0, y, 0, y + 92);
    if (nyala) { gl.addColorStop(0, '#ffe2a0'); gl.addColorStop(1, '#e89a3e'); }
    else { gl.addColorStop(0, '#3c4a68'); gl.addColorStop(1, '#232c42'); }
    g.fillStyle = gl; g.fillRect(x, y, 72, 92);
    if (nyala && rnd(r + i * 3 + n) > 0.5) { g.fillStyle = 'rgba(70,40,30,0.85)';
      g.beginPath(); g.arc(x + 36, y + 58, 13, 0, 7); g.fill(); g.fillRect(x + 20, y + 68, 32, 24); }
    g.fillStyle = '#2e2119'; g.fillRect(x + 33, y, 6, 92); g.fillRect(x, y + 44, 72, 6);
    g.fillStyle = 'rgba(240,220,190,0.75)'; g.fillRect(x - 12, y + 96, 96, 9); }
  g.fillStyle = 'rgba(30,20,18,0.9)'; g.fillRect(0, 0, 512, 34);
  g.fillStyle = 'rgba(240,220,190,0.55)'; for (let x = 10; x < 512; x += 36) g.fillRect(x, 34, 18, 14);
});
const senjaTex = () => makeTex('senja', 1024, 1024, (g) => {
  const s = g.createLinearGradient(0, 0, 0, 1024);
  s.addColorStop(0, '#8a86c0'); s.addColorStop(0.34, '#d89a9a'); s.addColorStop(0.62, '#f2a06e');
  s.addColorStop(0.86, '#f0a04e'); s.addColorStop(1, '#f7c46a');
  g.fillStyle = s; g.fillRect(0, 0, 1024, 1024);
  const sun = g.createRadialGradient(540, 800, 10, 540, 800, 460);
  sun.addColorStop(0, 'rgba(255,240,190,0.95)'); sun.addColorStop(0.25, 'rgba(255,200,110,0.55)'); sun.addColorStop(1, 'rgba(255,180,90,0)');
  g.fillStyle = sun; g.fillRect(0, 0, 1024, 1024);
  g.beginPath(); g.arc(540, 800, 150, 0, 7); g.fillStyle = '#fff0bc'; g.fill(); g.beginPath(); g.arc(540, 800, 118, 0, 7); g.fillStyle = '#ffe6a0'; g.fill();
  for (let i = 0; i < 30; i++) { const y = 60 + rnd(i * 7) * 700, x = rnd(i * 11) * 1024;
    g.fillStyle = y < 380 ? 'rgba(110,95,140,0.34)' : 'rgba(200,120,100,0.30)';
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + (k - 2.5) * 52, y + Math.sin(k * 2) * 10, 80 - Math.abs(k - 2.5) * 12, 17, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,190,130,0.35)';
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + (k - 2.5) * 52, y + 14 + Math.sin(k * 2) * 10, 70 - Math.abs(k - 2.5) * 12, 7, 0, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) { g.globalAlpha = rnd(i) * 0.8; g.fillRect(rnd(i * 3) * 1024, rnd(i * 7) * 300, 3, 3); }
  g.globalAlpha = 1;
});
// ---------- primitif ----------
const M: React.FC<{c?: string; map?: THREE.Texture; flat?: boolean; side?: THREE.Side; rough?: number; metal?: number}> =
  ({c = '#ffffff', map, flat, side, rough = 1, metal = 0}) => <meshStandardMaterial color={c} map={map} flatShading={flat} side={side} roughness={rough} metalness={metal} />;
const Box: React.FC<{p: V3; s: V3; c?: string; map?: THREE.Texture; r?: V3; noCast?: boolean; rough?: number; metal?: number}> = ({p, s, c, map, r, noCast, rough, metal}) => (
  <mesh position={p} rotation={r} castShadow={!noCast} receiveShadow><boxGeometry args={s} /><M c={c} map={map} rough={rough} metal={metal} /></mesh>);
const Cyl: React.FC<{p: V3; rt: number; rb?: number; h: number; c?: string; map?: THREE.Texture; r?: V3; seg?: number; rough?: number; metal?: number}> =
  ({p, rt, rb, h, c, map, r, seg = 24, rough, metal}) => (
    <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rt, rb ?? rt, h, seg]} /><M c={c} map={map} rough={rough} metal={metal} /></mesh>);
const Rod: React.FC<{a: V3; b: V3; r: number; c: string; map?: THREE.Texture; rough?: number}> = ({a, b, r, c, map, rough}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 0.001;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow>
    <cylinderGeometry args={[r, r, len, 10]} /><M c={c} map={map} rough={rough} /></mesh>;
};
const Plane: React.FC<{p: V3; w: number; h: number; map?: THREE.Texture; c?: string; r?: V3; basic?: boolean}> = ({p, w, h, map, c, r, basic}) => (
  <mesh position={p} rotation={r} receiveShadow={!basic}><planeGeometry args={[w, h]} />
    {basic ? <meshBasicMaterial map={map} color={c ?? '#ffffff'} /> : <M map={map} c={c} />}</mesh>);
const Tinju: React.FC<{p: V3; r?: number; c?: string}> = ({p, r = 0.055, c = '#3a2a2c'}) => (
  <mesh position={p} castShadow><sphereGeometry args={[r, 14, 10]} /><M c={c} /></mesh>);
const BAJA = '#7d8c9c', BAJA_T = '#4c5a68', KUNING = '#c9a13d', BESI = '#1d4038', KAYU_T = '#4a3421';
/** roda berjeruji (pulley/drum/roda sabuk), bidang XY */
const Roda: React.FC<{p: V3; r: number; c?: string; putar?: number; jeruji?: number; tebal?: number}> = ({p, r, c = BAJA_T, putar = 0, jeruji = 8, tebal = 0.07}) => (
  <group position={p} rotation={[0, 0, putar]}>
    <mesh castShadow><torusGeometry args={[r, tebal, 10, 36]} /><M c={c} rough={0.45} metal={0.35} /></mesh>
    <mesh castShadow><torusGeometry args={[r * 0.86, tebal * 0.4, 8, 32]} /><M c="#8a97a4" rough={0.35} metal={0.4} /></mesh>
    {Array.from({length: jeruji}, (_, i) => { const a = i * Math.PI * 2 / jeruji;
      return <Rod key={i} a={[0, 0, 0]} b={[Math.cos(a) * r, Math.sin(a) * r, 0]} r={tebal * 0.55} c={c} />; })}
    <Cyl p={[0, 0, 0]} rt={r * 0.2} h={tebal * 2.4} c={KUNING} r={[Math.PI / 2, 0, 0]} rough={0.3} metal={0.5} />
  </group>);
/** debu/serat kausal: mulai pada t0, menyebar lalu pudar */
const Debu: React.FC<{p: V3; k: number; n?: number; c?: string; jangkau?: number; naik?: number}> = ({p, k, n = 26, c = '#d8c096', jangkau = 0.8, naik = 0.4}) => k <= 0 ? null : (
  <group>{Array.from({length: n}, (_, i) => { const a = rnd(i * 7) * Math.PI * 2, d = (0.15 + rnd(i * 11) * 0.85) * jangkau * Math.min(1, k * 1.6);
    const y = naik * k * (0.4 + rnd(i * 13)) - k * k * 0.55;
    return <mesh key={i} position={[p[0] + Math.cos(a) * d, p[1] + y + rnd(i * 3) * 0.2, p[2] + Math.sin(a) * d * 0.4]}>
      <sphereGeometry args={[0.009 + rnd(i) * 0.018, 8, 6]} />
      <meshBasicMaterial color={c} transparent opacity={cl(1.15 - k) * 0.55} /></mesh>; })}</group>);
const Berkas: React.FC<{p: V3; r: V3; w: number; h: number; o?: number}> = ({p, r, w, h, o = 0.10}) => (
  <mesh position={p} rotation={r}><planeGeometry args={[w, h]} />
    <meshBasicMaterial color="#ffedb8" transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} /></mesh>);

// ---------- SET A: aula Crystal Palace ----------
const Aula: React.FC<{t: number}> = ({t}) => (<group>
  <Plane p={[0, 4.3, -5.8]} w={20} h={11} map={aulaTex()} basic />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
    <planeGeometry args={[22, 16]} /><M map={lantaiTex()} rough={0.75} /></mesh>
  {/* karpet merah menyudut ke menara */}
  <mesh rotation={[-Math.PI / 2, 0, 0.06]} position={[0.2, 0.012, 0.6]} receiveShadow>
    <planeGeometry args={[0.88, 9]} /><M c="#8e2f2a" /></mesh>
  <mesh rotation={[-Math.PI / 2, 0, 0.06]} position={[0.2, 0.02, 0.6]} receiveShadow>
    <planeGeometry args={[0.70, 8.6]} /><M c="#a63a30" /></mesh>
  {/* kolom besi + kapital + galeri samping */}
  {[-2.35, 2.5, -4.6, 4.8].map((x) => <group key={x}>
    <Cyl p={[x, 4.2, -2.5]} rt={0.13} h={8.4} c={BESI} rough={0.4} metal={0.3} />
    <Cyl p={[x, 7.6, -2.5]} rt={0.30} rb={0.15} h={0.5} c={KUNING} rough={0.35} metal={0.4} />
    <Cyl p={[x, 0.35, -2.5]} rt={0.16} rb={0.34} h={0.7} c={BESI} />
    <Cyl p={[x, 3.35, -2.5]} rt={0.22} h={0.14} c={KUNING} rough={0.35} metal={0.4} />
  </group>)}
  {[-1, 1].map((sd) => <group key={sd}>
    <Box p={[sd * 6.1, 3.3, -3.2]} s={[3.4, 0.16, 1.5]} map={kayuTex()} />
    <Box p={[sd * 6.1, 4.15, -2.5]} s={[3.4, 0.09, 0.09]} c={BESI} />
    {Array.from({length: 15}, (_, i) => <Cyl key={i} p={[sd * 6.1 - 1.6 + i * 0.23, 3.75, -2.5]} rt={0.028} h={0.8} c={BESI} />)}
    {/* bendera pameran berayun halus */}
    <group position={[sd * 1.85, 5.0, -2.1]} rotation={[0, sd * 0.25 + Math.sin(t * 0.9 + sd) * 0.05, sd * 0.04]}>
      <Rod a={[-0.55, 0, 0]} b={[0.55, 0, 0]} r={0.03} c={KUNING} />
      <Plane p={[0, -1.05, 0]} w={0.95} h={2.0} map={benderaTex(sd < 0 ? 'bd1' : 'bd2', sd < 0 ? '#a63a30' : '#1d5a48', '#f0e2c0')} />
    </group>
    {/* stan mesin + peti */}
    <Box p={[sd * 3.0, 0.55, -1.7]} s={[1.9, 1.1, 0.9]} map={kayuTex('kayu2', '#7a5836')} />
    <Box p={[sd * 3.0, 1.16, -1.7]} s={[2.05, 0.12, 1.05]} c={KAYU_T} />
    <Roda p={[sd * 2.7, 1.75, -1.8]} r={0.46} c={BAJA_T} putar={t * 0.5 * sd} />
    <Box p={[sd * 3.45, 1.45, -1.6]} s={[0.55, 0.5, 0.55]} c="#2a5a4c" rough={0.4} metal={0.25} />
    <Cyl p={[sd * 3.45, 1.95, -1.6]} rt={0.09} h={0.55} c={KUNING} rough={0.3} metal={0.5} />
    <Box p={[sd * 2.45, 0.42, -0.7]} s={[0.84, 0.84, 0.84]} map={petiTex(sd < 0 ? 'peti1' : 'peti2', sd < 0 ? 'OTIS' : '1854')} r={[0, sd * 0.3, 0]} />
    <Box p={[sd * 2.55, 1.18, -0.85]} s={[0.62, 0.62, 0.62]} map={petiTex('peti3', 'N.Y.')} r={[0, -sd * 0.2, 0]} />
  </group>)}
  {/* papan dunia terbaca */}
  <group position={[-2.05, 2.35, -2.0]} rotation={[0, 0.32, 0]}>
    <Box p={[0, 0, -0.05]} s={[1.5, 1.0, 0.08]} c={KAYU_T} />
    <Plane p={[0, 0, 0.0]} w={1.38} h={0.9} map={papanTex('papan-otis', ['OTIS', '1854'])} />
    <Box p={[-0.6, -1.2, -0.05]} s={[0.09, 1.6, 0.09]} c={KAYU_T} /><Box p={[0.6, -1.2, -0.05]} s={[0.09, 1.6, 0.09]} c={KAYU_T} />
  </group>
  <Plane p={[-4.6, 3.9, -1.4]} w={8} h={9.0} map={aulaTex()} r={[0, Math.PI / 2.7, 0]} basic />
  <Plane p={[4.8, 3.9, -1.4]} w={8} h={9.0} map={aulaTex()} r={[0, -Math.PI / 2.7, 0]} basic />
  {[-1.2, -3.2].map((z) => <mesh key={z} position={[0, 3.4, z]} castShadow>
    <torusGeometry args={[3.1, 0.07, 8, 40, Math.PI]} /><M c={BESI} rough={0.4} metal={0.3} /></mesh>)}
  {[-1.55, 0.05, 1.65].map((x, i) => <group key={x}>
    <Rod a={[x, 6.2, -1.9]} b={[x + Math.sin(t * 0.9 + i * 2) * 0.05, 4.55, -1.9]} r={0.016} c="#1d4038" />
    <Cyl p={[x + Math.sin(t * 0.9 + i * 2) * 0.05, 4.52, -1.9]} rt={0.05} rb={0.20} h={0.16} c={KUNING} rough={0.3} metal={0.5} />
    <mesh position={[x + Math.sin(t * 0.9 + i * 2) * 0.05, 4.36, -1.9]}><sphereGeometry args={[0.14, 16, 12]} /><meshBasicMaterial color="#ffe2a0" /></mesh>
    <Cyl p={[x + Math.sin(t * 0.9 + i * 2) * 0.05, 4.18, -1.9]} rt={0.16} rb={0.04} h={0.12} c={KUNING} rough={0.3} metal={0.5} />
  </group>)}
  <Berkas p={[-1.8, 4.6, -2.6]} r={[0, 0.2, 0.55]} w={1.6} h={8} o={0.07} />
  <Berkas p={[2.4, 4.8, -3.0]} r={[0, -0.15, 0.55]} w={1.1} h={8} o={0.05} />
</group>);

// ---------- SET B: pabrik ranjang ----------
const RangkaRanjang: React.FC<{p: V3; r?: number; c?: string}> = ({p, r = 0, c = '#3c4654'}) => (
  <group position={p} rotation={[0, r, 0]}>
    {[-0.62, 0.62].map((x) => <group key={x}>
      <Cyl p={[x, 0.85, 0]} rt={0.045} h={1.7} c={c} rough={0.35} metal={0.45} />
      <mesh position={[x, 1.76, 0]} castShadow><sphereGeometry args={[0.085, 14, 10]} /><M c={KUNING} rough={0.28} metal={0.55} /></mesh>
    </group>)}
    <Rod a={[-0.62, 1.52, 0]} b={[0.62, 1.52, 0]} r={0.04} c={c} />
    <Rod a={[-0.62, 0.42, 0]} b={[0.62, 0.42, 0]} r={0.035} c={c} />
    {Array.from({length: 9}, (_, i) => <Cyl key={i} p={[-0.5 + i * 0.125, 0.97, 0]} rt={0.018} h={1.1} c="#7d8a96" rough={0.3} metal={0.5} />)}
    <mesh position={[0, 1.52, 0]} castShadow><sphereGeometry args={[0.09, 14, 10]} /><M c={KUNING} rough={0.28} metal={0.55} /></mesh>
  </group>);
const Pabrik: React.FC<{t: number}> = ({t}) => (<group>
  <Plane p={[0, 4.0, -4.8]} w={17} h={9.5} map={pabrikTex()} />
  <Plane p={[-4.8, 3.6, -0.6]} w={8} h={7.6} map={bataTex('bata-g', true)} r={[0, Math.PI / 2.6, 0]} />
  <Plane p={[4.8, 3.6, -0.6]} w={8} h={7.6} map={bataTex('bata-g2', true)} r={[0, -Math.PI / 2.6, 0]} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} receiveShadow>
    <planeGeometry args={[20, 15]} /><M map={lantaiTex()} c="#c8a888" rough={0.9} /></mesh>
  {/* balok plafon + roda sabuk berputar + lampu gantung */}
  {[-3.6, -1.2, 1.4].map((z) => <Box key={z} p={[0, 6.6, z]} s={[15, 0.34, 0.3]} map={kayuTex('kayu-t', '#5f4429')} />)}
  {[-3.0, 3.2].map((x) => <group key={x}>
    <Box p={[x, 3.3, -2.6]} s={[0.34, 6.6, 0.34]} map={kayuTex('kayu-t', '#5f4429')} />
    <Box p={[x * 0.92, 5.9, -2.6]} s={[0.16, 1.5, 0.16]} c={KAYU_T} r={[0, 0, x > 0 ? 0.7 : -0.7]} />
  </group>)}
  <Roda p={[-2.3, 4.9, -2.2]} r={0.72} c={BAJA_T} putar={t * 1.4} jeruji={10} />
  <Roda p={[2.5, 5.1, -2.6]} r={0.55} c={BAJA_T} putar={t * 1.9} jeruji={8} />
  <Rod a={[-2.3, 5.62, -2.2]} b={[2.5, 5.65, -2.6]} r={0.035} c="#3a2c20" />
  <Rod a={[-2.3, 4.18, -2.2]} b={[2.5, 4.55, -2.6]} r={0.035} c="#3a2c20" />
  {[-1.9, 2.1].map((x, i) => <group key={x}>
    <Rod a={[x, 6.6, -1.4]} b={[x + Math.sin(t * 1.1 + i) * 0.05, 5.15, -1.4]} r={0.018} c="#2a2018" />
    <Cyl p={[x + Math.sin(t * 1.1 + i) * 0.05, 5.08, -1.4]} rt={0.07} rb={0.30} h={0.24} c="#1d4038" rough={0.35} metal={0.3} />
    <mesh position={[x + Math.sin(t * 1.1 + i) * 0.05, 4.94, -1.4]}>
      <sphereGeometry args={[0.11, 14, 10]} /><meshBasicMaterial color="#ffd98e" /></mesh>
    <pointLight position={[x, 4.9, -1.2]} intensity={7} distance={7} color="#ffc978" />
  </group>)}
  {/* lorong rangka ranjang */}
  {[-2.15, -2.55, -3.0].map((x, i) => <RangkaRanjang key={x} p={[x, 0, -0.9 - i * 1.1]} r={0.5 + i * 0.12} />)}
  {[2.35, 2.8].map((x, i) => <RangkaRanjang key={x} p={[x, 0, -1.3 - i * 1.2]} r={-0.55} c="#4a3a30" />)}
  <RangkaRanjang p={[-2.05, 0, 0.75]} r={0.85} />
  {/* bubut + meja kerja + papan + peti */}
  <group position={[2.45, 0, 0.1]} rotation={[0, -0.5, 0]}>
    <Box p={[0, 0.78, 0]} s={[1.7, 0.14, 0.55]} map={kayuTex()} />
    {[-0.72, 0.72].map((x) => <Box key={x} p={[x, 0.38, 0]} s={[0.14, 0.76, 0.48]} c={KAYU_T} />)}
    <Cyl p={[-0.2, 1.02, 0]} rt={0.09} h={0.95} map={kayuTex('kayu2', '#7a5836')} r={[0, 0, Math.PI / 2]} />
    <Roda p={[0.62, 1.05, 0]} r={0.30} putar={t * 3} jeruji={6} tebal={0.045} />
    <Box p={[-0.78, 1.0, 0]} s={[0.16, 0.34, 0.3]} c={BAJA_T} rough={0.4} metal={0.35} />
  </group>
  {Array.from({length: 6}, (_, i) => <Box key={i} p={[-2.6 + (i % 2) * 0.1, 0.09 + i * 0.13, 1.7]} s={[2.2, 0.11, 0.42]}
    map={kayuTex()} r={[0, 0.35 + (i % 3) * 0.04, 0]} />)}
  <Box p={[2.9, 0.4, -2.9]} s={[0.8, 0.8, 0.8]} map={petiTex('peti4', 'YONKERS')} r={[0, 0.25, 0]} />
  <Box p={[-2.9, 0.35, -3.1]} s={[0.7, 0.7, 0.7]} map={petiTex('peti5', 'OTIS')} r={[0, -0.2, 0]} />
  {/* tangga */}
  <group position={[4.7, 0, -3.2]} rotation={[0, -0.4, 0.18]}>
    {[-0.28, 0.28].map((x) => <Box key={x} p={[x, 1.9, 0]} s={[0.08, 3.9, 0.06]} map={kayuTex()} />)}
    {Array.from({length: 10}, (_, i) => <Cyl key={i} p={[0, 0.35 + i * 0.38, 0]} rt={0.032} h={0.56} c="#8a653f" r={[0, 0, Math.PI / 2]} />)}
  </group>
  {/* dekor dinding besar: jam, papan, papan alat, rak toples */}
  <group position={[1.95, 3.55, -3.25]}>
    <Cyl p={[0, 0, 0]} rt={0.42} h={0.09} c={KAYU_T} r={[Math.PI / 2, 0, 0]} />
    <Cyl p={[0, 0, 0.05]} rt={0.36} h={0.04} c="#f4ead6" r={[Math.PI / 2, 0, 0]} />
    {Array.from({length: 12}, (_, i) => <Box key={i} p={[Math.sin(i * Math.PI / 6) * 0.30, Math.cos(i * Math.PI / 6) * 0.30, 0.09]} s={[0.035, 0.07, 0.02]} c={INK} r={[0, 0, -i * Math.PI / 6]} noCast />)}
    <Rod a={[0, 0, 0.10]} b={[0.13, 0.16, 0.10]} r={0.020} c={INK} />
    <Rod a={[0, 0, 0.10]} b={[-0.05, 0.28, 0.10]} r={0.014} c={INK} />
    <mesh position={[0, 0, 0.11]}><sphereGeometry args={[0.045, 12, 8]} /><M c={KUNING} rough={0.3} metal={0.5} /></mesh>
  </group>
  <group position={[-2.0, 3.45, -3.28]} rotation={[0, 0.06, -0.02]}>
    <Box p={[0, 0, -0.04]} s={[1.05, 0.78, 0.07]} c={KAYU_T} />
    <Plane p={[0, 0, 0.01]} w={0.96} h={0.69} map={papanTex('papan-1852', ['OTIS', '1852'], '#f0e2c0', '#6a3428')} />
  </group>
  <group position={[-2.05, 1.95, -3.22]}>
    <Box p={[0, 0, 0]} s={[1.15, 1.25, 0.08]} map={kayuTex('kayu2', '#7a5836')} />
    {Array.from({length: 8}, (_, i) => <group key={i} position={[-0.42 + (i % 4) * 0.28, 0.34 - Math.floor(i / 4) * 0.62, 0.09]}>
      <Rod a={[0, 0.20, 0]} b={[0, -0.14, 0]} r={0.022} c={i % 2 ? '#8a653f' : BAJA_T} />
      {i % 3 === 0 ? <mesh position={[0, 0.26, 0]} castShadow><torusGeometry args={[0.075, 0.026, 8, 18]} /><M c="#8a97a4" rough={0.3} metal={0.6} /></mesh>
        : <Box p={[0, 0.26, 0]} s={[0.20, 0.09, 0.09]} c={BAJA_T} rough={0.3} metal={0.5} />}
    </group>)}
  </group>
  <group position={[2.05, 2.05, -3.15]}>
    {[0, 0.62].map((y) => <Box key={y} p={[0, y, 0]} s={[1.25, 0.07, 0.34]} map={kayuTex()} />)}
    {Array.from({length: 8}, (_, i) => <group key={i} position={[-0.48 + (i % 4) * 0.32, (i < 4 ? 0.04 : 0.66), 0.02]}>
      <Cyl p={[0, 0.15, 0]} rt={0.10} rb={0.115} h={0.30} c={['#2a5a4c', '#a63a30', '#c9a13d', '#4a6a8a'][i % 4]} rough={0.35} />
      <Cyl p={[0, 0.33, 0]} rt={0.075} h={0.06} c={KAYU_T} />
    </group>)}
  </group>
  <Berkas p={[-2.2, 3.6, -3.2]} r={[0, 0.25, 0.6]} w={1.8} h={7} o={0.09} />
  <Berkas p={[1.6, 3.8, -3.6]} r={[0, -0.1, 0.6]} w={1.2} h={7} o={0.06} />
</group>);

const batuTex = () => { const t = makeTex('batu-jalan', 1024, 1024, (g) => {
  g.fillStyle = '#57434e'; g.fillRect(0, 0, 1024, 1024);
  for (let r = 0; r < 10; r++) for (let i = -1; i < 7; i++) {
    const x = i * 160 + (r % 2) * 80 + 8, y = r * 104 + 8;
    g.fillStyle = ['#a87a72','#96707a','#b58a76','#846878'][(r*3+i+20)%4];
    g.beginPath(); g.roundRect(x, y, 144, 88, 34); g.fill();
    g.fillStyle = 'rgba(255,205,160,0.28)'; g.beginPath(); g.ellipse(x+58,y+24,52,13,-0.08,0,7); g.fill();
    g.fillStyle = 'rgba(50,32,44,0.30)'; g.beginPath(); g.ellipse(x+84,y+78,58,10,0,0,7); g.fill();
  } grain(g,1024,1024,50,'#3c2c3a',0.10);
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2,3.2); return t; };
// ---------- SET C: jalan kota senja berlapis (rombak v6) ----------
const Kota: React.FC<{t: number}> = ({t}) => (<group>
  <Plane p={[0, 5.5, -11]} w={28} h={14} map={senjaTex()} basic />
  {/* awan painterly berlapis di depan gradasi */}
  {([[-3.4,6.7,-9.5,1.5,'#7a5f9e'],[2.8,7.4,-9.7,1.2,'#8a649e'],[-1.8,5.2,-9.3,1.1,'#c97a8a'],[3.6,4.7,-9.4,0.9,'#d98a7e'],[-4.2,3.9,-9.2,0.8,'#e89a7c']] as [number,number,number,number,string][]).map(([x,y,z,k,c],i)=>(
    <group key={i} position={[x+Math.sin(t*0.08+i)*0.12,y,z]}>
      {[-0.8,-0.3,0.25,0.8].map((dx,j)=><mesh key={j} position={[dx*k,(j%2)*0.12*k,0]} scale={[0.75*k,0.16*k,0.08]}><sphereGeometry args={[1,18,10]} /><meshBasicMaterial color={c} /></mesh>)}
      <mesh position={[0,-0.14*k,0.05]} scale={[1.25*k,0.07*k,0.08]}><sphereGeometry args={[1,18,10]} /><meshBasicMaterial color="#ffc08a" /></mesh>
    </group>))}
  {/* siluet kota jauh, celah matahari di tengah */}
  {([[-6.5,-8.6,5.2],[-4.6,-8.8,6.8],[-2.9,-8.7,4.4],[3.1,-8.7,5.0],[4.9,-8.8,7.2],[6.8,-8.6,5.8]] as [number,number,number][]).map(([x,z,h],i)=>(
    <group key={i}><Box p={[x,h/2,z]} s={[1.7,h,0.5]} c={i%2?'#6a4a6e':'#7a5574'} noCast />
      <Box p={[x+0.45,h+0.35,z]} s={[0.28,0.7,0.35]} c="#5a3f62" noCast />
      {Array.from({length:10},(_,j)=><mesh key={j} position={[x-0.55+(j%3)*0.55,0.8+Math.floor(j/3)*(h-1.2)/3,z+0.28]}><planeGeometry args={[0.20,0.28]} /><meshBasicMaterial color={(j+i)%3?'#ffd98e':'#4a3a5e'} /></mesh>)}
    </group>))}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]} receiveShadow><planeGeometry args={[30,24]} /><M c="#6e5560" rough={0.95} /></mesh>
  {/* jalan berbatu menyudut ke matahari */}
  <mesh rotation={[-Math.PI/2,0,0.10]} position={[0.15,0.018,1.2]} receiveShadow><planeGeometry args={[5.6,21]} /><M map={batuTex()} rough={0.9} /></mesh>
  {[-1,1].map(sd=><Box key={sd} p={[sd*2.95,0.07,0.6]} s={[0.28,0.14,18]} c="#4c3a48" r={[0,-sd*0.035,0]} />)}
  {/* v8 gedung BERLAPIS sungguhan: tiga lapis tiap sisi menyudut ke matahari,
      badan bertekstur + sisi samping gelap + kornis + kanopi + pintu/stoop + cerobong */}
  {([[-3.75,0.2,5.6,'#dc9c6c',1,0.30],[-3.55,-2.6,8.2,'#cc9478',2,0.18],[-3.9,-6.2,10.5,'#7a5c7c',5,0.08],
     [3.85,-0.1,6.2,'#d29268',3,-0.30],[3.65,-3.0,9.0,'#bd8a7e',4,-0.17],[4.0,-6.6,11.5,'#6e5478',6,-0.08]] as [number,number,number,string,number,number][])
    .map(([x,z,h,c,n,ry]) => <group key={n} position={[x,0,z]} rotation={[0,ry,0]}>
      <Box p={[0,h/2,0]} s={[2.6,h,3.2]} map={gedungTex('ged'+n,c,n)} />
      {/* sisi samping gelap menghadap jalan = volume, bukan kartu datar */}
      {n===1||n===3
        ? <Box p={[-Math.sign(x)*1.32,h/2,0]} s={[0.06,h,3.2]} map={gedungTex('gedsisi'+n, n===1?'#e8a870':'#dd9868', n+10)} />
        : <Box p={[-Math.sign(x)*1.32,h/2,0]} s={[0.06,h,3.2]} c={n%2?'#a87c7e':'#9c767e'} />}
      {Array.from({length:5},(_,k)=><mesh key={k} position={[-Math.sign(x)*1.37,1.4+k*(h-2.2)/4,-0.8+(k%2)*1.5]} rotation={[0,Math.PI/2,0]}>
        <planeGeometry args={[0.55,0.8]} /><meshBasicMaterial color={k===3?'#4a3a56':'#ffdf9a'} /></mesh>)}
      <Box p={[0,h+0.16,0]} s={[2.95,0.32,3.55]} c="#33262c" />
      <Box p={[0,h-0.28,0]} s={[2.82,0.16,3.42]} c="#e0c0a0" />
      {[2.6,4.6].filter(y=>y<h-0.6).map(y=><Box key={y} p={[0,y,0]} s={[2.72,0.10,3.32]} c="#8a6a62" />)}
      <Box p={[0.7,h+0.72,-0.6]} s={[0.45,0.95,0.45]} c="#4a3438" />
      <Box p={[-0.6,h+0.55,0.8]} s={[0.38,0.7,0.38]} c="#5a3c3c" />
      {/* pintu + stoop + kanopi toko di lantai jalan */}
      <Box p={[-0.55,0.78,1.63]} s={[0.78,1.56,0.12]} c="#2e2119" />
      <Box p={[-0.55,0.10,1.95]} s={[1.0,0.20,0.75]} c="#7a6270" />
      <Box p={[0.62,1.78,1.86]} s={[1.35,0.09,0.72]} c={n%2?'#1d5a48':'#8e2f2a'} r={[0.38,0,0]} />
      <mesh position={[0.62,0.95,1.64]}><planeGeometry args={[1.2,1.35]} /><meshBasicMaterial color="#ffca7e" /></mesh>
      <Box p={[0.62,0.95,1.67]} s={[0.07,1.35,0.05]} c="#33261c" />
    </group>)}
  {/* tandon air siluet di atap jauh */}
  <group position={[-3.4,0,-6.0]}>
    {[-0.42,0.42].map(x=><Box key={x} p={[x,10.9,0]} s={[0.10,1.4,0.10]} c="#3c2a42" r={[0,0,x>0?-0.18:0.18]} />)}
    <Cyl p={[0,12.15,0]} rt={0.72} rb={0.62} h={1.15} c="#4c3550" />
    <Cyl p={[0,12.95,0]} rt={0.06} rb={0.80} h={0.5} c="#33253a" />
  </group>
  <pointLight position={[0,2.6,-1.5]} intensity={16} distance={11} color="#ffb070" />
  {/* papan OTIS pada gedung kanan */}
  <group position={[2.30,2.70,1.15]} rotation={[0,-0.42,0]}>
    <Box p={[0,0,-0.05]} s={[1.25,0.76,0.08]} c={KAYU_T} />
    <Plane p={[0,0,0.01]} w={1.15} h={0.67} map={papanTex('papan-otis-kota', ['OTIS', '1854'], '#f0e2c0', '#1d4038')} />
  </group>
  {/* gerobak kayu + peti OTIS foreground kiri */}
  <group position={[-1.72,0,0.55]} rotation={[0,0.42,0]}>
    <Box p={[0,0.62,0]} s={[1.55,0.12,0.86]} map={kayuTex()} />
    {[-0.42,0.42].map(z=><Box key={z} p={[0,0.86,z]} s={[1.55,0.38,0.07]} map={kayuTex('kayu2','#7a5836')} />)}
    <Roda p={[-0.35,0.48,0.50]} r={0.48} c="#3a2c26" jeruji={10} tebal={0.055} />
    <Roda p={[0.55,0.34,0.50]} r={0.34} c="#3a2c26" jeruji={8} tebal={0.05} />
    <Box p={[-0.38,1.08,0]} s={[0.72,0.72,0.72]} map={petiTex('peti1','OTIS')} r={[0,0.12,0]} />
    <Box p={[0.42,1.0,-0.05]} s={[0.56,0.56,0.56]} map={petiTex('peti2','1854')} r={[0,-0.18,0]} />
    <Rod a={[0.78,0.62,0.30]} b={[1.55,0.34,0.42]} r={0.040} c="#6a4a2e" />
    <Rod a={[0.78,0.62,-0.30]} b={[1.55,0.34,-0.18]} r={0.040} c="#6a4a2e" />
  </group>
  <Box p={[1.95,0.34,1.15]} s={[0.68,0.68,0.68]} map={petiTex('peti3','N.Y.')} r={[0,-0.3,0]} />
  {/* lentera jalan berlapis */}
  {([[-2.05,1.7],[2.25,1.2],[-2.3,-2.6],[2.5,-3.2]] as [number,number][]).map(([x,z],i)=><group key={i}>
    <Cyl p={[x,1.5,z]} rt={0.055} h={3.0} c="#241e2a" />
    <Cyl p={[x,0.18,z]} rt={0.10} rb={0.22} h={0.36} c="#241e2a" />
    <Rod a={[x,3.02,z]} b={[x-Math.sign(x)*0.38,3.18,z]} r={0.035} c="#241e2a" />
    <mesh position={[x-Math.sign(x)*0.42,2.92,z]}><sphereGeometry args={[0.20,18,12]} /><meshBasicMaterial color="#ffe0a0" /></mesh>
    <mesh position={[x-Math.sign(x)*0.42,2.92,z]}><sphereGeometry args={[0.34,18,12]} /><meshBasicMaterial color="#ffbe78" transparent opacity={0.22} depthWrite={false} /></mesh>
    <Cyl p={[x-Math.sign(x)*0.42,3.18,z]} rt={0.04} rb={0.27} h={0.20} c="#241e2a" />
    <pointLight position={[x-Math.sign(x)*0.42,2.92,z]} intensity={7} distance={6} color="#ffc978" />
  </group>)}
</group>);
// ---------- ROMBAKAN NOMOR 5 (14 Des malam): lift RAMPING, makro terpisah, staging per take ----------
// Tokoh 1,49 m, lengan 0,51 m. Frame vertikal FOV 50 pada jarak 4 m = lebar 2,1 m,
// jadi menara lama 2,84 m tidak mungkin muat bersama manusia. Menara baru 1,96 m,
// platform 1,16 m, drum/kerumunan ditarik ke dalam sumbu, kamera 3-5,5 m miring 3/4.
const ATAS = 5.05, TALI_X = 1.38; // v6 tali jauh dari tiang supaya kontak kapak terbaca
const TaliKurva: React.FC<{pts: V3[]; r?: number}> = ({pts, r = 0.042}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, r, 8), [JSON.stringify(pts), r]);
  return <mesh geometry={geo} castShadow><M c="#a87f52" map={taliTex()} rough={0.95} /></mesh>;
};
const Serabut: React.FC<{p: V3; k: number; arah?: number; besar?: number}> = ({p, k, arah = 1, besar = 1}) => k <= 0 ? null : (
  <group>{Array.from({length: 18}, (_, i) => { const a = (rnd(i * 7) - 0.5) * 1.9, d = (0.08 + rnd(i * 11) * 0.17) * Math.min(1, k * 2) * besar;
    const mid: V3 = [p[0] + Math.sin(a) * d * 0.55, p[1] + arah * Math.cos(a * 0.6) * d * 0.6, p[2] + (rnd(i) - 0.5) * 0.08];
    return <group key={i}><Rod a={p} b={mid} r={0.009 * besar} c={i % 2 ? '#d8b47c' : '#8a6a3e'} />
      <Rod a={mid} b={[mid[0] + Math.sin(a + 0.7) * d * 0.55, mid[1] + arah * d * 0.28 - d * 0.18, mid[2]]} r={0.006 * besar} c="#c8a06a" /></group>; })}</group>);
/** kilau bintang kecil, bukan bola kuning */
const Kilau: React.FC<{p: V3; k: number}> = ({p, k}) => k <= 0.02 ? null : (
  <group position={p}>{[0, Math.PI / 2, Math.PI / 4].map((a, i) => (
    <mesh key={i} rotation={[0, 0, a]}><planeGeometry args={[(i === 2 ? 0.12 : 0.20) * k + 0.02, 0.018]} />
      <meshBasicMaterial color="#fff0bc" transparent opacity={0.9 * k} side={THREE.DoubleSide} depthWrite={false} /></mesh>))}
    <mesh><circleGeometry args={[0.035 * k + 0.008, 12]} /><meshBasicMaterial color="#fff8dc" transparent opacity={k} depthWrite={false} /></mesh>
  </group>);
const BalokGigi: React.FC<{sd: number; masuk?: number; x?: number; y0?: number; y1?: number; besar?: number}> =
({sd, masuk = 1, x = 0.80, y0 = 0, y1 = 5.0, besar = 1}) => masuk <= 0.01 ? null : (
  <group position={[sd * x + sd * (1 - masuk) * 0.55, (1 - masuk) * -0.25, 0]} rotation={[0, 0, sd * (1 - masuk) * 0.13]}>
    <Box p={[sd * 0.07 * besar, (y0 + y1) / 2, -0.05]} s={[0.20 * besar, y1 - y0, 0.30 * besar]} map={kayuTex('kayu-t', '#5f4429')} />
    <Box p={[-sd * 0.045 * besar, (y0 + y1) / 2, 0.02]} s={[0.06 * besar, y1 - y0, 0.34 * besar]} c={BAJA_T} rough={0.38} metal={0.4} />
    {Array.from({length: Math.floor((y1 - y0) / (0.23 * besar))}, (_, i) => { const y = y0 + 0.16 * besar + i * 0.23 * besar;
      return <group key={i}>
        <Box p={[-sd * 0.13 * besar, y, 0.02]} s={[0.19 * besar, 0.075 * besar, 0.30 * besar]} c="#7d8a96" rough={0.26} metal={0.58} r={[0, 0, sd * 0.50]} />
        <Box p={[-sd * 0.10 * besar, y + 0.085 * besar, 0.02]} s={[0.14 * besar, 0.05 * besar, 0.30 * besar]} c="#b6c2ce" rough={0.2} metal={0.65} />
        <Box p={[-sd * 0.13 * besar, y - 0.055 * besar, 0.10 * besar]} s={[0.17 * besar, 0.03 * besar, 0.06]} c="#2e3742" r={[0, 0, sd * 0.50]} noCast />
      </group>; })}
    {Array.from({length: 6}, (_, i) => <Cyl key={i} p={[sd * 0.07 * besar, y0 + 0.5 + i * (y1 - y0 - 0.8) / 5, 0.13 * besar]} rt={0.042 * besar} h={0.06}
      c={KUNING} r={[Math.PI / 2, 0, 0]} rough={0.28} metal={0.55} />)}
  </group>);
/** per daun: open 0 = tertekuk ujung menjauh gigi, 1 = terbuka menggigit */
const PerDaun: React.FC<{y: number; open: number; z?: number; skala?: number; kilau?: number}> = ({y, open, z = 0.05, skala = 1, kilau = 0}) => {
  const half = lerp(0.46, 0.74, open) * skala, arch = lerp(0.32, 0.045, open) * skala;
  const daun = (k: number, hk: number, dy: number, c: string) => {
    const N = 20, h = half * hk;
    return Array.from({length: N}, (_, i) => {
      const x0 = -h + 2 * h * i / N, x1 = -h + 2 * h * (i + 1) / N;
      const yy = (x: number) => y + dy + arch * hk * (1 - (x / half) * (x / half));
      const a = Math.atan2(yy(x1) - yy(x0), x1 - x0);
      return <group key={k + '/' + i}>
        <Box p={[(x0 + x1) / 2, (yy(x0) + yy(x1)) / 2 - 0.014 * skala, z - 0.014]} s={[(x1 - x0) * 1.3, 0.095 * skala, 0.20 * skala]} c={INK} r={[0, 0, a]} noCast />
        <Box p={[(x0 + x1) / 2, (yy(x0) + yy(x1)) / 2, z]} s={[(x1 - x0) * 1.26, 0.070 * skala, 0.22 * skala]} c={c} r={[0, 0, a]} rough={0.24} metal={0.66} />
        <Box p={[(x0 + x1) / 2, (yy(x0) + yy(x1)) / 2 + 0.040 * skala, z + 0.07 * skala]} s={[(x1 - x0) * 1.15, 0.016 * skala, 0.06 * skala]} c="#d2dee9" r={[0, 0, a]} rough={0.15} metal={0.75} noCast />
      </group>; });
  };
  return <group>
    {daun(0, 1.0, 0, '#9db0c2')}{daun(1, 0.83, -0.095 * skala, '#6d7f92')}{daun(2, 0.63, -0.185 * skala, '#b8c8d8')}
    {[-1, 1].map((sd) => <group key={sd}>
      <Box p={[sd * half, y + 0.01, z]} s={[0.20 * skala, 0.12 * skala, 0.27 * skala]} c={BAJA_T} r={[0, 0, -sd * lerp(0.55, 0.05, open)]} rough={0.28} metal={0.6} />
      <Box p={[sd * (half + 0.07 * skala), y + 0.03, z]} s={[0.10 * skala, 0.07 * skala, 0.24 * skala]} c="#c6d2de" r={[0, 0, sd * 0.35]} rough={0.18} metal={0.7} />
      <Cyl p={[sd * (half - 0.05 * skala), y + 0.02, z + 0.15 * skala]} rt={0.048 * skala} h={0.06} c={KUNING} r={[Math.PI / 2, 0, 0]} rough={0.25} metal={0.6} />
      <Kilau p={[sd * (half + 0.05), y + 0.10, z + 0.22]} k={kilau} />
    </group>)}
    <Box p={[0, y + arch - 0.07 * skala, z]} s={[0.25 * skala, 0.34 * skala, 0.29 * skala]} c={BAJA_T} rough={0.32} metal={0.55} />
    <Cyl p={[0, y + arch - 0.07 * skala, z + 0.17 * skala]} rt={0.075 * skala} h={0.07} c={KUNING} r={[Math.PI / 2, 0, 0]} rough={0.22} metal={0.65} />
    {[-0.30, 0.30].map((x) => <Box key={x} p={[x * skala, y + arch * 0.55 - 0.09 * skala, z]} s={[0.07 * skala, 0.30 * skala, 0.26 * skala]} c="#39424e" rough={0.35} metal={0.5} />)}
  </group>;
};
const Drum: React.FC<{p: V3; putar?: number; ry?: number}> = ({p, putar = 0, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.34, 0.34].map((z) => <group key={z}>
      <Box p={[-0.22, 0.38, z]} s={[0.12, 0.85, 0.12]} map={kayuTex('kayu-t', '#5f4429')} r={[0, 0, 0.28]} />
      <Box p={[0.22, 0.38, z]} s={[0.12, 0.85, 0.12]} map={kayuTex('kayu-t', '#5f4429')} r={[0, 0, -0.28]} />
      <Box p={[0, 0.06, z]} s={[0.85, 0.11, 0.16]} c={KAYU_T} /></group>)}
    <Cyl p={[0, 0.80, 0]} rt={0.30} h={0.60} map={taliTex()} r={[Math.PI / 2, 0, 0]} />
    {Array.from({length: 7}, (_, i) => <mesh key={i} position={[0, 0.80, -0.26 + i * 0.087]} castShadow>
      <torusGeometry args={[0.305, 0.022, 8, 28]} /><M c={i % 2 ? '#8a6a3e' : '#c8a06a'} rough={0.95} /></mesh>)}
    {[-0.34, 0.34].map((z) => <Cyl key={z} p={[0, 0.80, z]} rt={0.42} h={0.07} map={kayuTex()} r={[Math.PI / 2, 0, 0]} />)}
    <Roda p={[0, 0.80, 0.46]} r={0.54} putar={putar} jeruji={8} tebal={0.042} />
    <Rod a={[0, 0.80, 0.52]} b={[Math.cos(putar) * 0.30, 0.80 + Math.sin(putar) * 0.30, 0.52]} r={0.045} c="#c9a13d" />
    <Rod a={[Math.cos(putar) * 0.30, 0.80 + Math.sin(putar) * 0.30, 0.46]} b={[Math.cos(putar) * 0.30, 0.80 + Math.sin(putar) * 0.30, 0.80]} r={0.038} c="#8a653f" />
    <Cyl p={[Math.cos(putar) * 0.30, 0.80 + Math.sin(putar) * 0.30, 0.68]} rt={0.072} h={0.34} map={kayuTex('kayu2', '#7a5836')} r={[Math.PI / 2, 0, 0]} />
  </group>);
const engkolDi = (p: V3, a: number): V3 => [p[0] + Math.cos(a) * 0.30, p[1] + 0.80 + Math.sin(a) * 0.30, p[2] + 0.68];
type LiftP = {yP: number; open: number; tali: 'utuh' | 'putus' | 'serabut' | 'tanpa'; t: number;
  peti?: number; per?: boolean; balokKiri?: number; balokKanan?: number; kilau?: number; goyang?: number;
  drum?: number; drumP?: V3 | null; potongY?: number; geserX?: number};
const Lift: React.FC<LiftP> = ({yP, open, tali, t, peti = 0, per = true, balokKiri = 1, balokKanan = 1, kilau = 0, goyang = 0, drum = 0, drumP = [1.42, 0, -0.15], potongY = 1.62, geserX = 0}) => {
  const yPer = yP + 1.72, arch = lerp(0.32, 0.045, open), ayun = Math.sin(t * 2.1) * 0.09;
  const gx = Math.sin(t * 24) * goyang * 0.028, gy = Math.abs(Math.sin(t * 18)) * goyang * 0.032;
  return <group position={[geserX, 0, 0]}>
    {[-0.98, 0.98].map((x) => <group key={x}>
      <Box p={[x, 2.55, -0.44]} s={[0.20, 5.1, 0.20]} map={kayuTex('kayu-t', '#5f4429')} />
      {Array.from({length: 4}, (_, i) => <Box key={i} p={[x, 0.75 + i * 1.25, -0.18]} s={[0.10, 0.10, 0.62]} c={KAYU_T} />)}
      <Box p={[x, 2.6, -0.44]} s={[0.09, 2.4, 0.09]} c={KAYU_T} r={[0, 0, x > 0 ? 0.38 : -0.38]} />
      <Box p={[x, 0.11, -0.30]} s={[0.52, 0.22, 0.85]} c="#6a5a4c" />
    </group>)}
    <Box p={[0.22, ATAS + 0.22, -0.08]} s={[3.0, 0.26, 0.30]} map={kayuTex('kayu-t', '#5f4429')} />
    <Box p={[0, ATAS + 0.52, -0.44]} s={[2.15, 0.13, 0.13]} c={KAYU_T} />
    <Roda p={[0, ATAS - 0.10, 0.05]} r={0.30} putar={drum * 0.6} jeruji={8} tebal={0.055} />
    <Roda p={[TALI_X, ATAS - 0.10, 0.05]} r={0.24} putar={drum * 0.8} jeruji={8} tebal={0.048} />
    <BalokGigi sd={-1} masuk={balokKiri} /><BalokGigi sd={1} masuk={balokKanan} />
    <group position={[gx, gy, 0]}>
      {Array.from({length: 5}, (_, i) => <Box key={i} p={[-0.48 + i * 0.24, yP - 0.06, 0]} s={[0.225, 0.12, 0.92]} map={kayuTex()} />)}
      <Box p={[0, yP - 0.18, 0.42]} s={[1.24, 0.13, 0.09]} c={BAJA_T} rough={0.38} metal={0.4} />
      <Box p={[0, yP - 0.18, -0.42]} s={[1.24, 0.13, 0.09]} c={BAJA_T} />
      {[-0.57, 0.57].map((x) => <group key={x}>
        <Box p={[x, yP + 0.86, -0.38]} s={[0.09, 1.78, 0.09]} c={BAJA_T} rough={0.36} metal={0.45} />
        <Box p={[x, yP + 0.42, 0.40]} s={[0.075, 0.85, 0.075]} c={BAJA_T} />
        <Rod a={[x, yP + 0.85, 0.40]} b={[x, yP + 0.85, -0.38]} r={0.032} c={KUNING} />
        <Rod a={[x, yP + 0.45, 0.40]} b={[x, yP + 0.45, -0.38]} r={0.022} c={BAJA} />
        <Box p={[x * 0.68, yP + 1.58, -0.38]} s={[0.07, 0.70, 0.07]} c={BAJA_T} r={[0, 0, x > 0 ? 0.72 : -0.72]} />
      </group>)}
      <Box p={[0, yP + 1.70, -0.38]} s={[1.22, 0.11, 0.11]} c={BAJA_T} rough={0.36} metal={0.45} />
      <Rod a={[-0.57, yP + 0.85, -0.38]} b={[0.57, yP + 0.85, -0.38]} r={0.030} c={KUNING} />
      {Array.from({length: 7}, (_, i) => <Cyl key={i} p={[-0.45 + i * 0.15, yP + 0.43, -0.38]} rt={0.016} h={0.82} c="#7d8a96" rough={0.3} metal={0.5} />)}
      {peti > 0 && <group position={[0.02, yP, -0.04]} scale={peti}>
        <Box p={[0, 0.46, 0]} s={[0.92, 0.92, 0.76]} map={petiTex('peti-mesin', 'MESIN')} />
        <Roda p={[-0.52, 0.66, 0.18]} r={0.26} jeruji={8} tebal={0.045} />
        <Cyl p={[0.26, 1.04, 0]} rt={0.09} h={0.26} c={KUNING} rough={0.28} metal={0.55} />
      </group>}
      {per && <PerDaun y={yPer} open={open} kilau={kilau} />}
    </group>
    {tali !== 'tanpa' && tali !== 'putus' && <group>
      <Rod a={[0, yPer + arch + 0.04, 0.05]} b={[0, ATAS - 0.04, 0.05]} r={0.056} c="#c89858" map={taliTex()} />
      <Rod a={[0, ATAS + 0.16, 0.05]} b={[TALI_X, ATAS + 0.11, 0.05]} r={0.040} c="#a87f52" map={taliTex()} />
      <Rod a={[TALI_X, ATAS - 0.04, 0.05]} b={[TALI_X, 0.86, 0.08]} r={0.072} c="#e0b878" map={taliTex()} />
      <Cyl p={[0, yPer + arch + 0.14, 0.05]} rt={0.080} h={0.19} c="#7a5a34" map={taliTex()} />
      {tali === 'serabut' && <><Serabut p={[0, yPer + arch + 0.62, 0.10]} k={1} /><Serabut p={[0, yPer + arch + 0.62, 0.10]} k={1} arah={-1} /></>}
    </group>}
    {tali === 'putus' && <group>
      {/* tali putus MELENTUR: kurva menjuntai + serabut, bukan tongkat */}
      <TaliKurva pts={[[0, yPer + arch + 0.04, 0.05], [0.10 + ayun, yPer + arch + 0.46, 0.10],
        [0.30 + ayun * 1.6, yPer + arch + 0.52, 0.16], [0.40 + ayun * 2.0, yPer + arch + 0.22, 0.20], [0.36 + ayun * 2.2, yPer + arch - 0.02, 0.22]]} />
      <Serabut p={[0.36 + ayun * 2.2, yPer + arch - 0.02, 0.22]} k={1} arah={-1} />
      <TaliKurva pts={[[0, ATAS - 0.06, 0.05], [-0.10 - ayun, ATAS - 0.55, 0.09], [-0.24 - ayun * 1.5, ATAS - 0.92, 0.13], [-0.20 - ayun * 1.8, ATAS - 1.18, 0.15]]} />
      <Serabut p={[-0.20 - ayun * 1.8, ATAS - 1.18, 0.15]} k={1} arah={-1} />
      <TaliKurva pts={[[TALI_X, ATAS - 0.06, 0.05], [TALI_X + 0.08 + ayun, (ATAS + potongY) / 2 + 0.5, 0.09],
        [TALI_X + 0.16 + ayun * 1.6, potongY + 0.55, 0.14], [TALI_X + 0.10 + ayun * 1.9, potongY + 0.28, 0.17]]} />
      <Serabut p={[TALI_X + 0.10 + ayun * 1.9, potongY + 0.28, 0.17]} k={1} arah={-1} />
      <TaliKurva pts={[[TALI_X, 0.86, 0.08], [TALI_X - 0.14, 0.62, 0.30], [TALI_X - 0.34, 0.30, 0.52], [TALI_X - 0.18, 0.07, 0.78], [TALI_X + 0.08, 0.05, 0.95]]} r={0.038} />
      <Serabut p={[TALI_X + 0.08, 0.07, 0.95]} k={1} arah={-1} />
    </group>}
    {drumP && <Drum p={drumP} putar={drum} />}
  </group>;
};
/** SET MAKRO terpisah: per + dua balok gigi diperbesar di rangka bengkel, tokoh di sampingnya */
const MakroPer: React.FC<{open: number; tali: 'utuh' | 'putus'; t: number; kilau?: number; goyang?: number}> = ({open, tali, t, kilau = 0, goyang = 0}) => {
  const y = 1.72, arch = lerp(0.32, 0.045, open) * 1.42, ayun = Math.sin(t * 2.1) * 0.08;
  const gx = Math.sin(t * 24) * goyang * 0.03;
  return <group>
    <Pabrik t={t} />
    {[-1.28, 1.28].map((x) => <group key={x}>
      <Box p={[x, 1.65, -0.42]} s={[0.24, 3.3, 0.24]} map={kayuTex('kayu-t', '#5f4429')} />
      <Box p={[x, 0.12, -0.25]} s={[0.6, 0.24, 0.95]} c="#6a5a4c" />
      <Box p={[x * 0.88, 3.05, -0.42]} s={[0.10, 0.95, 0.10]} c={KAYU_T} r={[0, 0, x > 0 ? 0.65 : -0.65]} />
    </group>)}
    <Box p={[0, 3.08, -0.18]} s={[2.9, 0.26, 0.32]} map={kayuTex('kayu-t', '#5f4429')} />
    <Roda p={[0, 2.82, 0.02]} r={0.27} jeruji={8} tebal={0.055} />
    <BalokGigi sd={-1} x={1.06} y0={0.35} y1={2.80} besar={1.35} />
    <BalokGigi sd={1} x={1.06} y0={0.35} y1={2.80} besar={1.35} />
    <group position={[gx, 0, 0]}>
      {Array.from({length: 6}, (_, i) => <Box key={i} p={[-0.68 + i * 0.27, 0.62, -0.05]} s={[0.255, 0.13, 0.95]} map={kayuTex()} />)}
      <Box p={[0, 0.50, 0.40]} s={[1.72, 0.15, 0.10]} c={BAJA_T} rough={0.38} metal={0.4} />
      {[-0.78, 0.78].map((x) => <group key={x}>
        <Box p={[x, 1.55, -0.40]} s={[0.10, 1.05, 0.10]} c={BAJA_T} rough={0.36} metal={0.45} />
        <Box p={[x * 0.70, 1.86, -0.40]} s={[0.08, 0.75, 0.08]} c={BAJA_T} r={[0, 0, x > 0 ? 0.75 : -0.75]} />
      </group>)}
      <Box p={[0, 1.98, -0.40]} s={[1.66, 0.12, 0.12]} c={BAJA_T} />
      <Box p={[0.52, 0.92, -0.22]} s={[0.46, 0.46, 0.42]} map={petiTex('peti5', 'OTIS')} r={[0, 0.25, 0]} />
      {[0, 1, 2].map((i) => <mesh key={i} position={[-0.48, 0.72 + i * 0.07, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.19 - i * 0.025, 0.038, 8, 26]} /><M c={i % 2 ? '#8a6a3e' : '#c8a06a'} rough={0.95} /></mesh>)}
      <Rod a={[0.05, 0.70, 0.30]} b={[0.38, 0.72, 0.22]} r={0.028} c="#8a653f" />
      <Box p={[0.42, 0.74, 0.21]} s={[0.22, 0.11, 0.11]} c={BAJA_T} rough={0.3} metal={0.5} r={[0, -0.3, 0]} />
      <PerDaun y={y} open={open} z={0.06} skala={1.42} kilau={kilau} />
    </group>
    {tali === 'utuh'
      ? <group><Rod a={[0, y + arch + 0.05, 0.06]} b={[0, 2.76, 0.06]} r={0.055} c="#a87f52" map={taliTex()} />
          <Cyl p={[0, y + arch + 0.18, 0.06]} rt={0.105} h={0.24} c="#7a5a34" map={taliTex()} />
          <Rod a={[0, 3.02, 0.06]} b={[1.55, 2.96, -0.1]} r={0.050} c="#a87f52" map={taliTex()} /></group>
      : <group>
          <TaliKurva r={0.052} pts={[[0, y + arch + 0.05, 0.06], [0.14 + ayun, y + arch + 0.52, 0.12],
            [0.38 + ayun * 1.6, y + arch + 0.56, 0.18], [0.48 + ayun * 2, y + arch + 0.22, 0.22], [0.42 + ayun * 2.2, y + arch - 0.06, 0.24]]} />
          <Serabut p={[0.42 + ayun * 2.2, y + arch - 0.06, 0.24]} k={1} arah={-1} besar={1.3} />
          <TaliKurva r={0.052} pts={[[0, 2.78, 0.06], [-0.12 - ayun, 2.50, 0.10], [-0.28 - ayun * 1.5, 2.32, 0.14], [-0.24 - ayun * 1.8, 2.16, 0.16]]} />
          <Serabut p={[-0.24 - ayun * 1.8, 2.16, 0.16]} k={1} arah={-1} besar={1.3} />
        </group>}
  </group>;
};
/** KAPAK v6 asimetris terbaca: gagang kayu panjang, mata baja gelap SATU sisi
 *  (lokal -y), mata lebar melengkung terang, poll di sisi lawan. Pusat mata =
 *  p + d*len + [sin a,-cos a]*0.42; kontak t01/t13 dihitung ke tali x=0,83. */
const Kapak: React.FC<{p: V3; a: number; len?: number}> = ({p, a, len = 0.85}) => {
  const d: V3 = [Math.cos(a), Math.sin(a), 0], ujung: V3 = [p[0] + d[0] * len, p[1] + d[1] * len, p[2]];
  const mata = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.07, 0.05); s.lineTo(0.10, 0.05); s.lineTo(0.17, -0.14);
    s.lineTo(0.26, -0.36); s.quadraticCurveTo(0.04, -0.47, -0.22, -0.36);
    s.lineTo(-0.12, -0.14); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.075, bevelEnabled: true, bevelThickness: 0.010, bevelSize: 0.010, bevelSegments: 2});
    g.translate(0, 0, -0.038); return g;
  }, []);
  const tepi = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.26, -0.36); s.quadraticCurveTo(0.04, -0.47, -0.22, -0.36);
    s.lineTo(-0.12, -0.18); s.quadraticCurveTo(0.03, -0.29, 0.19, -0.20); s.closePath(); // v8 pita tepi baja TEBAL
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: false}); g.translate(0, 0, -0.045); return g;
  }, []);
  const ekor: V3 = [p[0] - d[0] * 0.22, p[1] - d[1] * 0.22, p[2]];
  return <group>
    <Rod a={[ekor[0], ekor[1], p[2] - 0.018]} b={[ujung[0] + d[0] * 0.13, ujung[1] + d[1] * 0.13, p[2] - 0.018]} r={0.064} c={INK} />
    <Rod a={ekor} b={[ujung[0] + d[0] * 0.13, ujung[1] + d[1] * 0.13, p[2]]} r={0.050} c="#d2a263" map={kayuTex('kayu2', '#7a5836')} />
    <mesh position={ekor} castShadow><sphereGeometry args={[0.075, 14, 10]} /><M c="#7a4f28" /></mesh>
    {[0.02, 0.10, 0.30].map((k) => <Rod key={k} a={[p[0] + d[0] * k, p[1] + d[1] * k, p[2] + 0.01]}
      b={[p[0] + d[0] * (k + 0.045), p[1] + d[1] * (k + 0.045), p[2] + 0.01]} r={0.056} c="#5a3a22" />)}
    <group position={ujung} rotation={[0, 0, a]} scale={1.00}>
      <mesh geometry={mata} castShadow scale={1.10} position={[0, 0, -0.016]}><M c={INK} rough={0.5} /></mesh>
      <mesh geometry={mata} castShadow><M c="#55697c" rough={0.26} metal={0.62} /></mesh>
      <mesh geometry={tepi} castShadow><meshBasicMaterial color="#e8f1f9" /></mesh>
      <Box p={[0.015, 0.13, 0]} s={[0.22, 0.17, 0.14]} c="#2c3642" rough={0.34} metal={0.55} />
      <Box p={[0.015, 0.01, 0.055]} s={[0.16, 0.15, 0.05]} c="#5a6a7a" rough={0.28} metal={0.6} />
      <Cyl p={[0.015, 0.01, 0.09]} rt={0.045} h={0.04} c={KUNING} r={[Math.PI / 2, 0, 0]} rough={0.25} metal={0.6} />
    </group>
  </group>;
};
/** kerumunan aula DI DALAM frame: klaster foreground kiri/kanan + baris tengah, bereaksi */
function kerumunan(t: number, reaksi: number, dz = 0): PersonP[] {
  const orang: [PersonP['who'], number, number, number][] = [
    ['banker', -1.55, 1.55, 5], ['mary', -1.85, 0.55, 6], ['youngman', -1.45, -0.35, 7],
    ['shopper', -2.0, -1.2, 10], ['woman', 2.05, 0.7, 8], ['preacher', 2.25, -0.5, 9],
    ['grandma', -1.7, -1.9, 11], ['rancher', 2.0, -1.6, 12], ['oldman', 1.85, 1.75, 13]];
  return orang.map(([who, x, zz, seed], i) => {
    const mundur = reaksi < 0 ? -reaksi * 0.22 : 0;
    return {who, p: [x + Math.sign(x) * mundur, 0, zz + dz + mundur * 0.8] as V3, view: 'front' as const, seed, pace: 1.4,
      gaze: [0, 3.0, 0] as V3,
      act: (reaksi > 0.5 ? (i % 2 ? 'cheer' : 'point') : reaksi < -0.3 ? (i % 3 === 0 ? 'point' : 'slump') : (i % 3 === 0 ? 'point' : 'idle')) as ActName,
      expr: (reaksi > 0.5 ? 'happy' : reaksi < -0.3 ? 'shock' : 'surprised') as Expr, lf: Math.round(t * 30) + seed * 7};
  });
}
function kerumunanPenuh(t: number, reaksi: number): PersonP[] {
  const orang: [PersonP['who'], number, number, number][] = [
    ['banker', -1.35, 2.05, 5], ['mary', -0.68, 2.25, 6], ['youngman', 0.02, 2.05, 7],
    ['woman', 0.72, 2.25, 8], ['preacher', 1.42, 2.0, 9], ['shopper', -1.75, 0.95, 10],
    ['grandma', -1.05, 1.05, 11], ['rancher', 1.15, 1.0, 12], ['oldman', 1.85, 0.85, 13],
    ['kru2', -1.9, -0.3, 14], ['mechanic', 2.05, -0.4, 15]];
  return orang.map(([who, x, zz, seed], i) => ({who, p: [x, 0, zz] as V3, view: 'front' as const, seed, pace: 1.4,
    gaze: [0, 3.0, 0] as V3,
    act: (reaksi > 0.5 ? (i % 2 ? 'cheer' : 'point') : (i % 3 === 0 ? 'point' : i % 3 === 1 ? 'idle' : 'bounce')) as ActName,
    expr: (reaksi > 0.5 ? 'happy' : 'surprised') as Expr, lf: Math.round(t * 30) + seed * 7}));
}
/** v7: kerumunan di posisi terhitung proyeksi (kepala besar bawah frame / wajah bebas caption) */
function kerumunanDi(t: number, daftar: [PersonP['who'], number, number, number][], reaksi: number): PersonP[] {
  return daftar.map(([who, x, zz, seed], i) => ({who, p: [x, 0, zz] as V3, view: 'front' as const, seed, pace: 1.4,
    gaze: [0, 3.0, 0] as V3,
    act: (reaksi > 0.5 ? (i % 2 ? 'cheer' : 'point') : reaksi < -0.3 ? (i % 3 === 0 ? 'point' : 'slump') : (i % 3 === 0 ? 'point' : i % 3 === 1 ? 'idle' : 'bounce')) as ActName,
    expr: (reaksi > 0.5 ? 'happy' : reaksi < -0.3 ? 'shock' : 'surprised') as Expr, lf: Math.round(t * 30) + seed * 7}));
}
function pekerja(t: number, reaksi: number): PersonP[] {
  const orang: [PersonP['who'], number, number, number][] = [
    ['mechanic', 1.38, -1.25, 5], ['man', -1.72, -1.55, 6], ['kru2', 1.80, -2.05, 7], ['oldman', -1.28, -2.15, 8]];
  return orang.map(([who, x, zz, seed], i) => ({who, p: [x, 0, zz] as V3, view: 'front' as const, seed, pace: 1.4,
    gaze: [0, 2.2, 0] as V3,
    act: (reaksi > 0.5 ? 'cheer' : reaksi < -0.3 ? 'slump' : (i % 2 ? 'point' : 'idle')) as ActName,
    expr: (reaksi > 0.5 ? 'happy' : reaksi < -0.3 ? 'shock' : 'worried') as Expr, lf: Math.round(t * 30) + seed * 7}));
}
type Shot = {cam: V3; look: V3; fov?: number; people: PersonP[]; node: React.ReactNode; cahaya: 'aula' | 'pabrik' | 'senja'};
type Kunci2 = [number, V3, V3, number?];
function lacak(t: number, ks: Kunci2[]): {cam: V3; look: V3; fov?: number} {
  const ez = (u: number) => { u = cl(u); return u * u * (3 - 2 * u) * (1 - 0.12 * u) + 0.12 * u * u * u; };
  if (t < ks[0][0] || t > ks[ks.length - 1][0]) {
    const awal = t < ks[0][0], a = awal ? ks[1] : ks[ks.length - 2], b = awal ? ks[0] : ks[ks.length - 1];
    const dt = (t - b[0]) / Math.max(0.08, Math.abs(b[0] - a[0])) * 0.3;
    const geser = (x: V3, y: V3): V3 => [x[0] + (x[0] - y[0]) * dt, x[1] + (x[1] - y[1]) * dt, x[2] + (x[2] - y[2]) * dt];
    return {cam: geser(b[1], a[1]), look: geser(b[2], a[2]), fov: b[3]};
  }
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const u = ez((t - ks[i - 1][0]) / Math.max(1e-6, ks[i][0] - ks[i - 1][0]));
    return {cam: l3(ks[i - 1][1], ks[i][1], u), look: l3(ks[i - 1][2], ks[i][2], u),
      fov: lerp(ks[i - 1][3] ?? 50, ks[i][3] ?? 50, u)};
  }
  const l = ks[ks.length - 1]; return {cam: l[1], look: l[2], fov: l[3]};
}
const eli = (p: V3, extra: Partial<PersonP> = {}): PersonP => ({who: 'eli', p, view: 'front', seed: 3, pace: 1.6, ...extra});
const eliP = (p: V3, extra: Partial<PersonP> = {}): PersonP => ({who: 'eliPabrik', p, view: 'front', seed: 3, pace: 1.6, ...extra});
const joss = (p: V3, extra: Partial<PersonP> = {}): PersonP => ({who: 'joss', p, view: 'front', seed: 4, pace: 1.8, ...extra});
/** ayunan kapak dua tangan: turun di samping -> naik tinggi ke belakang -> kontak tali -> lanjutan */
const sudutKapak = (f: number, fk: number) => seg(f, [[0, 1.50], [fk - 0.34, 1.62], [fk - 0.13, 1.98], [fk - 0.045, 1.85], [fk, 1.20], [fk + 0.07, 1.02], [fk + 0.20, 1.15], [1, 1.35]]); // v8c kontak 1,20: gagang tegak di KANAN wajah Joss, bilah ke kanan ke tali [0,48;1,45]
const genggamKapak = (p: V3, a: number) => ({r: p, l: [p[0] + Math.cos(a) * 0.27, p[1] + Math.sin(a) * 0.27, p[2] + 0.06] as V3});
const PetiMesin: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
  <Box p={[0, 0.46, 0]} s={[0.92, 0.92, 0.76]} map={petiTex('peti-mesin', 'MESIN')} />
  <Roda p={[-0.52, 0.66, 0.18]} r={0.26} jeruji={8} tebal={0.045} />
  <Cyl p={[0.26, 1.04, 0]} rt={0.09} h={0.26} c={KUNING} rough={0.28} metal={0.55} />
  <Box p={[0.1, 0.97, -0.15]} s={[0.45, 0.10, 0.30]} c={BAJA_T} rough={0.35} metal={0.45} />
</group>);
const Bowler: React.FC<{p: V3}> = ({p}) => (<group position={p} rotation={[0.3, 0, 0.25]}>
  <Cyl p={[0, 0, 0]} rt={0.24} h={0.035} c="#4a3421" />
  <mesh position={[0, 0.02, 0]} castShadow><sphereGeometry args={[0.165, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><M c="#5a4030" /></mesh>
  <Cyl p={[0, 0.055, 0]} rt={0.17} h={0.07} c="#2a1d1a" />
</group>);

/** v8 ECU KAPAK-TALI BERSIH (t01/t13): Joss+kapak+tali satu bidang depan besar,
 *  Eli di platform latar atas, kerumunan JAUH di belakang (tidak menutup kontak),
 *  tali tebal utuh dari katrol ke tambatan, lalu putus melentur dua arah. */
const TaliKapak: React.FC<{putus: boolean; k: number; t: number}> = ({putus, k, t}) => {
  const ayun = Math.sin(t * 3.2) * 0.05 * k;
  return <group>
    <Roda p={[0.48, 3.32, 0.60]} r={0.23} jeruji={8} tebal={0.055} />
    <Rod a={[0.48, 3.50, 0.60]} b={[-0.12, 3.62, -1.25]} r={0.038} c="#a87f52" map={taliTex()} />
    <Box p={[0.48, 3.62, 0.52]} s={[0.14, 0.34, 0.14]} c={BAJA_T} rough={0.35} metal={0.45} />
    <Box p={[0.48, 0.26, 0.65]} s={[0.24, 0.52, 0.24]} map={kayuTex('kayu-t', '#5f4429')} />
    <Box p={[0.48, 0.56, 0.65]} s={[0.52, 0.11, 0.16]} c={KAYU_T} />
    {[0.38, 0.46].map((y) => <mesh key={y} position={[0.48, y, 0.65]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <torusGeometry args={[0.16, 0.045, 8, 22]} /><M c="#c89858" map={taliTex()} rough={0.95} /></mesh>)}
    {!putus ? <group>
      <Rod a={[0.48, 0.50, 0.615]} b={[0.48, 3.30, 0.615]} r={0.058} c={INK} />
      <Rod a={[0.48, 0.50, 0.65]} b={[0.48, 3.30, 0.65]} r={0.047} c="#eec887" map={taliTex()} />
    </group> : <group>
      <TaliKurva r={0.046} pts={[[0.48, 3.30, 0.65], [0.50 + ayun, 2.85, 0.68],
        [0.58 + ayun * 1.7, lerp(1.95, 2.30, k), 0.72], [0.72 + ayun * 2.2, lerp(1.56, 2.18, k), 0.76]]} />
      <Serabut p={[0.72 + ayun * 2.2, lerp(1.56, 2.18, k), 0.78]} k={1} arah={-1} besar={1.7} />
      <TaliKurva r={0.046} pts={[[0.48, 0.50, 0.65], [0.50, 0.78, 0.70],
        [lerp(0.48, 0.72, k), lerp(1.15, 0.72, k), 0.78], [lerp(0.48, 0.96, k), lerp(1.48, 0.60, k), 0.86]]} />
      <Serabut p={[lerp(0.48, 0.96, k), lerp(1.48, 0.60, k), 0.88]} k={1} arah={-1} besar={1.7} />
    </group>}
  </group>;
};
function adeganKapak(t: number, f: number, fk: number, klimaks: boolean): Shot {
  const ka = sudutKapak(f, fk), putus = f >= fk + 0.012, k = cl((f - fk) / 0.20);
  const open = seg(f, [[fk, 0], [fk + 0.07, 1.06], [fk + 0.16, 1]]);
  const yP = 1.72 - seg(f, [[fk, 0], [fk + 0.09, 0.16], [fk + 0.20, 0.12]]);
  const pg: V3 = [-0.27, 0.94, 0.65], gg = genggamKapak(pg, ka);
  return {...lacak(f, klimaks
      ? [[0, [-0.34, 1.05, 4.25], [-0.10, 1.62, 0], 58], [0.30, [-0.28, 0.86, 3.60], [-0.20, 1.48, 0.2], 58],
         [0.74, [-0.28, 0.86, 3.60], [-0.20, 1.48, 0.2], 58], [1, [-0.28, 0.98, 3.80], [-0.12, 1.58, 0.1], 58]]
      : [[0, [-0.38, 1.12, 4.45], [-0.10, 1.68, 0], 58], [0.42, [-0.28, 0.86, 3.60], [-0.20, 1.48, 0.2], 58],
         [0.84, [-0.28, 0.86, 3.60], [-0.20, 1.48, 0.2], 58], [1, [-0.28, 0.98, 3.78], [-0.12, 1.58, 0.1], 58]]), cahaya: 'aula',
    people: [eli([-0.48, yP, -0.62], {gaze: f < fk ? [0.48, 1.45, 0.65] : 'cam', gripPts: {r: [-0.14, yP + 0.85, -0.42]},
        ...peran(f, [[0, 'point', 'proud'], [fk - 0.24, 'point', 'angry'], [fk, 'slump', 'shock'], [Math.min(0.96, fk + 0.24), 'proud', klimaks ? 'grin' : 'smirk']])}),
      joss([-0.58, 0, 0.65], {gaze: [0.48, 1.45, 0.65], gripPts: gg,
        ...peran(f, [[0, 'pull', 'worried'], [fk - 0.30, 'pull', 'angry'], [fk, 'pull', 'rage'], [Math.min(0.97, fk + 0.26), 'idle', klimaks ? 'happy' : 'shock']])}),
      ...kerumunanDi(t, [['banker', -1.38, -2.65, 5], ['mary', 0.95, -1.70, 6], ['youngman', 1.55, -2.35, 7], ['woman', -1.95, -2.55, 8]], klimaks && f > 0.80 ? 1 : putus ? -1 : 0)],
    node: <group><Aula t={t} />
      <group position={[-0.28, 0, -0.85]}><Lift yP={yP} open={open} tali="tanpa" t={t} kilau={denyut(f, fk, fk + 0.20, 0.03)} goyang={denyut(f, fk, fk + 0.34, 0.04)} drumP={null} geserX={-0.15} /></group>
      <TaliKapak putus={putus} k={k} t={t} />
      <Kapak p={pg} a={ka} len={0.77} />
      {f >= fk - 0.01 && !putus && <Serabut p={[0.48, 1.45, 0.78]} k={1} besar={1.8} />}
      {putus && <Debu p={[0.52, 1.60, 0.82]} k={(f - fk) * 4} c="#d8b47c" n={20} jangkau={0.5} />}
      <Tinju p={[pg[0], pg[1], pg[2] + 0.07]} r={0.078} /><Tinju p={gg.l} r={0.078} /></group>};
}

function sceneAt(t: number, take: number): Shot {
  const a = TAKES[take], d = TAKES[take + 1] - a, f = (t - a) / d, u = t - a;
  switch (take) {
    case 0: return adeganKapak(t, f, 0.66, false); // v8 ECU kapak-tali bersih
    case 1: { // CU Eli sangat besar, per terkunci di atas kepala
      const yP = 1.68 - Math.sin(cl(f * 2.2) * Math.PI) * 0.03;
      return {...lacak(f, [[0, [-1.3, 2.4, 3.9], [-0.05, 2.25, 0], 58], [0.45, [-0.85, 2.55, 2.95], [-0.08, 2.42, 0], 58],
          [1, [-0.7, 2.5, 2.65], [-0.08, 2.38, 0], 58]]), cahaya: 'aula',
        people: [eli([-0.10, yP, 0.14], {gaze: f < 0.5 ? [0.7, yP + 1.72, 0] : 'cam', gripPts: {l: [-0.52, yP + 0.85, 0.42]},
            ...peran(f, [[0, 'slump', 'shock'], [0.3, 'idle', 'surprised'], [0.58, 'proud', 'smirk'], [0.85, 'present', 'grin']])}),
          ...kerumunan(t, f < 0.6 ? -1 : 0.2)],
        node: <group><Aula t={t} /><Lift yP={yP} open={1} tali="putus" t={t} goyang={cl(1 - f * 2.4)} drumP={[1.65, 0, -0.85]} /></group>};
    }
    case 2: { // v6 peti tengah, Eli BEBAS foreground kiri + Joss kanan, tanpa pekerja pengaca
      const maju = seg(f, [[0.05, 0], [0.82, 1]]), cx = lerp(-0.08, 0.32, maju), cz = lerp(0.95, 0.42, maju);
      const g1: V3 = [cx - 0.50, 0.88, cz + 0.48], g2: V3 = [cx + 0.50, 0.82, cz + 0.48];
      return {...lacak(f, [[0, [-0.42, 0.66, 5.00], [-0.02, 1.36, 0.3], 58], [0.55, [-0.28, 0.62, 4.62], [0.10, 1.38, 0.2], 58],
          [1, [-0.16, 0.70, 4.42], [0.20, 1.42, 0.1], 58]]), cahaya: 'pabrik',
        people: [eliP([cx - 0.70, 0, cz + 0.55], {gaze: [cx, 0.9, 0.3], gripPts: {r: g1, l: [cx - 0.50, 0.66, cz + 0.48]},
            ...peran(f, [[0, 'walk', 'angry'], [0.82, 'pull', 'worried'], [0.93, 'idle', 'neutral']])}),
          joss([cx + 0.66, 0, cz + 0.58], {gaze: [cx, 0.8, 0.3], gripPts: {l: g2, r: [cx + 0.50, 0.62, cz + 0.48]},
            ...peran(f, [[0, 'walk', 'rage'], [0.82, 'slump', 'tired']])})],
        node: <group><Pabrik t={t} /><Lift yP={0.24} open={0} tali="utuh" t={t} per={false} balokKiri={0} balokKanan={0} drumP={null} geserX={0.15} />
          <PetiMesin p={[cx, 0.10, cz]} s={1.08} /><Tinju p={g1} r={0.068} /><Tinju p={g2} r={0.068} />
          {[-0.32, 0.32].map((z) => <Cyl key={z} p={[cx + Math.sin(maju * 9 + z) * 0.05, 0.08, cz + z]} rt={0.08} h={1.0} map={kayuTex()} r={[0, 0, Math.PI / 2]} />)}</group>};
    }
    case 3: { // Eli foreground besar, platform peti jatuh di belakangnya
      const fk = 0.60, jatuh = seg(f, [[fk, 0], [fk + 0.10, 1]]);
      const yP = lerp(seg(f, [[0, 1.0], [0.4, 1.55], [fk, 1.55]]), 0.24, jatuh * jatuh);
      return {...lacak(f, [[0, [-0.55, 0.70, 4.45], [0.0, 1.48, 0.2], 58], [0.40, [-0.42, 0.72, 4.25], [0.06, 1.62, 0], 58],
          [0.70, [-0.48, 0.64, 4.30], [0.02, 1.42, 0.2], 58], [1, [-0.52, 0.66, 4.15], [0.0, 1.40, 0.3], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.58, 0, 1.30], {gaze: [0.2, 2.6, 0], ...peran(f, [[0, 'think', 'worried'], [fk, 'slump', 'shock'], [0.82, 'eureka', 'surprised']])}),
          joss([0.68, 0, 1.10], {gaze: [0.2, 2.4, 0], ...peran(f, [[0, 'point', 'worried'], [fk, 'slump', 'shock'], [0.85, 'idle', 'worried']])}),
          ...pekerja(t, f < fk ? -0.5 : -1)],
        node: <group><Pabrik t={t} /><Lift yP={yP} open={0} tali={f < fk ? 'serabut' : 'putus'} t={t} per={false} balokKiri={0} balokKanan={0} peti={1} goyang={denyut(f, fk + 0.08, fk + 0.34, 0.04)} drumP={null} geserX={0.18} />
          {f >= fk && <Debu p={[0.18, 0.40, 0.6]} k={(f - fk) * 2.4} n={34} jangkau={1.2} naik={0.6} />}</group>};
    }
    case 4: { // v7 per diangkat berdua DI ATAS kepala lalu dipasang; wajah utuh, tangan di bawah daun
      const angkat = seg(f, [[0.08, 0], [0.42, 1]]), pasang = seg(f, [[0.48, 0], [0.86, 1]]), yP = 0.22;
      const yPer = lerp(lerp(0.72, 1.58, angkat), yP + 1.72, pasang), zPer = lerp(1.05, 0.16, pasang);
      const miring = Math.sin(angkat * Math.PI) * 0.04;
      const cx = lerp(0.58, 0.72, pasang), cz = lerp(0.85, 0.58, pasang), cy = seg(f, [[0.30, 0], [0.62, 0.50]]);
      const gE: V3 = [-0.55, yPer - 0.20, zPer + 0.28], gJ: V3 = [0.55, yPer - 0.20, zPer + 0.28];
      const lepas = f > 0.90;
      return {...lacak(f, [[0, [-0.38, 0.66, 4.22], [0.0, 1.30, 0.4], 60], [0.45, [-0.30, 0.70, 4.12], [0.0, 1.46, 0.3], 60],
          [1, [-0.34, 0.78, 4.28], [0.02, 1.60, 0], 60]]), cahaya: 'pabrik',
        people: [eliP([-cx, cy, cz], {gaze: [0, yPer + 0.2, 0.3], gripPts: lepas ? undefined : {r: gE, l: [-0.34, yPer - 0.04, zPer + 0.38]},
            ...peran(f, [[0, 'slump', 'angry'], [0.2, 'pull', 'rage'], [0.82, 'pull', 'neutral'], [0.90, 'idle', 'smirk']])}),
          joss([cx, cy, cz], {gaze: [0, yPer + 0.2, 0.3], gripPts: lepas ? undefined : {l: gJ, r: [0.34, yPer - 0.04, zPer + 0.38]},
            ...peran(f, [[0, 'slump', 'rage'], [0.25, 'pull', 'rage'], [0.90, 'idle', 'tired']])})],
        node: <group><Pabrik t={t} /><Lift yP={yP} open={0} tali={f > 0.88 ? 'utuh' : 'tanpa'} t={t} per={false} balokKiri={0} balokKanan={0} drumP={null} />
          {[-0.78, 0.78].map((x) => <Box key={x} p={[x, 0.25, 0.58]} s={[0.58, 0.50, 0.58]} map={petiTex('peti5', 'OTIS')} />)}
          <group rotation={[0, 0, miring]}><PerDaun y={yPer} open={0.10} z={zPer} skala={1.30} /></group>
          {!lepas && <><Tinju p={gE} r={0.064} /><Tinju p={gJ} r={0.064} /></>}</group>};
    }
    case 5: { // v8 SAMPING: pasak kuningan mendatar menonjol dari balok gigi besar; kepala palu memukul UJUNG-nya, batang pasak tetap terlihat ke kanan; palu tidak pernah melintasi wajah Eli
      const ka = seg(f, [[0, 1.30], [0.22, 1.48], [0.38, 0.65], [0.50, 1.48], [0.63, 0.65], [0.75, 1.46], [0.88, 0.65], [1, 1.05]]);
      const pg: V3 = [-0.34, 0.90, 0.72], d: V3 = [Math.cos(ka), Math.sin(ka), 0];
      const kepala: V3 = [pg[0] + d[0] * 0.52, pg[1] + d[1] * 0.52, 0.72]; // kontak [0,07;1,21] di ujung pasak
      const masuk = seg(f, [[0.38, 0], [0.42, 0.05], [0.63, 0.05], [0.67, 0.10], [0.88, 0.10], [0.92, 0.14]]);
      const ujung = 0.14 + masuk;
      return {...lacak(f, [[0, [-0.34, 0.86, 4.05], [-0.12, 1.48, 0.2], 58], [0.40, [-0.30, 0.82, 3.86], [-0.10, 1.44, 0.2], 58],
          [1, [-0.28, 0.84, 3.80], [-0.08, 1.44, 0.2], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.58, 0, 0.72], {gaze: [0.3, 1.21, 0.72], gripPts: {r: pg, l: [pg[0] + d[0] * 0.17, pg[1] + d[1] * 0.17, 0.79]},
            ...peran(f, [[0, 'pull', 'neutral'], [0.30, 'pull', 'angry'], [0.90, 'idle', 'smirk']])})],
        node: <group><Pabrik t={t} />
          <group position={[0, 0, -1.5]}><BalokGigi sd={-1} x={1.55} y0={0} y1={3.4} besar={1.2} /></group>
          <Box p={[0.1, 3.30, -0.7]} s={[3.4, 0.20, 0.22]} map={kayuTex('kayu-t', '#5f4429')} />
          <group position={[0, 0, 0.38]}><BalokGigi sd={1} x={0.66} y0={0} y1={3.05} besar={1.55} /></group>
          <Box p={[0.76, 0.10, 0.38]} s={[0.62, 0.20, 0.80]} c="#6a5a4c" />
          <Rod a={[ujung, 1.21, 0.70]} b={[0.72, 1.21, 0.70]} r={0.075} c={INK} />
          <Rod a={[ujung, 1.21, 0.72]} b={[0.72, 1.21, 0.72]} r={0.062} c="#e8c258" />
          <Cyl p={[ujung + 0.02, 1.21, 0.72]} rt={0.125} h={0.09} c="#f0cd62" r={[0, 0, Math.PI / 2]} rough={0.16} metal={0.72} />
          <Cyl p={[0.62, 1.21, 0.72]} rt={0.10} h={0.07} c="#8a6a1e" r={[0, 0, Math.PI / 2]} rough={0.25} metal={0.6} />
          <Rod a={[pg[0] - d[0] * 0.12, pg[1] - d[1] * 0.12, 0.70]} b={kepala} r={0.058} c={INK} />
          <Rod a={[pg[0] - d[0] * 0.12, pg[1] - d[1] * 0.12, 0.72]} b={kepala} r={0.045} c="#d2a263" map={kayuTex('kayu2', '#7a5836')} />
          <group position={kepala} rotation={[0, 0, ka]}>
            <Box p={[0, 0, -0.015]} s={[0.19, 0.36, 0.19]} c={INK} noCast />
            <Box p={[0, 0, 0]} s={[0.165, 0.325, 0.18]} c="#4c5e70" rough={0.26} metal={0.62} />
            <Box p={[0, -0.14, 0.02]} s={[0.18, 0.085, 0.20]} c="#d6e2ee" rough={0.14} metal={0.78} />
            <Box p={[0, 0.15, 0]} s={[0.14, 0.07, 0.16]} c="#2c3642" rough={0.3} metal={0.55} />
          </group>
          <Kilau p={[0.20, 1.38, 0.86]} k={Math.max(denyut(f, 0.38, 0.46, 0.02), denyut(f, 0.63, 0.71, 0.02), denyut(f, 0.88, 0.96, 0.02))} />
          <Tinju p={[pg[0], pg[1], 0.80]} r={0.078} /><Tinju p={[pg[0] + d[0] * 0.17, pg[1] + d[1] * 0.17, 0.81]} r={0.072} /></group>};
    }
    case 6: { // v9 PER+GIGI UTUH: per skala 1,38 seluruhnya di frame, celah jelas ke gigi kanan, Eli di lantai menunjuk/menyentuh ujung per, jendela bertekstur cahaya
      const lentur = Math.sin(cl(f * 1.5) * Math.PI) * 0.07;
      const ujungX = -0.35 + lerp(0.46, 0.74, lentur) * 1.30;
      const sentuh: V3 = [ujungX - 0.10, 1.58, 0.88]; // tinju menempel ujung daun per, celah ke gigi di kanannya
      return {...lacak(f, [[0, [-0.30, 0.98, 4.55], [-0.02, 1.70, 0.2], 58], [0.48, [-0.18, 0.92, 4.30], [0.0, 1.68, 0.2], 58],
          [1, [-0.12, 0.90, 4.20], [0.02, 1.66, 0.2], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.44, 0, 1.00], {gaze: [0.45, 1.82, 0.5], gripPts: {r: sentuh},
            ...peran(f, [[0, 'point', 'worried'], [0.5, 'point', 'neutral'], [0.84, 'point', 'smirk']])})],
        node: <group><Pabrik t={t} />
          <Plane p={[0.02, 2.02, -0.92]} w={3.05} h={3.42} map={jendelaTex()} basic />
          <Box p={[0.02, 0.28, -0.82]} s={[3.25, 0.14, 0.22]} c="#4a3421" />
          <Berkas p={[-0.55, 2.15, -0.30]} r={[0, 0.18, 0.62]} w={1.15} h={4.6} o={0.13} />
          <Berkas p={[0.55, 2.30, -0.45]} r={[0, -0.08, 0.62]} w={0.65} h={4.4} o={0.08} />
          <Debu p={[-0.20, 1.95, 0.05]} k={0.55} n={34} c="#ffe8b8" jangkau={1.25} naik={0.85} />
          <Box p={[-1.05, 0.21, 0.65]} s={[0.52, 0.42, 0.52]} map={petiTex('peti5', 'OTIS')} r={[0, 0.25, 0]} />
          <group position={[-0.35, 0, 0]}><PerDaun y={1.80} open={lentur} z={0.55} skala={1.30} /></group>
          <group position={[0, 0, 0.42]}><BalokGigi sd={1} x={0.80} y0={0.20} y1={3.15} besar={1.55} /></group>
          <Box p={[0.92, 0.10, 0.42]} s={[0.66, 0.20, 0.85]} c="#6a5a4c" />
          <Rod a={[-0.35, 2.28, 0.55]} b={[-0.41, 3.95, 0.30]} r={0.040} c="#c89858" map={taliTex()} />
          <Cyl p={[-0.35, 2.34, 0.55]} rt={0.085} h={0.20} c="#7a5a34" map={taliTex()} />
          <Tinju p={sentuh} r={0.072} /></group>};
    }
    case 7: { // v7 engkol digenggam Joss DALAM jangkauan lengan di semua sudut (pusat -0,25 radius 0,30, Joss 0,32), berputar bersama drum
      const fk = 0.84, drum = u * 5.2, drumP: V3 = [-0.25, 0, 0.62];
      const yP = f < fk ? seg(f, [[0, 0.30], [0.34, 1.65], [0.58, 0.90], [fk, 1.80]]) : 1.80 - seg(f, [[fk, 0], [fk + 0.08, 0.15], [1, 0.11]]);
      const open = seg(f, [[fk, 0], [fk + 0.06, 1.06], [1, 1]]);
      const eg = engkolDi(drumP, drum);
      return {...lacak(f, [[0, [-0.46, 0.72, 4.65], [-0.04, 1.50, 0.3], 58], [0.45, [-0.38, 0.70, 4.45], [-0.02, 1.54, 0.2], 58],
          [1, [-0.42, 0.82, 4.50], [-0.04, 1.66, 0.1], 58]]), cahaya: 'pabrik',
        people: [joss([0.32, 0, 1.32], {gaze: eg, gripPts: f < fk ? {l: eg, r: [eg[0] + 0.04, eg[1] - 0.04, eg[2] + 0.10]} : undefined,
            ...peran(f, [[0, 'walk', 'angry'], [0.5, 'walk', 'grin'], [fk, 'slump', 'shock']])}),
          eliP([-0.98, 0, 1.05], {gaze: [0, yP + 1.5, 0], ...peran(f, [[0, 'point', 'neutral'], [0.5, 'idle', 'smirk'], [fk, 'idle', 'surprised']])})],
        node: <group><Pabrik t={t} /><Lift yP={yP} open={open} tali={f < fk ? 'utuh' : 'putus'} t={t} peti={1} drum={drum} drumP={drumP} geserX={0.05}
          kilau={denyut(f, fk, fk + 0.16, 0.03)} goyang={denyut(f, fk, 1, 0.04)} />{f < fk && <Tinju p={[eg[0], eg[1], eg[2] + 0.10]} r={0.080} />}</group>};
    }
    case 8: { // MAKRO per menyentak, Eli besar foreground bereaksi
      const open = seg(f, [[0, 0.05], [0.18, 0.05], [0.32, 1.10], [0.44, 0.97], [0.57, 1.02], [1, 1]]);
      return {...lacak(f, [[0, [-0.48, 0.95, 4.05], [0.06, 1.72, 0], 58], [0.32, [-0.32, 0.92, 3.85], [0.10, 1.74, 0], 58],
          [1, [-0.50, 0.98, 4.05], [0.02, 1.70, 0], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.58, 0, 1.18], {gaze: [0.85, 1.85, 0],
          ...peran(f, [[0, 'idle', 'worried'], [0.32, 'slump', 'shock'], [0.62, 'idle', 'surprised'], [0.85, 'proud', 'grin']])})],
        node: <group><MakroPer open={open} tali={f < 0.18 ? 'utuh' : 'putus'} t={t}
            kilau={denyut(f, 0.30, 0.62, 0.05)} goyang={denyut(f, 0.30, 0.8, 0.05)} />
          <Debu p={[0.98, 1.80, 0.3]} k={cl((f - 0.30) * 2.2)} n={18} jangkau={0.5} />
          <Debu p={[-0.98, 1.80, 0.3]} k={cl((f - 0.30) * 2.2)} n={18} jangkau={0.5} /></group>};
    }
    case 9: { // v7 dua sisi terkunci, Eli+Joss UTUH sejak frame awal (kamera tidak lagi memotong Eli)
      return {...lacak(f, [[0, [-0.22, 0.90, 4.10], [0.08, 1.70, 0], 58], [0.48, [-0.32, 0.88, 4.20], [0.04, 1.68, 0.1], 58],
          [1, [-0.38, 0.92, 4.35], [0.0, 1.68, 0.15], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.58, 0, 1.15], {gaze: [0.9, 1.85, 0], ...peran(f, [[0, 'point', 'surprised'], [0.55, 'proud', 'grin']])}),
          joss([0.68, 0, 1.12], {gaze: [0.9, 1.95, 0], ...peran(f, [[0, 'point', 'shock'], [0.6, 'cheer', 'happy']])})],
        node: <group><MakroPer open={1} tali="putus" t={t} kilau={denyut(f, 0.05, 0.42, 0.08) * 0.8} /></group>};
    }
    case 10: { // CU Eli tangan terbuka sangat besar
      const yP = 1.15;
      return {...lacak(f, [[0, [-1.2, 2.0, 3.9], [0.0, 1.85, 0], 58], [0.5, [-0.8, 2.05, 2.95], [-0.05, 1.92, 0], 58],
          [1, [-0.65, 2.0, 2.7], [-0.08, 1.90, 0], 58]]), cahaya: 'pabrik',
        people: [eliP([-0.10, yP, 0.24], {gaze: 'cam', ...peran(f, [[0, 'present', 'smirk'], [0.4, 'cheer', 'proud'], [0.78, 'present', 'grin']])}),
          joss([1.15, 0, 1.0], {gaze: [0, 2.2, 0], ...peran(f, [[0, 'idle', 'surprised'], [0.5, 'cheer', 'happy']])})],
        node: <group><Pabrik t={t} /><Lift yP={yP} open={1} tali="putus" t={t} drumP={null} /></group>};
    }
    case 11: { // v7 1854: kerumunan berlapis digeser mundur, wajah di atas caption, Eli naik di atasnya
      const naik = seg(f, [[0.12, 0], [0.88, 1]]), yP = lerp(0.35, 1.62, naik), drum = naik * 15;
      const drumP: V3 = [1.25, 0, -0.55];
      return {...lacak(f, [[0, [-0.70, 1.90, 4.55], [0.02, 1.72, 0.2], 58], [0.5, [-0.60, 2.02, 4.30], [0.02, 1.82, 0.1], 58],
          [1, [-0.50, 2.10, 4.15], [0.02, 1.88, 0.1], 58]]), cahaya: 'aula',
        people: [eli([-0.08, yP, 0.10], {gaze: f > 0.7 ? 'cam' : [1.4, 1.0, 0], gripPts: {l: [-0.52, yP + 0.85, 0.42]},
            ...peran(f, [[0, 'idle', 'proud'], [0.5, 'present', 'smirk'], [0.88, 'point', 'proud']])}),
          joss([1.18, 0, -0.10], {gaze: [0, yP + 1, 0], gripPts: f < 0.88 ? {r: engkolDi(drumP, drum)} : undefined,
            ...peran(f, [[0, 'walk', 'angry'], [0.88, 'idle', 'worried']])}),
          ...kerumunanDi(t, [['banker', -0.85, 1.05, 5], ['mary', -0.20, 1.25, 6], ['youngman', 0.48, 1.10, 7],
            ['shopper', -0.55, 0.55, 10], ['woman', 0.85, 0.60, 8], ['grandma', -1.25, 0.35, 11],
            ['preacher', 0.15, 0.45, 9], ['rancher', 1.30, 0.25, 12], ['oldman', -1.55, -0.25, 13]], 0)],
        node: <group><Aula t={t} /><Lift yP={yP} open={0} tali="utuh" t={t} drum={drum} drumP={drumP} /></group>};
    }
    case 12: return adeganKapak(t, f, 0.50, true); // v8 klimaks ECU yang sama, kerumunan latar
    case 13: { // pesanan dekat -> senja terang tokoh besar
      if (f < 0.52) {
        const n = Math.floor(seg(f, [[0.06, 1], [0.48, 10]]));
        return {...lacak(f, [[0, [-1.1, 1.8, 4.2], [0.15, 1.55, 0.3], 58], [0.52, [-0.55, 1.35, 3.7], [0.45, 1.15, 0.5], 58]]), cahaya: 'aula',
          people: [eli([-0.35, 1.73, 0.10], {gaze: 'cam', gripPts: {l: [-0.77, 2.58, 0.42]}, ...peran(f, [[0, 'proud', 'grin']])}),
            joss([0.55, 0, 1.25], {gaze: [1.4, 1.1, 0.8], gripPts: {r: [0.92, 1.10 + Math.sin(u * 6) * 0.07, 0.95]},
              ...peran(f, [[0, 'present', 'happy'], [0.3, 'walk', 'grin']])}),
            {who: 'banker', p: [1.35, 0, 1.05], view: 'front', seed: 5, gaze: [0.6, 1.1, 0.9], gripPts: {l: [1.02, 1.14, 0.95]},
              ...peran(f, [[0, 'present', 'happy']])},
            ...kerumunan(t, 1)],
          node: <group><Aula t={t} /><Lift yP={1.73} open={1} tali="putus" t={t} drumP={null} geserX={-0.25} />
            <Box p={[0.85, 0.46, 0.55]} s={[1.35, 0.92, 0.75]} map={kayuTex('kayu2', '#7a5836')} />
            <Box p={[0.85, 0.97, 0.55]} s={[1.5, 0.09, 0.88]} c={KAYU_T} />
            {Array.from({length: n}, (_, i) => <Box key={i} p={[0.55 + (i % 3) * 0.30, 1.06 + Math.floor(i / 3) * 0.07, 0.55 + (i % 2) * 0.12]}
              s={[0.34, 0.025, 0.46]} c={i % 2 ? '#f4ead6' : '#e8d8b4'} r={[0, rnd(i) * 0.7 - 0.35, 0]} />)}
            <Box p={[0.98, 1.18 + Math.sin(u * 6) * 0.07, 0.95]} s={[0.32, 0.02, 0.44]} c="#f8f0dc" r={[0.4, 0.3, 0.1]} />
          </group>};
      }
      const g = cl((f - 0.52) / 0.48);
      const jalan = seg(g, [[0, 0], [0.7, 1]]);
      return {...lacak(g, [[0, [-0.30, 1.18, 6.35], [0.0, 1.92, 0.2], 58], [0.55, [-0.20, 1.05, 5.80], [0.02, 1.86, 0.2], 58],
          [1, [-0.14, 0.98, 5.55], [0.02, 1.82, 0.2], 58]]), cahaya: 'senja',
        people: [eli([-0.42 + jalan * 0.08, 0, 3.05 - jalan * 0.30], {gaze: [2.2, 5, -6], ...peran(f, [[0.52, 'walk', 'proud'], [0.84, 'point', 'grin']])}),
          joss([0.22 + jalan * 0.06, 0, 3.20 - jalan * 0.28], {gaze: [2.2, 5, -6], ...peran(f, [[0.52, 'walk', 'surprised'], [0.84, 'cheer', 'happy']])})],
        node: <group><Kota t={t} />
          {/* peti di samping jalan, bukan di badan Joss; peti lain tetap di gerobak Kota */}
          <Box p={[1.00, 0.26, 2.55]} s={[0.52, 0.52, 0.52]} map={petiTex('peti1', 'OTIS')} r={[0, -0.25, 0]} />
          <Box p={[1.06, 0.72, 2.47]} s={[0.40, 0.40, 0.40]} map={petiTex('peti2', '1854')} r={[0, 0.15, 0]} />
        </group>};
    }
    default: { // bukti akhir Eli besar, tali putus, per terkunci
      const yP = 1.60;
      return {...lacak(f, [[0, [-0.6, 3.05, 3.0], [0.25, 2.95, 0], 58], [0.38, [-0.9, 2.75, 3.2], [0.0, 2.60, 0], 58],
          [1, [-1.0, 2.40, 3.6], [-0.08, 2.22, 0.1], 58]]), cahaya: 'aula',
        people: [eli([-0.12, yP, 0.24], {gaze: f < 0.6 ? [0.7, yP + 1.72, 0] : 'cam',
            gripPts: {l: [-0.50, yP + 0.72, 0.52]},
            ...peran(f, [[0, 'point', 'neutral'], [0.45, 'point', 'proud'], [0.75, 'present', 'grin']])}),
          ...kerumunan(t, 1)],
        node: <group><Aula t={t} /><Lift yP={yP} open={1} tali="putus" t={t} kilau={denyut(f, 0.3, 0.65, 0.08) * 0.85} drumP={null} />
          <Bowler p={[-0.50, yP + 0.80, 0.56]} /></group>};
    }
  }
}
const CamRig: React.FC<{s: Shot}> = ({s}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(...s.cam); c.fov = s.fov ?? 44; c.lookAt(...s.look); c.updateProjectionMatrix();
  return null;
};
const CAHAYA = {
  aula: {sun: [7, 11, 6] as V3, i: 3.3, hemi: ['#bcd4f2', '#e0c096', 1.25] as any, isi: 1.1, bg: '#7fa0c8', warna: '#fff0d2'},
  pabrik: {sun: [-6, 9, 5] as V3, i: 3.0, hemi: ['#f0dcbc', '#a87c58', 1.2] as any, isi: 1.0, bg: '#4a3628', warna: '#ffd9a0'},
  senja: {sun: [6, 6, 4] as V3, i: 2.8, hemi: ['#c8a8d8', '#c89068', 1.2] as any, isi: 1.0, bg: '#6e4a7c', warna: '#ffb878'},
};
const Scene: React.FC<{t: number; f: number; take: number}> = ({t, f, take}) => {
  const s = sceneAt(t, take), c = CAHAYA[s.cahaya];
  const cam = new THREE.Vector3(...s.cam);
  return <>
    <color attach="background" args={[c.bg]} />
    <CamRig s={s} />
    <hemisphereLight args={c.hemi} />
    <directionalLight position={c.sun} intensity={c.i} color={c.warna} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12}
      shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={45} shadow-bias={-0.0003} shadow-normalBias={0.02} />
    <directionalLight position={[-7, 3, 10]} intensity={c.isi} color="#dfe9f5" />
    {s.node}
    {s.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} />)}
  </>;
};
// dissolve 4-5 frame; take lama dan baru sama-sama dievaluasi pada t berjalan
const DIS = [0, 4, 5, 4, 4, 4, 5, 4, 4, 4, 5, 5, 4, 4, 5];
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / 30;
  let take = TAKES.findIndex((a, i) => i < 15 && t >= a && t < TAKES[i + 1]);
  if (take < 0) take = 14;
  const batas = TAKES[take], lama = DIS[take] / 30, dis = take > 0 && t < batas + lama;
  const cap = CAPS.find(([, a, bb]) => t >= a && t < bb) ?? CAPS.find(([, a, bb]) => t >= a && t <= bb + 0.10);
  const k = width / 1080;
  const canvas = (tk: number) => (
    <ThreeCanvas width={width} height={height} shadows="soft"
      gl={{antialias: true, toneMapping: THREE.NoToneMapping}} camera={{fov: 44, near: 0.05, far: 400}}>
      <Scene t={t} f={f} take={tk} />
    </ThreeCanvas>);
  return <AbsoluteFill style={{backgroundColor: '#2c5ca8'}}>
    <Audio src={staticFile('audio.wav')} />
    {dis && <div style={{position: 'absolute', inset: 0}}>{canvas(take - 1)}</div>}
    <div style={{position: 'absolute', inset: 0, opacity: dis ? cl((t - batas) / lama) : 1}}>{canvas(take)}</div>
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 82% 70% at 50% 42%, rgba(255,240,210,0.05) 0%, rgba(0,0,0,0) 60%, rgba(20,20,54,0.18) 100%)'}} />
    {cap && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.845, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: Math.min(70, 1020 / (cap[0].length * 0.66)) * k, whiteSpace: 'nowrap', lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`, padding: `0 ${46 * k}px`}}>
      {cap[0].toLowerCase()}</div>}
  </AbsoluteFill>;
};
