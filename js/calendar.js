class CalendarModule {
  constructor() {
    this.currentMonth = new Date();
    this.selectedDate = null;
  }

  renderCalendar() {
    const calendarData = scheduler.getCalendarData();
    const stats = this.getStatistics();
    
    const html = `
      <div class="calendar-header">
        <button onclick="calendar.previousMonth()">◀</button>
        <h3>${this.currentMonth.getFullYear()}年 ${this.currentMonth.getMonth() + 1}月</h3>
        <button onclick="calendar.nextMonth()">▶</button>
      </div>
      <div class="calendar-stats">
        <div class="stat-item">
          <div class="stat-value">${stats.totalLearned}</div>
          <div class="stat-label">已学单词</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${stats.todayReview}</div>
          <div class="stat-label">今日复习</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${stats.streak}</div>
          <div class="stat-label">连续天数</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">${stats.mastered}</div>
          <div class="stat-label">已掌握</div>
        </div>
      </div>
      ${this.renderMonthView(calendarData)}
      <div id="dateDetail" class="date-detail"></div>
    `;
    
    document.getElementById('calendar').innerHTML = html;
  }

  renderMonthView(calendarData) {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay();
    
    let html = '<div class="calendar-weekdays">';
    ['日', '一', '二', '三', '四', '五', '六'].forEach(day => {
      html += `<div class="weekday">${day}</div>`;
    });
    html += '</div><div class="calendar-days">';
    
    for (let i = 0; i < startWeekday; i++) {
      html += '<div class="calendar-day empty"></div>';
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split('T')[0];
      const count = calendarData[dateStr] ? calendarData[dateStr].length : 0;
      const isToday = dateStr === today;
      
      html += `
        <div class="calendar-day ${count > 0 ? 'has-words' : ''} ${isToday ? 'today' : ''}" 
             onclick="calendar.showDateDetail('${dateStr}')">
          <div class="day-number">${day}</div>
          ${count > 0 ? `<div class="day-count">${count}</div>` : ''}
        </div>
      `;
    }
    
    html += '</div>';
    return html;
  }

  getStatistics() {
    const progress = scheduler.progress;
    const today = new Date().toISOString().split('T')[0];
    
    const totalLearned = Object.keys(progress).length;
    const todayReview = Object.values(progress).filter(p => p.nextReviewDate === today).length;
    const mastered = Object.values(progress).filter(p => p.mastered).length;
    
    const streak = this.calculateStreak();
    
    return { totalLearned, todayReview, mastered, streak };
  }

  calculateStreak() {
    const progress = scheduler.progress;
    const dates = Object.values(progress).map(p => p.lastReviewDate).sort();
    
    if (dates.length === 0) return 0;
    
    let streak = 1;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const hasActivity = dates.includes(dateStr);
      if (hasActivity && i > 0) {
        streak++;
      } else if (!hasActivity && i > 0) {
        break;
      }
    }
    
    return streak;
  }

  showDateDetail(dateStr) {
    this.selectedDate = dateStr;
    const calendarData = scheduler.getCalendarData();
    const wordIds = calendarData[dateStr] || [];
    
    if (wordIds.length === 0) {
      document.getElementById('dateDetail').innerHTML = '<p class="no-data">该日期没有复习计划</p>';
      return;
    }
    
    const words = wordIds.map(id => allWords.find(w => w.id === id)).filter(w => w);
    
    let html = `
      <h4>${dateStr} 的复习计划 (${words.length}个单词)</h4>
      <div class="date-word-list">
    `;
    
    words.forEach(word => {
      const progress = scheduler.progress[word.id];
      html += `
        <div class="date-word-item">
          <span class="word-russian">${word.word}</span>
          <span class="word-meaning">${word.meaning}</span>
          <span class="word-status">复习${progress.reviewCount}次</span>
        </div>
      `;
    });
    
    html += '</div>';
    document.getElementById('dateDetail').innerHTML = html;
  }

  previousMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
    this.renderCalendar();
  }

  nextMonth() {
    this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
    this.renderCalendar();
  }
}

