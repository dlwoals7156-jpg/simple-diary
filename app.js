const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정 (JSON 및 Form 데이터 파싱, 정적 파일 제공)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// SQLite 데이터베이스 초기화
const db = new sqlite3.Database('./diary.db', (err) => {
    if (err) console.error('DB 연결 실패:', err.message);
    else console.log('SQLite DB 연결 성공');
});

// diaries 테이블 생성 (번호, 날짜, 감정, 내용)
db.run(`CREATE TABLE IF NOT EXISTS diaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    mood TEXT NOT NULL,
    content TEXT NOT NULL
)`);

// 1. 일기 목록 조회 (Read)
app.get('/api/diaries', (req, res) => {
    db.all('SELECT * FROM diaries ORDER BY date DESC', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// 2. 일기 작성 및 저장 (Create)
app.post('/api/diaries', (req, res) => {
    const { date, mood, content } = req.body;
    if (!date || !mood || !content) {
        return res.status(400).json({ error: '모든 필드를 입력해주세요.' });
    }

    db.run('INSERT INTO diaries (date, mood, content) VALUES (?, ?, ?)', [date, mood, content], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).redirect('/'); // 작성 후 메인 페이지로 리다이렉트
    });
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`서버 구동 중: http://localhost:${PORT}`);
});
