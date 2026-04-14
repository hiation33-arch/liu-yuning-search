const CN_PLATFORMS = [
  { id: 'weibo',       name: '웨이보',   desc: '微博',         color: '#e6162d',
    url: kw => `https://s.weibo.com/weibo?q=${enc(kw)}` },
  { id: 'supertopic',  name: '超话',     desc: '웨이보 팬커뮤', color: '#ff8200',
    url: kw => `https://weibo.com/p/100808fc56b3e3b14c24ce4fc3a218f4a8ebf8/super_index` },
  { id: 'bilibili',    name: '빌리빌리', desc: 'bilibili',     color: '#00a1d6',
    url: kw => `https://search.bilibili.com/all?keyword=${enc(kw)}` },
  { id: 'douyin',      name: '더우인',   desc: '抖音',         color: '#161823',
    url: kw => `https://www.douyin.com/search/${enc(kw)}` },
  { id: 'kuaishou',    name: '콰이쇼우', desc: '快手',         color: '#ff4906',
    url: kw => `https://www.kuaishou.com/search/video?searchKey=${enc(kw)}` },
  { id: 'xiaohongshu', name: '샤오홍슈', desc: '小红书',       color: '#fe2c55',
    url: kw => `https://www.xiaohongshu.com/search_result?keyword=${enc(kw)}` },
  { id: 'baidu',       name: '바이두',   desc: '百度',         color: '#2932e1',
    url: kw => `https://www.baidu.com/s?wd=${enc(kw)}` },
];

const GLOBAL_PLATFORMS = [
  { id: 'x',         name: 'X',      desc: '트위터',    color: '#000000',
    url: kw => `https://x.com/search?q=${enc(kw)}` },
  { id: 'youtube',   name: '유튜브', desc: 'YouTube',   color: '#ff0000',
    url: kw => `https://www.youtube.com/results?search_query=${enc(kw)}` },
  { id: 'google',    name: '구글',   desc: 'Google',    color: '#4285f4',
    url: kw => `https://www.google.com/search?q=${enc(kw)}` },
  { id: 'instagram', name: '인스타', desc: 'Instagram', color: '#c13584',
    url: kw => `https://www.instagram.com/explore/tags/${enc(kw.replace(/\s+/g,''))}/` },
  { id: 'naver',     name: '네이버', desc: 'Naver',     color: '#03c75a',
    url: kw => `https://search.naver.com/search.naver?query=${enc(kw)}` },
];

const CN_IDS = new Set(CN_PLATFORMS.map(p => p.id));

// 한국어 → 중국어 번역 사전 (刘宇宁 자동 포함)
const KO_TO_ZH = {
  '콘서트':   '刘宇宁 演唱会',
  '직캠':     '刘宇宁 直拍',
  '신곡':     '刘宇宁 新歌',
  '드라마':   '刘宇宁 电视剧',
  '팬미팅':   '刘宇宁 粉丝见面会',
  '라이브':   '刘宇宁 直播',
  '화보':     '刘宇宁 写真',
  '수상':     '刘宇宁 获奖',
  '크랭크인': '刘宇宁 开机',
  '크랭크업': '刘宇宁 杀青',
  '공식발표': '刘宇宁 官宣',
  '앰배서더': '刘宇宁 代言人',
  '뮤비':     '刘宇宁 MV',
  '앨범':     '刘宇宁 专辑',
  'ost':      '刘宇宁 OST',
  '공작실':   '刘宇宁工作室', 
  '광고':     '刘宇宁 广告',
  '광고모델': '刘宇宁 广告代言',
};

// 영문 키워드 → X 검색어
const EN_X_FORMAT = kw => kw.startsWith('Liu') || kw.startsWith('Modern')
  ? `#${kw}` : `LiuYuning ${kw}`;

function enc(str) { return encodeURIComponent(str); }
function lookupZh(kw) { return KO_TO_ZH[kw] || KO_TO_ZH[kw.toLowerCase()] || null; }

// 超话는 고정 링크라 키워드 불필요 — 나머지는 刘宇宁 포함 여부 확인
function ensureLiuYuning(kw) {
  if (kw.includes('刘宇宁') || kw.includes('摩登兄弟')) return kw;
  return '刘宇宁 ' + kw;
}

let currentKw = null;
let currentKwType = null;
let currentZh = null;
let selectedPlatforms = new Set([...CN_PLATFORMS.map(p => p.id), ...GLOBAL_PLATFORMS.map(p => p.id)]);

function resolveKw(platformId) {
  if (platformId === 'supertopic') return ''; // 超话는 고정 링크
  if (CN_IDS.has(platformId)) {
    const zh = currentZh || (currentKwType === 'cn' ? currentKw : null);
    if (zh) return ensureLiuYuning(zh);
    // 영문 키워드면 중국어 기본으로
    return '刘宇宁';
  }
  // 글로벌 플랫폼
  if (platformId === 'x') {
    if (currentKwType === 'en') return EN_X_FORMAT(currentKw);
    if (currentKwType === 'ko') return `LiuYuning ${currentKw}`;
    return `刘宇宁 ${currentKw}`;
  }
  return currentKw;
}

function selectKw(kw, type, zhOverride) {
  currentKw = kw;
  currentKwType = type;
  currentZh = zhOverride || null;

  document.querySelectorAll('.kw-btn').forEach(b =>
    b.classList.remove('selected-cn', 'selected-en', 'selected-ko'));
  const btn = document.querySelector(`.kw-btn[data-kw="${CSS.escape(kw)}"]`);
  if (btn) btn.classList.add(`selected-${type}`);

  const skdKw = document.getElementById('skdKw');
  const skdArrow = document.getElementById('skdArrow');
  const skdZh = document.getElementById('skdZh');
  skdKw.textContent = kw;
  if (currentZh) {
    skdArrow.style.display = 'inline';
    skdZh.textContent = `중국 플랫폼: ${currentZh}`;
  } else if (type === 'cn') {
    skdArrow.style.display = 'none';
    skdZh.textContent = '';
  } else {
    skdArrow.style.display = 'none';
    skdZh.textContent = '';
  }

  const openBtn = document.getElementById('openAllBtn');
  openBtn.disabled = false;
  openBtn.textContent = `"${kw}" 검색 — 선택한 플랫폼 열기`;
  updateStatus();
}

function buildPlatforms(platforms, containerId) {
  const container = document.getElementById(containerId);
  platforms.forEach(p => {
    const btn = document.createElement('button');
    btn.className = 'platform-btn selected';
    btn.dataset.id = p.id;
    btn.innerHTML = `
      <div class="pb-dot" style="background:${p.color}"></div>
      <div>
        <div class="pb-name">${p.name}</div>
        <div class="pb-desc">${p.desc}</div>
      </div>`;
    btn.addEventListener('click', () => {
      if (selectedPlatforms.has(p.id)) {
        selectedPlatforms.delete(p.id);
        btn.classList.remove('selected');
      } else {
        selectedPlatforms.add(p.id);
        btn.classList.add('selected');
      }
      updateStatus();
    });
    container.appendChild(btn);
  });
}

function updateStatus() {
  const bar = document.getElementById('statusBar');
  if (!currentKw) { bar.textContent = ''; return; }
  bar.textContent = `플랫폼 ${selectedPlatforms.size}개 선택됨`;
}

document.querySelectorAll('.kw-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    selectKw(btn.dataset.kw, btn.dataset.type, null);
    document.getElementById('customInput').value = '';
    document.getElementById('translateHint').textContent = '';
  });
});

document.getElementById('customInput').addEventListener('input', e => {
  const val = e.target.value.trim();
  const hint = document.getElementById('translateHint');
  if (!val) { hint.textContent = ''; return; }
  const zh = lookupZh(val);
  hint.textContent = zh
    ? `→ 중국 플랫폼에서 "${zh}"으로 검색됩니다`
    : '→ 사전에 없는 단어예요. 입력한 그대로 검색됩니다';
});

document.getElementById('customApplyBtn').addEventListener('click', () => {
  const val = document.getElementById('customInput').value.trim();
  if (!val) return;
  const zh = lookupZh(val);
  selectKw(val, 'ko', zh);
  document.querySelectorAll('.kw-btn').forEach(b =>
    b.classList.remove('selected-cn','selected-en','selected-ko'));
});

document.getElementById('customInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') document.getElementById('customApplyBtn').click();
});

document.getElementById('openAllBtn').addEventListener('click', () => {
  if (!currentKw) return;
  const allPlatforms = [...CN_PLATFORMS, ...GLOBAL_PLATFORMS];
  let count = 0;
  allPlatforms.forEach(p => {
    if (selectedPlatforms.has(p.id)) {
      window.open(p.url(resolveKw(p.id)), '_blank');
      count++;
    }
  });
  document.getElementById('statusBar').textContent = `${count}개 탭을 열었어요!`;
});

document.getElementById('selectAll').addEventListener('click', () => {
  [...CN_PLATFORMS, ...GLOBAL_PLATFORMS].forEach(p => {
    selectedPlatforms.add(p.id);
    document.querySelector(`[data-id="${p.id}"]`)?.classList.add('selected');
  });
  updateStatus();
});

document.getElementById('deselectAll').addEventListener('click', () => {
  selectedPlatforms.clear();
  document.querySelectorAll('.platform-btn').forEach(b => b.classList.remove('selected'));
  updateStatus();
});

buildPlatforms(CN_PLATFORMS, 'cnPlatforms');
buildPlatforms(GLOBAL_PLATFORMS, 'globalPlatforms');
