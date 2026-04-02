class DictationModule {
  constructor() {
    this.currentWords = [];
    this.currentIndex = 0;
    this.answers = [];
    this.isActive = false;
  }

  start(words, count = 10) {
    this.currentWords = this.selectRandomWords(words, count);
    this.currentIndex = 0;
    this.answers = [];
    this.isActive = true;
    this.renderQuestion();
  }

  selectRandomWords(words, count) {
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  renderQuestion() {
    if (this.currentIndex >= this.currentWords.length) {
      this.showResults();
      return;
    }

    const word = this.currentWords[this.currentIndex];
    const content = document.getElementById('dictationContent');
    
    content.innerHTML = `
      <div class="dictation-question">
        <div class="question-number">第 ${this.currentIndex + 1} / ${this.currentWords.length} 题</div>
        <button class="play-audio-btn" onclick="dictation.playCurrentWord()">🔊 播放发音</button>
        <input type="text" id="dictationInput" class="dictation-input" placeholder="请输入汉语">
        <button onclick="dictation.submitAnswer()">提交</button>
      </div>
    `;
    
    document.getElementById('dictationInput').focus();
    this.playCurrentWord();
  }

  playCurrentWord() {
    const word = this.currentWords[this.currentIndex];
    if (audioPlayer) {
      audioPlayer.speak(word.word);
    }
  }

  submitAnswer() {
    const input = document.getElementById('dictationInput');
    const userAnswer = input.value.trim();
    const word = this.currentWords[this.currentIndex];
    const meanings = word.meaning.replace(/[；;，,]/g, '|').split('|').map(s => s.trim()).filter(Boolean);
    const isCorrect = meanings.some(m => userAnswer === m) || userAnswer === word.meaning;
    
    this.answers.push({
      word: word,
      userAnswer: userAnswer,
      correct: isCorrect
    });
    
    this.currentIndex++;
    this.renderQuestion();
  }

  showResults() {
    this.isActive = false;
    const correct = this.answers.filter(a => a.correct).length;
    const total = this.answers.length;
    const score = Math.round((correct / total) * 100);
    
    let html = `
      <div class="dictation-score">
        <h3>听写完成！</h3>
        <div class="score-display">得分: ${score}分</div>
        <div class="score-detail">正确: ${correct} / ${total}</div>
      </div>
      <div class="answer-list">
    `;
    
    this.answers.forEach((answer, index) => {
      const statusClass = answer.correct ? 'correct' : 'wrong';
      html += `
        <div class="answer-item ${statusClass}">
          <div class="answer-number">${index + 1}.</div>
          <div class="answer-content">
            <div class="answer-meaning">${answer.word.word}</div>
            <div class="answer-correct">正确答案: ${answer.word.meaning}</div>
            <div class="answer-user">你的答案: ${answer.userAnswer || '(未作答)'}</div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    document.getElementById('dictationContent').innerHTML = html;
  }

  stop() {
    this.isActive = false;
    this.currentWords = [];
    this.currentIndex = 0;
    this.answers = [];
  }
}

