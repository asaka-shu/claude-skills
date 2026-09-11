#!/usr/bin/env node
/**
 * drawio スキルの上流同期スクリプト
 *
 *   node scripts/sync-upstream.js
 *
 * 取得・生成するもの:
 *   jgraph/drawio-mcp  shared/xml-reference.md      -> references/xml.md
 *   jgraph/drawio-mcp  shared/mermaid-reference.md  -> references/mermaid.md
 *   jgraph/drawio      Sidebar-AWS4.js              -> references/aws-icons.tsv
 *                                                      references/aws-groups.tsv
 *   jgraph/drawio      Sidebar-Azure2.js            -> references/azure-icons.tsv
 *   上記すべての commit SHA と取得日                -> UPSTREAM.md
 *
 * 生成物は git diff で差分を確認すること。上流の JS 構造が変わって抽出件数が
 * 極端に減った場合はスクリプト側を直す（件数チェックで異常終了する）。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const REF = path.join(ROOT, 'references');

const MCP_REPO = 'jgraph/drawio-mcp';
const DRAWIO_REPO = 'jgraph/drawio';
const SIDEBAR = 'src/main/webapp/js/diagramly/sidebar';

const SOURCES = [
  { repo: MCP_REPO, ref: 'main', path: 'shared/xml-reference.md' },
  { repo: MCP_REPO, ref: 'main', path: 'shared/mermaid-reference.md' },
  { repo: MCP_REPO, ref: 'main', path: 'plugins/claude-code/skills/drawio/SKILL.md' },
  { repo: DRAWIO_REPO, ref: 'dev', path: `${SIDEBAR}/Sidebar-AWS4.js` },
  { repo: DRAWIO_REPO, ref: 'dev', path: `${SIDEBAR}/Sidebar-Azure2.js` },
];

async function fetchText(repo, ref, p) {
  const url = `https://raw.githubusercontent.com/${repo}/${ref}/${p}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.text();
}

async function fetchSha(repo, ref, p) {
  const url = `https://api.github.com/repos/${repo}/commits?path=${encodeURIComponent(p)}&sha=${ref}&per_page=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'drawio-skill-sync' } });
  if (!res.ok) return 'unknown';
  const json = await res.json();
  return Array.isArray(json) && json[0] ? json[0].sha.slice(0, 12) : 'unknown';
}

const tsv = (rows) => rows.map((r) => r.join('\t')).join('\n') + '\n';

/** createVertexTemplateEntry の第4引数(value)・第5引数(title) を読む */
function titleAfter(src, from) {
  // ... , w, h, 'value', 'title', ...
  const m = /,\s*[^,]+,\s*[^,]+,\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'/.exec(
    src.slice(from, from + 400)
  );
  if (!m) return null;
  return (m[2] || m[1] || '').replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim();
}

/** 'aws4Analytics' / 'AWS / Analytics' の第2引数をカテゴリ名にする */
function paletteLabels(src, prefix) {
  const out = new Map();
  const re = new RegExp(
    `addPaletteFunctions\\(\\s*'(${prefix}[A-Za-z0-9 _]*)'\\s*,\\s*'([^']*)'`,
    'g'
  );
  let m;
  while ((m = re.exec(src))) out.set(m.index, m[2]);
  return out;
}

function categoryAt(labels, idx) {
  let best = '';
  for (const [pos, label] of labels) if (pos <= idx) best = label;
  return best.replace(/^AWS \/ |^Azure \/ /, '') || 'Other';
}

// ---------------------------------------------------------------- AWS4

function parseAws4(src) {
  const labels = paletteLabels(src, 'aws4');

  // var n2 = '...fillColor=#XXXXXX...' のような style 変数 -> fill/stroke
  const varStyle = new Map();
  const varRe = /var\s+(\w+)\s*=\s*((?:'(?:[^'\\]|\\.)*'|\s*\+\s*|pts|mxConstants\.STYLE_SHAPE|"[^"]*")+);/g;
  let vm;
  while ((vm = varRe.exec(src))) {
    const fill = /fillColor=(#[0-9A-Fa-f]{6}|none)/.exec(vm[2]);
    const stroke = /strokeColor=(#[0-9A-Fa-f]{6}|none)/.exec(vm[2]);
    // 同名変数がパレットごとに再定義されるので、出現位置ごとに記録する
    if (!varStyle.has(vm[1])) varStyle.set(vm[1], []);
    varStyle.get(vm[1]).push({
      pos: vm.index,
      fill: fill ? fill[1].toUpperCase() : '',
      stroke: stroke ? stroke[1].toLowerCase().replace(/^#/, '#') : '',
    });
  }
  const styleFor = (name, idx) => {
    const list = varStyle.get(name) || [];
    let best = { fill: '', stroke: '' };
    for (const e of list) if (e.pos <= idx) best = e;
    return best;
  };

  const icons = [];
  const seen = new Set();

  // kind=resource: shape=mxgraph.aws4.resourceIcon + resIcon=mxgraph.aws4.<name>
  const iconRe =
    /createVertexTemplateEntry\(\s*(\w+)\s*\+\s*'resourceIcon;resIcon='\s*\+\s*gn\s*\+\s*'\.([a-z0-9_]+);'/g;
  let m;
  while ((m = iconRe.exec(src))) {
    const name = m[2];
    if (seen.has('resource\t' + name)) continue;
    seen.add('resource\t' + name);
    const st = styleFor(m[1], m.index);
    icons.push([
      'resource',
      name,
      titleAfter(src, m.index + m[0].length) || name,
      categoryAt(labels, m.index),
      st.fill,
      st.stroke,
    ]);
  }

  // kind=shape: shape=mxgraph.aws4.<name> の素のステンシル
  // （User / Users / Client / Internet / Internet Gateway / NAT Gateway など、
  //   resourceIcon 形式では出てこないがアーキ図に必須のもの）
  const plainRe = /createVertexTemplateEntry\(\s*(\w+)\s*\+\s*'([a-z0-9_]+);'/g;
  while ((m = plainRe.exec(src))) {
    const name = m[2];
    if (name === 'resourceIcon' || name === 'group' || name === 'groupCenter') continue;
    if (seen.has('shape\t' + name)) continue;
    seen.add('shape\t' + name);
    const st = styleFor(m[1], m.index);
    if (!st.fill && !st.stroke) continue;
    icons.push([
      'shape',
      name,
      titleAfter(src, m.index + m[0].length) || name,
      categoryAt(labels, m.index),
      st.fill,
      st.stroke,
    ]);
  }

  // グループ/コンテナ（style がばらばらなので完全な style を持つ）
  const groups = [];
  const gStart = src.indexOf("addPaletteFunctions('aws4Groups'");
  const gEnd = src.indexOf('Sidebar.prototype.', gStart);
  const gBlock = src.slice(gStart, gEnd === -1 ? src.length : gEnd);
  const n4 =
    'points=[[0,0],[0.25,0],[0.5,0],[0.75,0],[1,0],[1,0.25],[1,0.5],[1,0.75],[1,1],[0.75,1],[0.5,1],[0.25,1],[0,1],[0,0.75],[0,0.5],[0,0.25]];' +
    'outlineConnect=0;gradientColor=none;html=1;whiteSpace=wrap;fontSize=12;fontStyle=0;container=1;pointerEvents=0;collapsible=0;recursiveResize=0;shape=mxgraph.aws4.';
  const gRe = /createVertexTemplateEntry\(\s*(?:(\w+)\s*\+\s*)?'((?:[^'\\]|\\.)*)'(?:\s*\+\s*gn\s*\+\s*'((?:[^'\\]|\\.)*)')?/g;
  let gm;
  while ((gm = gRe.exec(gBlock))) {
    const style = (gm[1] === 'n4' ? n4 : '') + (gm[2] || '') + (gm[3] ? 'mxgraph.aws4' + gm[3] : '');
    if (!/strokeColor=/.test(style)) continue;
    const title = titleAfter(gBlock, gm.index + gm[0].length);
    if (!title) continue;
    groups.push([title, style]);
  }

  return { icons, groups };
}

// ---------------------------------------------------------------- Azure2

function parseAzure2(src) {
  // ディスパッチャから「パレット関数名 -> 画像フォルダ」を作る
  const folder = new Map();
  const dispRe = /this\.(addAzure2\w+Palette)\(gn,\s*r,\s*sb,\s*s\s*\+\s*'([^']*)'\)/g;
  let dm;
  while ((dm = dispRe.exec(src))) folder.set(dm[1], dm[2]);

  // Azure2 は addPalette(...) をパレット関数の「末尾」で呼ぶので、
  // AWS のような「直前の登録を探す」方式では 1 パレットずれる。
  // 関数ブロックを切り出し、その中の addPalette から表示名を取る。
  const fnPos = [];
  const fnRe = /Sidebar\.prototype\.(addAzure2\w+Palette)\s*=\s*function/g;
  let fm;
  while ((fm = fnRe.exec(src))) fnPos.push({ pos: fm.index, name: fm[1] });

  const rows = [];
  const seen = new Set();
  const entryRe =
    /createVertexTemplateEntry\(\s*(?:s\s*\+\s*'([^']*\.svg);'|'image;[^']*image=img\/lib\/azure2\/([^']*\.svg);')\s*,\s*([^,]+),\s*([^,]+),\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'/g;
  const sz = (expr) => {
    const v = /r\s*\*\s*([0-9.]+)/.exec(expr);
    return v ? Math.round(parseFloat(v[1]) * 400) : 64;
  };

  for (let i = 0; i < fnPos.length; i++) {
    const start = fnPos[i].pos;
    const end = i + 1 < fnPos.length ? fnPos[i + 1].pos : src.length;
    const block = src.slice(start, end);
    const dir = folder.get(fnPos[i].name) || '';
    const lm = /add(?:Palette|PaletteFunctions)\(\s*'azure2[^']*'\s*,\s*'([^']*)'/.exec(block);
    const category = (lm ? lm[1] : '').replace(/^Azure \/ /, '') || 'Other';

    entryRe.lastIndex = 0;
    let m;
    while ((m = entryRe.exec(block))) {
      const rel = m[1] ? dir + m[1] : m[2];
      if (!rel || seen.has(rel)) continue;
      seen.add(rel);
      const title = (m[6] || m[5] || path.basename(rel, '.svg'))
        .replace(/\\n/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      rows.push(['img/lib/azure2/' + rel, title, category, sz(m[3]), sz(m[4])]);
    }
  }
  return rows;
}

// ---------------------------------------------------------------- main

(async () => {
  const fetched = {};
  for (const s of SOURCES) fetched[s.path] = await fetchText(s.repo, s.ref, s.path);

  fs.writeFileSync(path.join(REF, 'xml.md'), fetched['shared/xml-reference.md']);
  fs.writeFileSync(path.join(REF, 'mermaid.md'), fetched['shared/mermaid-reference.md']);

  const aws = parseAws4(fetched[`${SIDEBAR}/Sidebar-AWS4.js`]);
  const azure = parseAzure2(fetched[`${SIDEBAR}/Sidebar-Azure2.js`]);

  if (aws.icons.length < 250) throw new Error(`AWS icons too few: ${aws.icons.length}`);
  if (aws.groups.length < 10) throw new Error(`AWS groups too few: ${aws.groups.length}`);
  if (azure.length < 500) throw new Error(`Azure icons too few: ${azure.length}`);

  fs.writeFileSync(
    path.join(REF, 'aws-icons.tsv'),
    tsv([['kind', 'name', 'label', 'category', 'fillColor', 'strokeColor'], ...aws.icons])
  );
  fs.writeFileSync(
    path.join(REF, 'aws-groups.tsv'),
    tsv([['label', 'style'], ...aws.groups])
  );
  fs.writeFileSync(
    path.join(REF, 'azure-icons.tsv'),
    tsv([['image', 'label', 'category', 'w', 'h'], ...azure])
  );

  const shas = [];
  for (const s of SOURCES) shas.push({ ...s, sha: await fetchSha(s.repo, s.ref, s.path) });

  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(
    path.join(ROOT, 'UPSTREAM.md'),
    [
      '# 上流同期の記録',
      '',
      `最終同期日: **${today}**（\`node scripts/sync-upstream.js\` で更新）`,
      '',
      '| 生成物 | 取得元 | 最終 commit |',
      '|--------|--------|-------------|',
      `| references/xml.md | ${MCP_REPO} shared/xml-reference.md | \`${shas[0].sha}\` |`,
      `| references/mermaid.md | ${MCP_REPO} shared/mermaid-reference.md | \`${shas[1].sha}\` |`,
      `| （SKILL.md の元ネタ） | ${MCP_REPO} plugins/claude-code/skills/drawio/SKILL.md | \`${shas[2].sha}\` |`,
      `| references/aws-icons.tsv, aws-groups.tsv | ${DRAWIO_REPO} Sidebar-AWS4.js | \`${shas[3].sha}\` |`,
      `| references/azure-icons.tsv | ${DRAWIO_REPO} Sidebar-Azure2.js | \`${shas[4].sha}\` |`,
      '',
      '## 抽出件数',
      '',
      `- AWS アイコン: ${aws.icons.length}（resource ${aws.icons.filter((r) => r[0] === 'resource').length} / shape ${aws.icons.filter((r) => r[0] === 'shape').length}）`,
      `- AWS グループ/コンテナ: ${aws.groups.length}`,
      `- Azure アイコン: ${azure.length}`,
      '',
      '## 注意',
      '',
      '- `references/xml.md` と `references/mermaid.md` は上流原文をそのまま上書きする。',
      '  手を入れたい場合は別ファイルに書くこと（同期で消える）。',
      '- `SKILL.md` は上流を参考にした独自版なので、このスクリプトでは上書きしない。',
      '  上流 SKILL.md の commit が動いていたら差分を目で見て取り込む。',
      '- 抽出件数が大きく減った場合、上流の JS 構造が変わった可能性が高い。',
      '  スクリプトは件数チェックで異常終了するので、パーサ側を直す。',
      '',
    ].join('\n')
  );

  console.log(
    `OK  aws-icons=${aws.icons.length}  aws-groups=${aws.groups.length}  azure-icons=${azure.length}`
  );
})().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
