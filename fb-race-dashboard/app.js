/* FB Race Dashboard — Airbnb style | Realtime simulation (no backend) */
const NAMES=["Nguyễn Minh Anh","Trần Đức Huy","Lê Thị Hồng","Phạm Quang Khải","Hoàng Ngọc Lan","Vũ Thanh Tùng","Đặng Thùy Linh","Bùi Công Vinh","Ngô Bảo Ngọc","Lý Hoàng Nam","Mai Phương Thảo","Trịnh Văn Đạt"];
const AVATARS=NAMES.map((_,i)=>`https://i.pravatar.cc/100?img=${i+1}`);

function genPlayers(n=12){
  const arr=[];
  for(let i=0;i<n;i++){
    const reactions=Math.floor(Math.random()*2800)+600;
    const comments=Math.floor(Math.random()*700)+80;
    const shares=Math.floor(Math.random()*380)+40;
    arr.push({
      id:i+1,name:NAMES[i],avatar:AVATARS[i],
      reactions,comments,shares,
      total:reactions*1+comments*3+shares*5,
      speed:Math.floor(Math.random()*36)+6,
      history:genHistory(14),
      posts:genPosts()
    });
  }
  arr.sort((a,b)=>b.total-a.total);
  arr.forEach((p,i)=>{p.rank=i+1;p.prevRank=i+1});
  return arr;
}
function genHistory(k){
  let v=Math.floor(Math.random()*500)+260;
  const h=[];
  for(let i=0;i<k;i++){v+=Math.floor(Math.random()*180)+14;h.push(v)}
  return h;
}
function genPosts(){
  const c=Math.floor(Math.random()*3)+1;
  return Array.from({length:c},(_,i)=>({
    url:`https://facebook.com/share/p/${Math.random().toString(36).slice(2,8)}${i}`,
    reactions:Math.floor(Math.random()*900)+40,
    comments:Math.floor(Math.random()*180)+6,
    shares:Math.floor(Math.random()*90)+2,
  }));
}
let players=genPlayers(12);
let currentFilter="total";
let feedItems=[];

// Countdown
let secs=2*3600+45*60+30;
function tickCountdown(){
  if(secs<=0) return;
  secs--;
  const h=Math.floor(secs/3600),m=Math.floor(secs%3600/60),s=secs%60;
  const hh=String(h).padStart(2,"0"),mm=String(m).padStart(2,"0"),ss=String(s).padStart(2,"0");
  ["cd-h","cd-h2"].forEach(id=>{const el=document.getElementById(id); if(el) el.textContent=hh});
  ["cd-m","cd-m2"].forEach(id=>{const el=document.getElementById(id); if(el) el.textContent=mm});
  ["cd-s","cd-s2"].forEach(id=>{const el=document.getElementById(id); if(el) el.textContent=ss});
}
function fmt(n){return n>=1000? n.toLocaleString("vi-VN"): String(n)}
function fmtCompact(n){return n>=1000? (n/1000).toFixed(1)+"k": String(n)}
function valOf(p){
  if(currentFilter==="reactions") return p.reactions;
  if(currentFilter==="comments") return p.comments;
  if(currentFilter==="shares") return p.shares;
  if(currentFilter==="speed") return p.speed;
  return p.total;
}

function renderKPIs(){
  const sumR=players.reduce((a,p)=>a+p.reactions,0);
  const sumC=players.reduce((a,p)=>a+p.comments,0);
  const sumS=players.reduce((a,p)=>a+p.shares,0);
  const sumT=players.reduce((a,p)=>a+p.total,0);
  document.getElementById("kpi-participants").textContent=players.length;
  document.getElementById("kpi-posts").textContent=players.reduce((a,p)=>a+p.posts.length,0);
  document.getElementById("kpi-total").textContent=fmt(sumT);
  document.getElementById("kpi-avg").textContent=fmt(Math.round(sumT/players.length));
  document.getElementById("s-reactions").textContent=fmt(sumR);
  document.getElementById("s-comments").textContent=fmt(sumC);
  document.getElementById("s-shares").textContent=fmt(sumS);
  document.getElementById("s-speed").textContent=fmt(players.reduce((a,p)=>a+p.speed,0));
  document.getElementById("last-update").textContent=new Date().toLocaleTimeString("vi-VN");
}

function renderPodium(){
  const top=[...players].sort((a,b)=>b.total-a.total).slice(0,3);
  const order=[top[1],top[0],top[2]]; // 2,1,3 visual
  const el=document.getElementById("podium");
  el.innerHTML=order.filter(Boolean).map((p,i)=>{
    const rank = p===top[0]?1: p===top[1]?2:3;
    const is1=rank===1;
    return `<div class="podium-card ${is1?'podium-card--1':''}">
      ${is1?'<span class="badge-guest">Guest favorite</span>':''}
      <span class="podium-card__rank">${rank===1?'🥇':rank===2?'🥈':'🥉'} Hạng ${rank}</span>
      <img class="podium-card__avatar" src="${p.avatar}" alt="${p.name}" loading="lazy"/>
      <div class="podium-card__name">${p.name}</div>
      <div class="podium-card__score">${fmt(p.total)} điểm</div>
      <div class="podium-card__meta">${fmt(p.reactions)} ♥ · ${fmt(p.comments)} 💬 · ${fmt(p.shares)} ↗ · ${p.speed}/phút</div>
    </div>`;
  }).join("");
}

function renderLeaderboard(){
  const sorted=[...players].sort((a,b)=>valOf(b)-valOf(a));
  const max=valOf(sorted[0])||1;
  const lb=document.getElementById("leaderboard");
  lb.innerHTML=sorted.map((p,idx)=>{
    const rank=idx+1;
    const v=valOf(p);
    const pct=(v/max*100).toFixed(1);
    const diff=p.prevRank - rank;
    let trend=`<span class="lb-trend lb-trend--same">—</span>`;
    if(diff>0) trend=`<span class="lb-trend lb-trend--up">▲ +${diff}</span>`;
    else if(diff<0) trend=`<span class="lb-trend lb-trend--down">▼ ${diff}</span>`;
    const topClass=rank===1?" lb-row--top1": rank===2?" lb-row--top2": rank===3?" lb-row--top3":"";
    const label=currentFilter==="total"?"điểm": currentFilter==="speed"?"/phút": currentFilter;
    return `<div class="lb-row${topClass}" data-id="${p.id}">
      <div class="lb-rank">${rank<=3? ["🥇","🥈","🥉"][rank-1]: rank}</div>
      <img class="lb-avatar" src="${p.avatar}" alt="${p.name}" loading="lazy"/>
      <div style="min-width:0">
        <div class="lb-name">${p.name}</div>
        <div class="lb-sub"><span class="badge-soft">♥ ${fmtCompact(p.reactions)}</span><span class="badge-soft">💬 ${fmtCompact(p.comments)}</span><span class="badge-soft">↗ ${fmtCompact(p.shares)}</span>${p.speed>28?'<span class="badge-soft" style="border-color:#ffd1da;color:#ff385c">🚀 '+p.speed+'/phút</span>':''}</div>
      </div>
      <div class="lb-score">${fmt(v)}<small>${label}</small></div>
      ${trend}
      <div class="lb-progress"><div class="lb-progress__fill" style="width:${pct}%"></div></div>
    </div>`;
  }).join("");
  // click to open dialog
  lb.querySelectorAll(".lb-row").forEach(row=>{
    row.addEventListener("click",()=>{
      const id=Number(row.dataset.id);
      const p=players.find(x=>x.id===id);
      openDialog(p);
    });
  });
}

// Chart — canvas no lib, Rausch palette
const CHART_COLORS=["#ff385c","#222222","#460479","#6a6a6a","#e00b41"];
function drawChart(){
  const canvas=document.getElementById("growth-chart");
  if(!canvas) return;
  const ctx=canvas.getContext("2d");
  const wrap=canvas.parentElement;
  const dpr=window.devicePixelRatio||1;
  const w=wrap.clientWidth, h=260;
  canvas.width=w*dpr; canvas.height=h*dpr; canvas.style.width=w+"px"; canvas.style.height=h+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const pad={t:16,r:16,b:28,l:44};
  const cw=w-pad.l-pad.r, ch=h-pad.t-pad.b;
  const top5=[...players].sort((a,b)=>b.total-a.total).slice(0,5);
  const all=top5.flatMap(p=>p.history);
  const min=Math.min(...all)*0.92, max=Math.max(...all)*1.04, range=(max-min)||1;

  // grid
  ctx.strokeStyle="#ebebeb"; ctx.lineWidth=1;
  for(let i=0;i<=4;i++){
    const y=pad.t + ch/4*i;
    ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(w-pad.r,y); ctx.stroke();
    ctx.fillStyle="#6a6a6a"; ctx.font="11px Inter, sans-serif"; ctx.textAlign="right";
    const v=Math.round(max - range/4*i);
    ctx.fillText(fmtCompact(v), pad.l-8, y+4);
  }
  const n=top5[0]?.history.length||14;
  ctx.fillStyle="#929292"; ctx.font="11px Inter, sans-serif"; ctx.textAlign="center";
  for(let i=0;i<n;i+=3){
    const x=pad.l + cw/(n-1)*i;
    ctx.fillText(`-${(n-1-i)*2}m`, x, h-8);
  }
  top5.forEach((p,pi)=>{
    const col=CHART_COLORS[pi%CHART_COLORS.length];
    ctx.beginPath();
    p.history.forEach((v,i)=>{
      const x=pad.l + cw/(p.history.length-1)*i;
      const y=pad.t + ch - (v-min)/range*ch;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.stroke();
    const last=p.history[p.history.length-1];
    const lx=pad.l+cw, ly=pad.t+ch - (last-min)/range*ch;
    ctx.beginPath(); ctx.arc(lx,ly,4,0,Math.PI*2); ctx.fillStyle=col; ctx.fill();
    ctx.beginPath(); ctx.arc(lx,ly,9,0,Math.PI*2); ctx.fillStyle=col+"26"; ctx.fill();
  });

  // legend
  const legend=document.getElementById("chart-legend");
  legend.innerHTML=top5.map((p,i)=>`<span class="legend-item"><span class="legend-dot" style="background:${CHART_COLORS[i%CHART_COLORS.length]}"></span>${p.name.split(" ").pop()}</span>`).join("");
}

// Feed
const TEMPLATES=[
  {icon:"❤", text:(a)=>`<strong>${a}</strong> nhận thêm <strong>${Math.floor(Math.random()*18+4)}</strong> reactions`},
  {icon:"💬", text:(a)=>`<strong>${a}</strong> có <strong>${Math.floor(Math.random()*9+2)}</strong> comments mới`},
  {icon:"↗", text:(a)=>`Bài của <strong>${a}</strong> được share <strong>${Math.floor(Math.random()*4+1)}</strong> lần`},
  {icon:"🏆", text:(a)=>`<strong>${a}</strong> chạm mốc <strong>${[500,1000,2000,5000][Math.floor(Math.random()*4)]}</strong> điểm`},
];
function pushFeed(){
  const p=players[Math.floor(Math.random()*players.length)];
  const t=TEMPLATES[Math.floor(Math.random()*TEMPLATES.length)];
  feedItems.unshift({icon:t.icon, html:t.text(p.name), time:"vừa xong"});
  if(feedItems.length>40) feedItems.pop();
  renderFeed();
}
function renderFeed(){
  const el=document.getElementById("feed");
  el.innerHTML=feedItems.slice(0,18).map(f=>`
    <div class="feed-item">
      <div class="feed-icon">${f.icon}</div>
      <div><div class="feed-text">${f.html}</div><div class="feed-time">${f.time}</div></div>
    </div>
  `).join("");
  document.getElementById("feed-count").textContent=feedItems.length+" mới";
}

function toast(icon,text){
  const stack=document.getElementById("toast-stack");
  const div=document.createElement("div");
  div.className="toast";
  div.innerHTML=`<span style="font-size:18px">${icon}</span><span style="font:600 13px Inter,sans-serif">${text}</span>`;
  stack.appendChild(div);
  setTimeout(()=>div.remove(),4000);
}
function confetti(){
  const c=document.getElementById("confetti");
  const ctx=c.getContext("2d");
  c.width=innerWidth; c.height=innerHeight;
  const colors=["#ff385c","#222222","#ffd1da","#460479","#f7f7f7"];
  const parts=Array.from({length:90},()=>({x:Math.random()*c.width,y:-20-Math.random()*200,w:Math.random()*8+4,h:Math.random()*4+2,c:colors[Math.floor(Math.random()*colors.length)],vx:(Math.random()-.5)*4,vy:Math.random()*3+2,r:Math.random()*360,rv:(Math.random()-.5)*10,o:1}));
  let frame=0;
  (function anim(){
    ctx.clearRect(0,0,c.width,c.height);
    let alive=false;
    parts.forEach(p=>{
      if(p.o<=0) return; alive=true;
      p.x+=p.vx; p.y+=p.vy; p.vy+=0.05; p.r+=p.rv; p.o-=0.006;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r*Math.PI/180); ctx.globalAlpha=Math.max(0,p.o); ctx.fillStyle=p.c; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore();
    });
    if(alive && frame++<280) requestAnimationFrame(anim); else ctx.clearRect(0,0,c.width,c.height);
  })();
}

function simulate(){
  const oldRank={}; players.forEach(p=>oldRank[p.id]=p.rank);
  players.forEach(p=>{
    const dr=Math.floor(Math.random()*26), dc=Math.floor(Math.random()*9), ds=Math.floor(Math.random()*4);
    p.reactions+=dr; p.comments+=dc; p.shares+=ds;
    p.total=p.reactions*1+p.comments*3+p.shares*5;
    p.speed=Math.floor(Math.random()*36)+6;
    p.history.push(p.total); if(p.history.length>20) p.history.shift();
  });
  players.sort((a,b)=>b.total-a.total);
  players.forEach((p,i)=>{p.prevRank=oldRank[p.id]; p.rank=i+1});
  // toasts for top overtakes
  players.forEach(p=>{
    if(p.prevRank>p.rank && p.rank<=3){
      toast("🔥", `${p.name} vươn lên hạng ${p.rank}!`);
      if(p.rank===1) confetti();
    }
  });
  if(Math.random()<0.14){
    const lucky=players[Math.floor(Math.random()*3)];
    toast("🏆", `${lucky.name} đạt ${fmt(lucky.total)} điểm!`);
  }
  renderKPIs(); renderPodium(); renderLeaderboard(); drawChart();
}

function openDialog(p){
  const dlg=document.getElementById("detail-dialog");
  document.getElementById("dialog-name").textContent=p.name+" — "+p.posts.length+" bài";
  document.getElementById("dialog-body").innerHTML=`
    <div class="post-list">
      ${p.posts.map(post=>`
        <div class="post-row">
          <div class="post-row__thumb"></div>
          <div style="flex:1;min-width:0">
            <div style="font:500 13px Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${post.url}</div>
            <div class="post-row__meta">♥ ${fmt(post.reactions)} · 💬 ${fmt(post.comments)} · ↗ ${fmt(post.shares)}</div>
          </div>
          <a href="${post.url}" target="_blank" rel="noopener" style="font:600 12px Inter,sans-serif;color:#ff385c">Mở</a>
        </div>
      `).join("")}
      <p class="muted" style="margin-top:6px">Demo: link mô phỏng. Khi nối Graph API, thay bằng dữ liệu thật + thumbnail OG.</p>
    </div>
  `;
  if(typeof dlg.showModal==="function") dlg.showModal(); else dlg.setAttribute("open","");
}

function init(){
  renderKPIs(); renderPodium(); renderLeaderboard(); drawChart();
  for(let i=0;i<6;i++) pushFeed();
  setInterval(tickCountdown,1000);
  setInterval(simulate,2500);
  setInterval(pushFeed, 2200+Math.random()*1800);
  addEventListener("resize", drawChart);
  document.querySelectorAll("[data-filter]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      document.querySelectorAll("[data-filter]").forEach(b=>b.classList.remove("pill-btn--active"));
      btn.classList.add("pill-btn--active");
      currentFilter=btn.dataset.filter;
      renderLeaderboard();
    });
  });
  document.getElementById("sort-select").addEventListener("change",e=>{
    currentFilter=e.target.value;
    document.querySelectorAll("[data-filter]").forEach(b=>{
      b.classList.toggle("pill-btn--active", b.dataset.filter===currentFilter);
    });
    renderLeaderboard();
  });
  document.querySelector(".search-orb").addEventListener("click", simulate);
  document.getElementById("btn-snapshot").addEventListener("click",()=>{
    toast("📸","Đã chụp snapshot Top 10 (demo) — sẽ xuất PNG khi nối backend");
  });
}
document.addEventListener("DOMContentLoaded", init);
