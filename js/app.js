let allWords = [];
let currentWord = null;
let scheduler = null;
let audioPlayer = null;
let dictation = null;
let calendar = null;

async function init() {
  scheduler = new EbbinghausScheduler();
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

function showWordDetail(wordId) {
  currentWord = allWords.find(w => w.id === wordId);
  document.getElementById('homePage').style.display = 'none';
  document.getElementById('studyPage').style.display = 'block';
  renderWordDetail();
}

function renderWordDetail() {
  const examplesHtml = currentWord.examples && currentWord.examples.length > 0 
    ? `<div class="examples">
        <h3>例句</h3>
        ${currentWord.examples.map(ex => `
          <div class="example-item">
            <p class="russian-text">${ex.russian}</p>
            <p class="chinese-text">${ex.chinese}</p>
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
      <button class="audio-btn" onclick="playAudio()">🔊</button>
    </h2>
    <p class="meaning">${currentWord.meaning}</p>
    <p class="grade">年级: ${currentWord.grade}</p>
    ${currentWord.lesson ? `<p>课程: ${currentWord.lesson}</p>` : ''}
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

function markKnown() {
  scheduler.markReviewed(currentWord.id, true);
  alert('已标记为认识！');
}

function markUnknown() {
  scheduler.markReviewed(currentWord.id, false);
  alert('已标记为不认识，将增加复习次数');
}

function addToReview() {
  scheduler.addWord(currentWord.id);
  alert('已加入复习计划！');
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
