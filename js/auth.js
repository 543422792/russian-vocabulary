class AuthManager {
  constructor() {
    this.currentUser = null;
    this.loadSession();
  }

  getUsers() {
    const data = localStorage.getItem('rv_users');
    return data ? JSON.parse(data) : {};
  }

  saveUsers(users) {
    localStorage.setItem('rv_users', JSON.stringify(users));
  }

  register(username, password) {
    username = (username || '').trim();
    password = (password || '').trim();
    if (!username) return { ok: false, error: '用户名不能为空' };
    if (username.length < 2) return { ok: false, error: '用户名至少2个字符' };
    if (!password) return { ok: false, error: '密码不能为空' };
    if (password.length < 4) return { ok: false, error: '密码至少4个字符' };

    const users = this.getUsers();
    if (users[username]) return { ok: false, error: '该用户名已被注册' };

    users[username] = {
      password: this._hash(password),
      createdAt: new Date().toISOString()
    };
    this.saveUsers(users);
    this._setSession(username);
    return { ok: true };
  }

  login(username, password) {
    username = (username || '').trim();
    password = (password || '').trim();
    if (!username) return { ok: false, error: '请输入用户名' };
    if (!password) return { ok: false, error: '请输入密码' };

    const users = this.getUsers();
    const user = users[username];
    if (!user) return { ok: false, error: '用户不存在' };
    if (user.password !== this._hash(password)) return { ok: false, error: '密码错误' };

    this._setSession(username);
    return { ok: true };
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('rv_session');
  }

  isLoggedIn() {
    return !!this.currentUser;
  }

  loadSession() {
    const session = localStorage.getItem('rv_session');
    if (session) {
      const users = this.getUsers();
      if (users[session]) {
        this.currentUser = session;
      } else {
        localStorage.removeItem('rv_session');
      }
    }
  }

  _setSession(username) {
    this.currentUser = username;
    localStorage.setItem('rv_session', username);
  }

  _hash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return 'h_' + Math.abs(hash).toString(36);
  }

  getProgressKey() {
    return this.currentUser ? `learningProgress_${this.currentUser}` : 'learningProgress';
  }
}
