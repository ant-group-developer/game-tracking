/* ===================================================================
 * Facebook Đua Top - Dashboard Realtime (Demo)
 * All data is simulated for demonstration purposes.
 * =================================================================== */

// ──────────────────────────────────────────────────────────────────────
// Mock Data
// ──────────────────────────────────────────────────────────────────────
const AVATARS = [
  'https://i.pravatar.cc/100?img=1',
  'https://i.pravatar.cc/100?img=2',
  'https://i.pravatar.cc/100?img=3',
  'https://i.pravatar.cc/100?img=4',
  'https://i.pravatar.cc/100?img=5',
  'https://i.pravatar.cc/100?img=6',
  'https://i.pravatar.cc/100?img=7',
  'https://i.pravatar.cc/100?img=8',
  'https://i.pravatar.cc/100?img=9',
  'https://i.pravatar.cc/100?img=10',
  'https://i.pravatar.cc/100?img=11',
  'https://i.pravatar.cc/100?img=12',
];

const NAMES = [
  'Nguyễn Minh Anh',
  'Trần Đức Huy',
  'Lê Thị Hồng',
  'Phạm Quang Khải',
  'Hoàng Ngọc Lan',
  'Vũ Thanh Tùng',
  'Đặng Thùy Linh',
  'Bùi Công Vinh',
  'Ngô Bảo Ngọc',
  'Lý Hoàng Nam',
  'Mai Phương Thảo',
  'Trịnh Văn Đạt',
];

function generatePlayers(count) {
  const players = [];
  for (let i = 0; i < count; i++) {
    const reactions = Math.floor(Math.random() * 3000) + 500;
    const comments = Math.floor(Math.random() * 800) + 100;
    const shares = Math.floor(Math.random() * 400) + 50;
    players.push({
      id: i + 1,
      name: NAMES[i],
      avatar: AVATARS[i],
      reactions,
      comments,
      shares,
      total: reactions * 1 + comments * 3 + shares * 5,
      speed: Math.floor(Math.random() * 50) + 5,
      prevRank: i + 1,
      reactionBreakdown: {
        '👍': Math.floor(reactions * 0.4),
        '❤️': Math.floor(reactions * 0.25),
        '😆': Math.floor(reactions * 0.15),
        '😮': Math.floor(reactions * 0.1),
        '😢': Math.floor(reactions * 0.03),
        '😡': Math.floor(reactions * 0.02),
      },
    });
  }
  players.sort((a, b) => b.total - a.total);
  players.forEach((p, i) => { p.rank = i + 1; p.prevRank = i + 1; });
  return players;
}

let players = generatePlayers(12);

// ──────────────────────────────────────────────────────────────────────
// Particles Background
// ──────────────────────────────────────────────────────────────────────
function createParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 30; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = Math.random() * 4 + 2;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${Math.random() * 15 + 10}s`;
    particle.style.animationDelay = `${Math.random() * 10}s`;
    container.appendChild(particle);
  }
}

// ──────────────────────────────────────────────────────────────────────
// Countdown Timer
// ──────────────────────────────────────────────────────────────────────
let countdownSeconds = 2 * 3600 + 45 * 60 + 30;

function updateCountdown() {
  if (countdownSeconds <= 0) return;
  countdownSeconds--;
  const h = Math.floor(countdownSeconds / 3600);
  const m = Math.floor((countdownSeconds % 3600) / 60);
  const s = countdownSeconds % 60;
  document.getElementById('countdown-hours').textContent = String(h).padStart(2, '0');
  document.getElementById('countdown-minutes').textContent = String(m).padStart(2, '0');
  document.getElementById('countdown-seconds').textContent = String(s).padStart(2, '0');
}

// ──────────────────────────────────────────────────────────────────────
// Stats Overview
// ──────────────────────────────────────────────────────────────────────
function updateOverviewStats() {
  const totalReactions = players.reduce((sum, p) => sum + p.reactions, 0);
  const totalComments = players.reduce((sum, p) => sum + p.comments, 0);
  const totalShares = players.reduce((sum, p) => sum + p.shares, 0);
  document.getElementById('stat-participants').textContent = players.length;
  document.getElementById('stat-reactions').textContent = formatNumber(totalReactions);
  document.getElementById('stat-comments').textContent = formatNumber(totalComments);
  document.getElementById('stat-shares').textContent = formatNumber(totalShares);
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return num.toLocaleString('vi-VN');
  return num.toString();
}

function formatCompact(num) {
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

// ──────────────────────────────────────────────────────────────────────
// Leaderboard Rendering
// ──────────────────────────────────────────────────────────────────────
let currentFilter = 'total';

function getFilterValue(player) {
  switch (currentFilter) {
    case 'reactions': return player.reactions;
    case 'comments': return player.comments;
    case 'shares': return player.shares;
    default: return player.total;
  }
}

function renderLeaderboard() {
  const container = document.getElementById('leaderboard');
  const sorted = [...players].sort((a, b) => getFilterValue(b) - getFilterValue(a));
  const maxValue = getFilterValue(sorted[0]) || 1;

  container.innerHTML = sorted.map((player, index) => {
    const rank = index + 1;
    const value = getFilterValue(player);
    const progressPercent = (value / maxValue * 100).toFixed(1);
    const rankDiff = player.prevRank - rank;
    let trendHtml = '';
    if (rankDiff > 0) {
      trendHtml = `<div class="lb-trend lb-trend--up">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"/></svg>
        +${rankDiff}
      </div>`;
    } else if (rankDiff < 0) {
      trendHtml = `<div class="lb-trend lb-trend--down">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"/></svg>
        ${rankDiff}
      </div>`;
    } else {
      trendHtml = `<div class="lb-trend lb-trend--same">—</div>`;
    }

    const rankClass = rank <= 3 ? ` lb-item--rank-${rank}` : '';
    const crownBadge = rank === 1 ? '<span class="lb-badge lb-badge--crown">👑 Leader</span>' : '';
    const speedBadge = player.speed > 30 ? `<span class="lb-badge lb-badge--speed">🚀 ${player.speed}/phút</span>` : '';

    return `
      <div class="lb-item${rankClass}" data-player-id="${player.id}">
        <div class="lb-rank">${rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : rank}</div>
        <img class="lb-avatar${rank === 1 ? ' pulse-active' : ''}" src="${player.avatar}" alt="${player.name}" loading="lazy" />
        <div class="lb-info">
          <div class="lb-name">${player.name}</div>
          <div class="lb-meta">
            ${crownBadge}
            ${speedBadge}
          </div>
          <div class="reactions-inline">
            ${Object.entries(player.reactionBreakdown).map(([emoji, count]) => `
              <span class="reaction-emoji"><span>${emoji}</span>${formatCompact(count)}</span>
            `).join('')}
          </div>
        </div>
        <div class="lb-stats">
          <div class="lb-stat">
            <div class="lb-stat__value">${formatNumber(value)}</div>
            <div class="lb-stat__label">điểm</div>
          </div>
        </div>
        ${trendHtml}
        <div class="lb-progress" style="width: ${progressPercent}%"></div>
      </div>
    `;
  }).join('');
}

// Filter buttons
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-filter]')) {
    document.querySelectorAll('[data-filter]').forEach(btn => btn.classList.remove('filter-btn--active'));
    e.target.classList.add('filter-btn--active');
    currentFilter = e.target.dataset.filter;
    renderLeaderboard();
  }
});

// ──────────────────────────────────────────────────────────────────────
// Toast Notifications
// ──────────────────────────────────────────────────────────────────────
function showToast(icon, text, type = '') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast${type ? ` toast--${type}` : ''}`;
  toast.innerHTML = `
    <div class="toast__icon">${icon}</div>
    <div class="toast__text">${text}</div>
  `;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4200);
}

// ──────────────────────────────────────────────────────────────────────
// Confetti Effect
// ──────────────────────────────────────────────────────────────────────
function fireConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const confettiColors = ['#ff385c', '#fbbf24', '#222222', '#008a05', '#7c3aed', '#428bff', '#e07912'];
  const pieces = [];

  for (let i = 0; i < 100; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      w: Math.random() * 8 + 4,
      h: Math.random() * 4 + 2,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
    });
  }

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach(p => {
      if (p.opacity <= 0) return;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.rotation += p.rotSpeed;
      p.opacity -= 0.005;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (alive && frame < 300) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animate();
}

// ──────────────────────────────────────────────────────────────────────
// Realtime Simulation
// ──────────────────────────────────────────────────────────────────────
function simulateRealtimeUpdate() {
  const oldRanks = {};
  players.forEach(p => { oldRanks[p.id] = p.rank; });

  players.forEach(player => {
    const reactionDelta = Math.floor(Math.random() * 30);
    const commentDelta = Math.floor(Math.random() * 10);
    const shareDelta = Math.floor(Math.random() * 5);

    player.reactions += reactionDelta;
    player.comments += commentDelta;
    player.shares += shareDelta;
    player.total = player.reactions * 1 + player.comments * 3 + player.shares * 5;
    player.speed = Math.floor(Math.random() * 50) + 5;

    player.reactionBreakdown['👍'] += Math.floor(reactionDelta * 0.4);
    player.reactionBreakdown['❤️'] += Math.floor(reactionDelta * 0.25);
    player.reactionBreakdown['😆'] += Math.floor(reactionDelta * 0.15);
    player.reactionBreakdown['😮'] += Math.floor(reactionDelta * 0.1);
    player.reactionBreakdown['😢'] += Math.floor(reactionDelta * 0.03);
    player.reactionBreakdown['😡'] += Math.floor(reactionDelta * 0.02);
  });

  players.sort((a, b) => b.total - a.total);
  players.forEach((p, i) => {
    p.prevRank = oldRanks[p.id];
    p.rank = i + 1;
  });

  players.forEach(p => {
    if (p.prevRank > p.rank && p.rank <= 3) {
      const overtaken = players.find(other => other.prevRank === p.rank && other.rank > p.rank);
      if (overtaken) {
        showToast('🔥', `${p.name} vượt lên hạng ${p.rank}!`, 'overtake');
        if (p.rank === 1) fireConfetti();
      }
    }
  });

  if (Math.random() < 0.15) {
    const luckyPlayer = players[Math.floor(Math.random() * 3)];
    const milestone = [1000, 2000, 5000, 10000][Math.floor(Math.random() * 4)];
    showToast('🏆', `${luckyPlayer.name} đạt ${formatNumber(milestone)} tương tác!`, 'milestone');
  }

  renderLeaderboard();
  updateOverviewStats();
}

// ──────────────────────────────────────────────────────────────────────
// Initialization
// ──────────────────────────────────────────────────────────────────────
function init() {
  createParticles();
  renderLeaderboard();
  updateOverviewStats();

  setInterval(updateCountdown, 1000);
  setInterval(simulateRealtimeUpdate, 3000);
}

document.addEventListener('DOMContentLoaded', init);
