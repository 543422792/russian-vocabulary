// 艾宾浩斯记忆曲线复习间隔（天数）
const REVIEW_INTERVALS = [1, 2, 4, 7, 15, 30];

class EbbinghausScheduler {
  constructor(storageKey) {
    this.storageKey = storageKey || 'learningProgress';
    this.loadProgress();
  }

  setStorageKey(key) {
    this.storageKey = key;
    this.loadProgress();
  }

  loadProgress() {
    const saved = localStorage.getItem(this.storageKey);
    this.progress = saved ? JSON.parse(saved) : {};
  }

  saveProgress() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.progress));
  }

  addWord(wordId) {
    if (!this.progress[wordId]) {
      this.progress[wordId] = {
        reviewCount: 0,
        lastReviewDate: new Date().toISOString().split('T')[0],
        nextReviewDate: this.calculateNextReview(0),
        mastered: false
      };
      this.saveProgress();
    }
  }

  calculateNextReview(reviewCount) {
    const today = new Date();
    const interval = REVIEW_INTERVALS[Math.min(reviewCount, REVIEW_INTERVALS.length - 1)];
    today.setDate(today.getDate() + interval);
    return today.toISOString().split('T')[0];
  }

  markReviewed(wordId, correct) {
    if (!this.progress[wordId]) {
      this.addWord(wordId);
    }

    const word = this.progress[wordId];
    if (correct) {
      word.reviewCount++;
      word.lastReviewDate = new Date().toISOString().split('T')[0];
      word.nextReviewDate = this.calculateNextReview(word.reviewCount);
      
      if (word.reviewCount >= REVIEW_INTERVALS.length) {
        word.mastered = true;
      }
    } else {
      word.reviewCount = Math.max(0, word.reviewCount - 1);
      word.nextReviewDate = this.calculateNextReview(word.reviewCount);
    }

    this.saveProgress();
  }

  getDueWords(allWords) {
    const today = new Date().toISOString().split('T')[0];
    return allWords.filter(word => {
      const progress = this.progress[word.id];
      if (!progress) return false;
      return progress.nextReviewDate <= today && !progress.mastered;
    });
  }

  getCalendarData() {
    const calendar = {};
    for (const [wordId, data] of Object.entries(this.progress)) {
      const date = data.nextReviewDate;
      if (!calendar[date]) {
        calendar[date] = [];
      }
      calendar[date].push(parseInt(wordId));
    }
    return calendar;
  }
}
