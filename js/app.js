const ROUTE_MAP = {
  'home': { file: 'content/home.md' },
  'minori': { file: 'content/minori.md' },
  'system': { file: 'content/system.md' },
  'matchup/yoriko': { file: 'content/matchups/yoriko.md', charId: 'YORIKO' },
  'matchup/kamui': { file: 'content/matchups/kamui.md', charId: 'KAMUI' },
  'matchup/zenia': { file: 'content/matchups/zenia.md', charId: 'ZENIA' },
  'matchup/angelia': { file: 'content/matchups/angelia.md', charId: 'ANGELIA' },
  'matchup/heart': { file: 'content/matchups/heart.md', charId: 'HEART' },
  'matchup/konoha': { file: 'content/matchups/konoha.md', charId: 'KONOHA' },
};

let ARCANA_DATA = null;

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

async function loadData() {
  if (ARCANA_DATA) return ARCANA_DATA;
  const res = await fetch('data/arcana_data.json');
  ARCANA_DATA = await res.json();
  // Populate subtle win-rate badges in sidebar
  document.querySelectorAll('[data-stat]').forEach(el => {
    const c = ARCANA_DATA.chars.find(x => x.opp_char_id === el.dataset.stat);
    if (c) el.textContent = `${c.win_rate_pct.toFixed(0)}%`;
  });
  return ARCANA_DATA;
}

function updateActiveNav(route) {
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.route === route);
  });
}

async function renderMarkdownPage(route, cfg) {
  const app = document.getElementById('app');
  const data = await loadData();
  const res = await fetch(cfg.file);
  const md = await res.text();

  let stripHtml = '';
  if (cfg.charId) {
    const c = data.chars.find(x => x.opp_char_id === cfg.charId);
    if (c) {
      const badges = c.anomalies.map(a => `<span class="pill pill-warn">${esc(a)}</span>`).join(' ');
      stripHtml = `
        <div class="stat-strip">
          <div class="stat-strip-left">
            <strong>${c.wins}勝${c.losses}敗 (${c.win_rate_pct.toFixed(1)}%)</strong>
            ${badges}
          </div>
          <a href="#data/${c.opp_char_id}">このキャラの試合動画・HUDデータを見る →</a>
        </div>
      `;
    }
  }

  app.innerHTML = `${stripHtml}<article class="article">${marked.parse(md)}</article>`;
}

async function renderDataRoom(initialCharId = '') {
  const app = document.getElementById('app');
  const data = await loadData();
  const s = data.summary;
  const wr = (s.wins / s.matches * 100).toFixed(1);

  const charOptions = data.chars.map(c =>
    `<option value="${esc(c.opp_char_id)}" ${c.opp_char_id === initialCharId ? 'selected' : ''}>${esc(c.opp_char_name)} (${c.wins}勝${c.losses}敗)</option>`
  ).join('');

  app.innerHTML = `
    <div class="article"><h1>データ室（Arcana Lab 同期データ）</h1></div>
    <p class="kpi-sub" style="margin-bottom:1.25rem;">最新試合: ${esc(data.updated_at)} ／ ここは必要な時だけ開くデータ参照スペース。</p>

    <div class="data-grid">
      <div class="data-card"><div class="kpi-sub">通算戦績</div><div class="kpi-val">${wr}%</div><div class="kpi-sub">${s.wins}勝 ${s.losses}敗 / ${s.matches}戦</div></div>
      <div class="data-card"><div class="kpi-sub">直近50戦</div><div class="kpi-val" style="color:var(--green)">${(s.recent50_wins/50*100).toFixed(1)}%</div><div class="kpi-sub">${s.recent50_wins}勝 ${50-s.recent50_wins}敗</div></div>
      <div class="data-card"><div class="kpi-sub">直近20戦</div><div class="kpi-val" style="color:var(--accent)">${(s.recent20_wins/20*100).toFixed(1)}%</div><div class="kpi-sub">${s.recent20_wins}勝 ${20-s.recent20_wins}敗</div></div>
    </div>

    <div class="data-card">
      <h3 style="margin:0 0 0.75rem;">試合ログ・YouTubeタイムスタンプ検索</h3>
      <div class="filter-bar">
        <select id="d-char"><option value="">すべての相手キャラ</option>${charOptions}</select>
        <select id="d-res"><option value="">勝敗すべて</option><option value="lose">負けのみ</option><option value="win">勝ちのみ</option></select>
        <select id="d-flag">
          <option value="">特徴フィルタなし</option>
          <option value="close">惜敗Rあり</option>
          <option value="early3">開幕被弾3回+</option>
          <option value="r1rev">1R先取後逆転負け</option>
        </select>
      </div>
      <div id="d-count" class="kpi-sub" style="margin-bottom:0.5rem;"></div>
      <div class="table-wrap" style="max-height:420px; overflow-y:auto;">
        <table class="data-table">
          <thead>
            <tr><th>日付</th><th>結果</th><th>相手 / アルカナ</th><th>自アルカナ</th><th>開幕被弾</th><th>最大被ダメ</th><th>動画</th></tr>
          </thead>
          <tbody id="d-tbody"></tbody>
        </table>
      </div>
    </div>

    <div class="data-card" id="ref-box" style="display:none;">
      <h3 style="margin:0 0 0.5rem;">コーハツ参考動画（対象キャラ敗北試合）</h3>
      <div id="ref-list" style="display:flex; flex-direction:column; gap:0.4rem; font-size:0.86rem;"></div>
    </div>
  `;

  function updateTable() {
    const fc = document.getElementById('d-char').value;
    const fr = document.getElementById('d-res').value;
    const ff = document.getElementById('d-flag').value;
    const rows = data.matches.filter(m => {
      if (fc && m.opp_id !== fc) return false;
      if (fr && m.result !== fr) return false;
      if (ff === 'close' && m.close_loss <= 0) return false;
      if (ff === 'early3' && m.early_hit < 3) return false;
      if (ff === 'r1rev' && !(m.result === 'lose' && m.won_r1 === 1)) return false;
      return true;
    });
    const w = rows.filter(x => x.result === 'win').length;
    document.getElementById('d-count').textContent = `${rows.length}試合表示中（${w}勝 ${rows.length - w}敗）`;
    document.getElementById('d-tbody').innerHTML = rows.map(m => `
      <tr>
        <td>${esc(m.date)}</td>
        <td class="${m.result === 'win' ? 'res-win' : 'res-lose'}">${m.result === 'win' ? 'WIN' : 'LOSE'} ${m.rw}-${m.rl}</td>
        <td>${esc(m.opp_name)} / ${esc(m.opp_arcana)}</td>
        <td>${esc(m.my_arcana)}</td>
        <td>${m.early_hit}</td>
        <td>${m.taken_max}%</td>
        <td><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">▶ 再生</a></td>
      </tr>
    `).join('');

    const refBox = document.getElementById('ref-box');
    const refs = fc ? (data.ref_videos[fc] || []) : [];
    if (refs.length) {
      refBox.style.display = 'block';
      document.getElementById('ref-list').innerHTML = refs.map(v => `
        <div>
          ${v.is_minori_win ? '<span class="pill pill-good" style="margin-right:6px;">みのり勝利</span>' : ''}
          <span>${esc(v.date)} <strong>WIN ${esc(v.winner)}</strong> vs ${esc(v.loser)} (${esc(v.score)})</span>
          — <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">▶ ${esc(v.ts)}</a>
        </div>
      `).join('');
    } else {
      refBox.style.display = 'none';
    }
  }

  ['d-char', 'd-res', 'd-flag'].forEach(id => document.getElementById(id).addEventListener('change', updateTable));
  updateTable();
}

async function router() {
  const hash = (location.hash || '#home').slice(1);
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.remove('open');

  if (hash === 'data' || hash.startsWith('data/')) {
    const charId = hash.includes('/') ? hash.split('/')[1] : '';
    updateActiveNav('data');
    await renderDataRoom(charId);
    return;
  }

  const route = ROUTE_MAP[hash] ? hash : 'home';
  updateActiveNav(route);
  await renderMarkdownPage(route, ROUTE_MAP[route]);
}

document.getElementById('menu-toggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  loadData().catch(() => {});
  router();
});
