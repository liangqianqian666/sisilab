#!/usr/bin/env node
// tools/check.mjs — lightweight guardrail for the static site (no deps, Node >= 20)
// Usage: node tools/check.mjs

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HTML_FILE = path.join(REPO, 'index.html');
const html = fs.readFileSync(HTML_FILE, 'utf8');
// Comments hold reserved/placeholder snippets (e.g. future video markup) — ignore them.
const live = html.replace(/<!--[\s\S]*?-->/g, '');
const errors = [];
const notes = [];

const fail = (category, msg) => errors.push(`[${category}] ${msg}`);

// 1. Local asset references exist
const refs = new Set();
for (const m of live.matchAll(/\b(?:src|href|poster)="([^"]+)"/g)) {
  const raw = m[1].trim();
  if (!raw || /^(?:https?:|mailto:|tel:|data:|#|\/\/)/i.test(raw)) continue;
  refs.add(raw.split(/[?#]/)[0]);
}
for (const ref of refs) {
  if (ref.endsWith('/')) continue; // directory links / nav anchors
  const abs = path.join(REPO, ref);
  if (!fs.existsSync(abs)) fail('assets', `referenced file missing: ${ref}`);
}
notes.push(`local asset refs: ${refs.size}`);

// 2. data-project cards <-> tpl-<slug> templates
const projects = new Set([...live.matchAll(/data-project="([^"]+)"/g)].map(m => m[1]));
const templates = new Set([...live.matchAll(/<template id="tpl-([^"]+)">/g)].map(m => m[1]));
for (const slug of projects) {
  if (!templates.has(slug)) fail('projects', `data-project="${slug}" has no <template id="tpl-${slug}">`);
}
for (const slug of templates) {
  if (!projects.has(slug)) fail('projects', `<template id="tpl-${slug}"> is not referenced by any data-project`);
}
notes.push(`projects: ${[...projects].join(', ') || '(none)'}`);

// 3. <img> required attributes (alt, width, height)
let imgCount = 0;
for (const m of live.matchAll(/<img\b[^>]*>/g)) {
  imgCount++;
  const tag = m[0];
  const src = (tag.match(/\bsrc="([^"]*)"/) || [])[1] || '(no src)';
  if (!/\balt="[^"]+"/.test(tag)) fail('img', `<img> missing non-empty alt: ${src}`);
  if (!/\bwidth="\d+"/.test(tag)) fail('img', `<img> missing width: ${src}`);
  if (!/\bheight="\d+"/.test(tag)) fail('img', `<img> missing height: ${src}`);
}
notes.push(`img tags: ${imgCount}`);

// 4. Screenshot PNG dimensions (desktop 1280px / mobile 780px wide)
const shotsDir = path.join(REPO, 'shots');
if (fs.existsSync(shotsDir)) {
  const pngs = fs.readdirSync(shotsDir).filter(f => f.toLowerCase().endsWith('.png'));
  for (const f of pngs) {
    const buf = fs.readFileSync(path.join(shotsDir, f));
    if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') {
      fail('shots', `not a valid PNG: shots/${f}`);
      continue;
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width !== 1280 && width !== 780) {
      fail('shots', `shots/${f} is ${width}x${height}; expected width 1280 (desktop) or 780 (mobile @2x)`);
    }
  }
  notes.push(`shot PNGs: ${pngs.length}`);
}

// 5. Inline <script> blocks compile
let scriptCount = 0;
for (const m of live.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
  scriptCount++;
  try {
    new vm.Script(m[1]);
  } catch (e) {
    fail('script', `inline script syntax error: ${e.message}`);
  }
}
notes.push(`inline scripts: ${scriptCount}`);

// Report
console.log('sisilab check');
for (const n of notes) console.log('  · ' + n);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors) console.error('  ✗ ' + e);
  process.exit(1);
}
console.log('  ✓ all checks passed');
