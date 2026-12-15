const ALL_CHARACTERS = [
  { id: 'HEART', slug: 'heart', short: 'はぁと', name: '愛乃はぁと' },
  { id: 'SAKI', slug: 'saki', short: '冴姫', name: '廿楽冴姫' },
  { id: 'KAMUI', slug: 'kamui', short: '神依', name: '朱鷺宮神依' },
  { id: 'KONOHA', slug: 'konoha', short: 'このは', name: 'このは' },
  { id: 'MAORI', slug: 'maori', short: '舞織', name: '春日舞織' },
  { id: 'MEIFANG', slug: 'meifang', short: '美凰', name: '美凰' },
  { id: 'LILICA', slug: 'lilica', short: 'リリカ', name: 'リリカ・フェルフネロフ' },
  { id: 'LIESELOTTE', slug: 'lieselotte', short: 'リーゼ', name: 'リーゼロッテ・アッヒェンバッハ' },
  { id: 'YORIKO', slug: 'yoriko', short: '頼子', name: '安栖頼子' },
  { id: 'KIRA', slug: 'kira', short: 'きら', name: '大道寺きら' },
  { id: 'FIONA', slug: 'fiona', short: 'フィオナ', name: 'フィオナ・メイフィールド' },
  { id: 'PETRA', slug: 'petra', short: 'ペトラ', name: 'ペトラ・ヨハンナ・ラーゲルクヴィスト' },
  { id: 'ZENIA', slug: 'zenia', short: 'ゼニア', name: 'ゼニア・ヴァロフ' },
  { id: 'ANGELIA', slug: 'angelia', short: 'アンジェリア', name: 'アンジェリア・アヴァロン' },
  { id: 'ELSA', slug: 'elsa', short: 'エルザ', name: 'エルザ・ラ・コンティ' },
  { id: 'CLARICE', slug: 'clarice', short: 'クラリーチェ', name: 'クラリーチェ・ディ・ランツァ' },
  { id: 'CATHERINE', slug: 'catherine', short: 'キャサリン', name: 'キャサリン京橋' },
  { id: 'DOROTHY', slug: 'dorothy', short: 'ドロシー', name: 'ドロシー・オルブライト' },
  { id: 'AKANE', slug: 'akane', short: 'あかね', name: '犬若あかね' },
  { id: 'NAZUNA', slug: 'nazuna', short: 'なずな', name: '犬若なずな' },
  { id: 'WEISS', slug: 'weiss', short: 'ヴァイス', name: 'ヴァイス' },
  { id: 'EKO', slug: 'eko', short: 'えこ', name: 'えこ' },
  { id: 'SCHARLACHROT', slug: 'scharlachrot', short: 'シャル', name: 'シャルラッハロート' },
  { id: 'MINORI', slug: 'minori', short: 'みのり', name: '天之原みのり' },
  { id: 'PISTRIX', slug: 'pistrix', short: 'ピストリクス', name: 'ピストリクス系29号' },
  { id: 'DARKHEART', slug: 'darkheart', short: 'ダークハート', name: 'ダークハート' },
];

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
let MU_SORT_MODE = 'matches';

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

function buildStatStrip(c, rightHtml) {
  const leftHtml = c
    ? `<strong>${c.wins}勝${c.losses}敗 (${c.win_rate_pct.toFixed(1)}%)</strong> ${(c.anomalies || []).map(a => `<span class="pill pill-warn">${esc(a)}</span>`).join(' ')}`
    : `<strong>対戦データなし（0戦）</strong>`;
  return `
    <div class="stat-strip">
      <div class="stat-strip-left">${leftHtml}</div>
      <div style="display:flex; flex-wrap:wrap; gap:0.75rem; align-items:center;">${rightHtml}</div>
    </div>
  `;
}

async function renderMarkdownPage(route, cfg) {
  const app = document.getElementById('app');
  const data = await loadData();
  const res = await fetch(cfg.file);
  const md = await res.text();

  let stripHtml = '';
  if (cfg.charId) {
    const c = data.chars.find(x => x.opp_char_id === cfg.charId);
    const ch = ALL_CHARACTERS.find(x => x.id === cfg.charId);
    if (c) {
      const statsLink = ch ? `<a href="#stats/${ch.slug}">詳細戦績を見る →</a>` : '';
      stripHtml = buildStatStrip(c, `${statsLink}<a href="#data/${c.opp_char_id}">動画ログ検索 →</a>`);
    }
  }

  app.innerHTML = `${stripHtml}<article class="article">${marked.parse(md)}</article>`;
}

async function renderCharStatsPage(charMeta) {
  const app = document.getElementById('app');
  const data = await loadData();
  const c = data.chars.find(x => x.opp_char_id === charMeta.id);
  const hasArticle = Boolean(ROUTE_MAP[`matchup/${charMeta.slug}`]);

  const rightLinks = [
    hasArticle ? `<a href="#matchup/${esc(charMeta.slug)}">対策記事を読む →</a>` : '',
    c ? `<a href="#data/${esc(charMeta.id)}">全試合フィルタ →</a>` : '',
    `<a href="#data">← データ室へ</a>`,
  ].filter(Boolean).join('');

  const stripHtml = buildStatStrip(c, rightLinks);

  const oppArcs = (data.char_x_opp && data.char_x_opp[charMeta.id]) || [];
  const oppTableHtml = oppArcs.length ? `
    <h2>相手アルカナ別 戦績</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>相手アルカナ</th><th>戦績</th><th>勝率</th><th>開幕被弾</th><th>最大被ダメ</th></tr></thead>
        <tbody>
          ${oppArcs.map(a => `
            <tr>
              <td>${esc(a.opp_arcana_name)}</td>
              <td>${a.wins}勝${a.losses}敗 (${a.matches}戦)</td>
              <td>${a.win_rate_pct.toFixed(1)}%</td>
              <td>${a.early_hit}</td>
              <td>${a.taken_max_dmg}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  ` : '';

  const myArcs = (data.char_x_my && data.char_x_my[charMeta.id]) || [];
  const myTableHtml = myArcs.length ? `
    <h2>自アルカナ別 戦績</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>自アルカナ</th><th>戦績</th><th>勝率</th><th>開幕被弾</th><th>最大被ダメ</th></tr></thead>
        <tbody>
          ${myArcs.map(a => `
            <tr>
              <td>${esc(a.my_arcana_name)}</td>
              <td>${a.wins}勝${a.losses}敗 (${a.matches}戦)</td>
              <td>${a.win_rate_pct.toFixed(1)}%</td>
              <td>${a.early_hit}</td>
              <td>${a.taken_max_dmg}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  ` : '';

  const recentMatches = (data.matches || []).filter(m => m.opp_id === charMeta.id).slice(0, 15);
  const matchesHtml = recentMatches.length ? `
    <h2>直近の対戦ログ（最新${recentMatches.length}戦）</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>日付</th><th>結果</th><th>相手アルカナ</th><th>自アルカナ</th><th>開幕</th><th>最大被ダメ</th><th>動画</th></tr></thead>
        <tbody>
          ${recentMatches.map(m => `
            <tr>
              <td>${esc(m.date)}</td>
              <td class="${m.result === 'win' ? 'res-win' : 'res-lose'}">${m.result === 'win' ? 'WIN' : 'LOSE'} ${m.rw}-${m.rl}</td>
              <td>${esc(m.opp_arcana)}</td>
              <td>${esc(m.my_arcana)}</td>
              <td>${m.early_hit}</td>
              <td>${m.taken_max}%</td>
              <td><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">▶ 再生</a></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  ` : '';

  const refs = (data.ref_videos && (data.ref_videos[charMeta.id] || data.ref_videos[charMeta.name])) || [];
  const refsHtml = refs.length ? `
    <h2>コーハツ参考動画（${esc(charMeta.short)} 敗北試合）</h2>
    <ul>
      ${refs.map(v => `
        <li>
          ${v.is_minori_win ? '<span class="pill pill-good" style="margin-right:6px;">みのり勝利</span>' : ''}
          ${esc(v.date)} <strong>WIN ${esc(v.winner)}</strong> vs ${esc(v.loser)} (${esc(v.score)})
          — <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">▶ ${esc(v.ts)}</a>
        </li>
      `).join('')}
    </ul>
  ` : '';

  const emptyNote = (!c && !refs.length)
    ? `<blockquote><p>まだこのキャラの対戦データ・参考動画がありません。対戦が記録されるとここに自動集計されます。</p></blockquote>`
    : '';

  app.innerHTML = `
    ${stripHtml}
    <article class="article">
      <h1>vs ${esc(charMeta.name)} — 戦績・動画まとめ</h1>
      ${emptyNote}
      ${oppTableHtml}
      ${myTableHtml}
      ${matchesHtml}
      ${refsHtml}
    </article>
  `;
}

function buildMatchupCardsHtml(data, sortMode) {
  const statsById = new Map((data.chars || []).map(c => [c.opp_char_id, c]));
  const items = ALL_CHARACTERS.map((ch, idx) => {
    const stat = statsById.get(ch.id) || null;
    const hasArticle = Boolean(ROUTE_MAP[`matchup/${ch.slug}`]);
    return {
      ...ch,
      idx,
      stat,
      hasArticle,
      matches: stat ? stat.matches : 0,
      wins: stat ? stat.wins : 0,
      losses: stat ? stat.losses : 0,
      winRate: stat ? stat.win_rate_pct : -1,
    };
  });

  if (sortMode === 'matches') {
    items.sort((a, b) => (b.matches - a.matches) || (b.winRate - a.winRate) || (a.idx - b.idx));
  } else if (sortMode === 'winrate') {
    items.sort((a, b) => {
      if (a.matches === 0 && b.matches === 0) return a.idx - b.idx;
      if (a.matches === 0) return 1;
      if (b.matches === 0) return -1;
      return (b.winRate - a.winRate) || (b.matches - a.matches) || (a.idx - b.idx);
    });
  } else {
    items.sort((a, b) => a.idx - b.idx);
  }

  return items.map(item => {
    let cls = 'is-none';
    if (item.matches > 0) {
      if (item.winRate > 50) cls = 'is-win';
      else if (item.winRate < 50) cls = 'is-lose';
      else cls = 'is-even';
    }
    const wrText = item.matches > 0 ? `${item.winRate.toFixed(1)}%` : '—';
    const metaText = item.matches > 0
      ? `${item.wins}勝${item.losses}敗 (${item.matches}戦)`
      : '対戦データなし';
    const barWidth = item.matches > 0 ? Math.max(4, Math.min(100, item.winRate)) : 0;

    return `
      <a href="#stats/${esc(item.slug)}" class="mu-card ${cls}" title="vs ${esc(item.name)} の詳細戦績を見る">
        <div class="mu-top">
          <span class="mu-name">${esc(item.short)}</span>
          ${item.hasArticle ? '<span class="mu-article-tag">記事</span>' : ''}
        </div>
        <div>
          <div class="mu-wr">${wrText}</div>
          <div class="mu-bar"><div class="mu-bar-fill" style="width:${barWidth}%"></div></div>
          <div class="mu-meta">${metaText}</div>
        </div>
      </a>
    `;
  }).join('');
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
      <div class="mu-header">
        <h3>キャラ別 勝率カード（タップで詳細戦績へ）</h3>
        <div class="mu-controls">
          <select id="mu-sort" class="mu-sort" aria-label="並び順">
            <option value="matches" ${MU_SORT_MODE === 'matches' ? 'selected' : ''}>試合数順</option>
            <option value="winrate" ${MU_SORT_MODE === 'winrate' ? 'selected' : ''}>勝率順</option>
            <option value="roster" ${MU_SORT_MODE === 'roster' ? 'selected' : ''}>キャラ順</option>
          </select>
        </div>
      </div>
      <div class="mu-legend">
        <span class="mu-legend-item"><span class="mu-dot mu-dot-win"></span>50%超（勝ち越し）</span>
        <span class="mu-legend-item"><span class="mu-dot mu-dot-even"></span>50%（五分）</span>
        <span class="mu-legend-item"><span class="mu-dot mu-dot-lose"></span>50%未満（負け越し）</span>
        <span class="mu-legend-item"><span class="mu-dot mu-dot-none"></span>対戦なし</span>
      </div>
      <div id="mu-grid" class="mu-grid">${buildMatchupCardsHtml(data, MU_SORT_MODE)}</div>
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

  document.getElementById('mu-sort').addEventListener('change', e => {
    MU_SORT_MODE = e.target.value;
    document.getElementById('mu-grid').innerHTML = buildMatchupCardsHtml(data, MU_SORT_MODE);
  });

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

  if (hash.startsWith('stats/')) {
    const slug = hash.slice('stats/'.length);
    const charMeta = ALL_CHARACTERS.find(c => c.slug === slug);
    if (charMeta) {
      updateActiveNav('data');
      await renderCharStatsPage(charMeta);
      return;
    }
  }

  if (ROUTE_MAP[hash]) {
    updateActiveNav(hash);
    await renderMarkdownPage(hash, ROUTE_MAP[hash]);
    return;
  }

  if (hash.startsWith('matchup/')) {
    const slug = hash.slice('matchup/'.length);
    const charMeta = ALL_CHARACTERS.find(c => c.slug === slug);
    if (charMeta) {
      updateActiveNav('');
      await renderCharStatsPage(charMeta);
      return;
    }
  }

  updateActiveNav('home');
  await renderMarkdownPage('home', ROUTE_MAP['home']);
}

document.getElementById('menu-toggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  loadData().catch(() => {});
  router();
});
