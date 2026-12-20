# 🎯 Study Focus Timer

A clean, dependency-free Pomodoro timer for students — built with vanilla **HTML, CSS, and JavaScript**. No build step, no sign-up, works offline.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

## ✨ Features

- 🍅 **Pomodoro modes** — 25 min focus, 5 min short break, 15 min long break (auto-suggested every 4 sessions)
- ⭕ **Animated progress ring** with a live countdown in the browser tab title
- 📋 **Session task list** — add, complete, and delete tasks
- 📊 **Daily stats** — sessions completed and total focus minutes, saved in `localStorage`
- 🔔 **Completion chime** using the Web Audio API (no audio files needed)
- ⌨️ **Keyboard shortcut** — press `Space` to start/pause
- 📱 Responsive dark UI that works on phone and desktop

## 🚀 Getting Started

Just open `index.html` in your browser — that's it.

Or serve it locally:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## 🛠️ How It Works

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Dark theme, progress ring, responsive layout |
| `app.js` | Timer engine (drift-proof, based on end timestamps), task list, `localStorage` persistence |

The timer calculates remaining time from a target end timestamp instead of decrementing a counter, so it stays accurate even if the tab is throttled in the background.

## 🔮 Roadmap

- [ ] Custom focus/break durations
- [ ] Weekly focus chart
- [ ] Desktop notifications when a session ends

## 👤 Author

**Adarsh Kumar** — [GitHub](https://github.com/adarshkummarfr) · [LinkedIn](https://www.linkedin.com/in/adarsh-kumar-1b7a11342/)
