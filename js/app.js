let allWords = [];
let currentWord = null;
let currentList = [];
let currentIndex = 0;
let scheduler = null;
let audioPlayer = null;
let dictation = null;
let calendar = null;
let auth = null;

function initApp() {
  auth = new AuthManager();
  if (auth.isLoggedIn()) {
    enterApp();
  } else {
    showAuthPage();
  }
}

function showAuthPage() {
  document.getElementById('authPage').style.display = 'flex';
  document.getElementById('appContainer').style.display = 'none';
}

async function enterApp() {
  document.getElementById('authPage').style.display = 'none';
  document.getElementById('appContainer').style.display = 'block';
  document.getElementById('userDisplay').textContent = '欢迎，' + auth.currentUser;
  scheduler = new EbbinghausScheduler(auth.getProgressKey());
  audioPlayer = new AudioPlayer();
  dictation = new DictationModule();
  calendar = new CalendarModule();
  await loadWords();
  renderGradeFilter();
  showHomePage();
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  if (tab === 'login') {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.querySelectorAll('.auth-tab')[0].classList.add('active');
  } else {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.querySelectorAll('.auth-tab')[1].classList.add('active');
  }
  document.getElementById('loginError').textContent = '';
  document.getElementById('registerError').textContent = '';
}

function doLogin() {
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;
  const result = auth.login(username, password);
  if (result.ok) {
    enterApp();
  } else {
    document.getElementById('loginError').textContent = result.error;
  }
}

function doRegister() {
  const username = document.getElementById('regUsername').value;
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regPasswordConfirm').value;
  if (password !== confirm) {
    document.getElementById('registerError').textContent = '两次输入的密码不一致';
    return;
  }
  const result = auth.register(username, password);
  if (result.ok) {
    enterApp();
  } else {
    document.getElementById('registerError').textContent = result.error;
  }
}

function doLogout() {
  auth.logout();
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('regUsername').value = '';
  document.getElementById('regPassword').value = '';
  document.getElementById('regPasswordConfirm').value = '';
  document.getElementById('loginError').textContent = '';
  document.getElementById('registerError').textContent = '';
  showAuthPage();
}

async function init() {
  scheduler = new EbbinghausScheduler(auth ? auth.getProgressKey() : 'learningProgress');
  audioPlayer = new AudioPlayer();
  dictation = new DictationModule();
  calendar = new CalendarModule();
  await loadWords();
  renderGradeFilter();
  showHomePage();
}

async function loadWords() {
  const response = await fetch('data/words.json');
  allWords = await response.json();
}

function renderGradeFilter() {
  const grades = [...new Set(allWords.map(w => w.grade))];
  const filterDiv = document.getElementById('gradeFilter');
  filterDiv.innerHTML = '<button onclick="filterByGrade(null)">全部</button>';
  grades.forEach(grade => {
    filterDiv.innerHTML += `<button onclick="filterByGrade('${grade}')">${grade}</button>`;
  });
}

function filterByGrade(grade) {
  const filtered = grade ? allWords.filter(w => w.grade === grade) : allWords;
  currentList = filtered;
  renderWordList(filtered);
}

function renderWordList(words) {
  const listDiv = document.getElementById('wordList');
  listDiv.innerHTML = words.map(w => `
    <div class="word-item" onclick="showWordDetail(${w.id})">
      <span class="russian">${w.word}</span>
      <span class="chinese">${w.meaning}</span>
    </div>
  `).join('');
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function showWordDetail(wordId) {
  currentList = shuffleArray(currentList);
  currentWord = currentList.find(w => w.id === wordId);
  currentIndex = currentList.findIndex(w => w.id === wordId);
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('studyPage').style.display = 'block';
  renderWordDetail();
}

function showNextWord() {
  if (currentList.length === 0) return;
  currentIndex = (currentIndex + 1) % currentList.length;
  currentWord = currentList[currentIndex];
  renderWordDetail();
}

function renderWordDetail(showChinese) {
  const reveal = showChinese === true;

  const examplesHtml = currentWord.examples && currentWord.examples.length > 0 
    ? `<div class="examples">
        <h3>例句</h3>
        ${currentWord.examples.map(ex => `
          <div class="example-item">
            <p class="russian-text">${ex.russian}</p>
            <p class="chinese-text" style="${reveal ? '' : 'filter:blur(8px);user-select:none;'}">${ex.chinese}</p>
          </div>
        `).join('')}
      </div>`
    : '';

  const collocationsHtml = currentWord.collocations && currentWord.collocations.length > 0
    ? `<div class="collocations">
        <h3>常见搭配</h3>
        <ul>
          ${currentWord.collocations.map(col => `<li>${col}</li>`).join('')}
        </ul>
      </div>`
    : '';

  document.getElementById('wordDisplay').innerHTML = `
    <h2>${currentWord.word} 
      <button class="audio-btn" onclick="playAudio()">🔊 发音</button>
    </h2>
    <p class="meaning" style="${reveal ? '' : 'filter:blur(8px);user-select:none;'}">${currentWord.meaning}</p>

    ${examplesHtml}
    ${collocationsHtml}
  `;
}

function showHomePage() {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('homePage').style.display = 'block';
  filterByGrade(null);
}

function showReviewPage() {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('reviewPage').style.display = 'block';
  const dueWords = scheduler.getDueWords(allWords);
  renderReviewList(dueWords);
}

function renderReviewList(words) {
  currentList = words;
  const listDiv = document.getElementById('reviewList');
  if (words.length === 0) {
    listDiv.innerHTML = '<p>今天没有需要复习的单词！</p>';
    return;
  }
  listDiv.innerHTML = words.map(w => `
    <div class="word-item" onclick="showWordDetail(${w.id})">
      <span class="russian">${w.word}</span>
      <span class="chinese">${w.meaning}</span>
    </div>
  `).join('');
}

function showCalendarPage() {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('calendarPage').style.display = 'block';
  calendar.renderCalendar();
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:10px 24px;border-radius:8px;font-size:15px;z-index:9999;opacity:0;transition:opacity 0.3s;pointer-events:none;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 1500);
}

function markKnown() {
  scheduler.markReviewed(currentWord.id, true);
  showToast('已标记为认识 ✓');
  showNextWord();
}

function markUnknown() {
  scheduler.markReviewed(currentWord.id, false);
  showToast('已标记为不认识，将增加复习');
  renderWordDetail(true);
}

function addToReview() {
  scheduler.addWord(currentWord.id);
  showToast('已加入复习计划 ✓');
  showNextWord();
}

function backToList() {
  showHomePage();
}

function playAudio() {
  if (currentWord && audioPlayer) {
    audioPlayer.speak(currentWord.word);
  }
}

function showDictationPage() {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('dictationPage').style.display = 'block';
  document.getElementById('dictationContent').innerHTML = '<p>点击"开始听写"开始测试</p>';
}

function startDictation() {
  dictation.start(allWords, 10);
}

function stopDictation() {
  dictation.stop();
  document.getElementById('dictationContent').innerHTML = '<p>听写已停止</p>';
}
