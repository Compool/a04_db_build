const express = require('express');
const path = require('path');
const db = require('../database'); // better-sqlite3 DB 연결 객체

const app = express();
const PORT = process.env.PORT || 3001;

// 미들웨어 설정
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS 허용 (Live Server나 file:// 에서 접근 시 통신 오류 방지)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// 프론트엔드 정적 파일 서빙
app.use(express.static(path.join(__dirname, '../public')));

// 회원가입 API (DML INSERT)
app.post(['/api/register', '/register'], (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: '이메일과 비밀번호를 모두 입력해주세요.' });
    }

    try {
        const stmt = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)');
        const info = stmt.run(email, password);
        
        res.status(201).json({ 
            message: '회원가입이 완료되었습니다.',
            user_id: info.lastInsertRowid
        });
    } catch (err) {
        // UNIQUE 제약조건 위반 처리
        if (err && err.message && err.message.includes('UNIQUE constraint failed')) {
            return res.status(409).json({ error: '이미 사용 중인 이메일입니다.' });
        }
        console.error('Database Error:', err ? err.message : err);
        res.status(500).json({ error: '데이터베이스 오류가 발생했습니다.' });
    }
});

// 회원 목록 조회 API (DML SELECT)
app.get(['/api/users', '/users'], (req, res) => {
    try {
        const stmt = db.prepare('SELECT user_id, email, created_at FROM users ORDER BY created_at DESC');
        const rows = stmt.all();
        res.json(rows);
    } catch (err) {
        console.error('Database Error:', err.message);
        res.status(500).json({ error: '회원 목록을 불러오는데 실패했습니다.' });
    }
});

// 선택 회원 삭제 API (DML DELETE)
app.delete(['/api/users', '/users'], (req, res) => {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({ error: '삭제할 회원을 선택해주세요.' });
    }

    try {
        const placeholders = ids.map(() => '?').join(',');
        const stmt = db.prepare(`DELETE FROM users WHERE user_id IN (${placeholders})`);
        const info = stmt.run(...ids);
        
        res.json({ message: `${info.changes}명의 회원이 삭제되었습니다.` });
    } catch (err) {
        console.error('Database Error:', err.message);
        res.status(500).json({ error: '회원 삭제에 실패했습니다.' });
    }
});

// Vercel 환경이 아닐 때만 listen
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`[시작] 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
    });
}

// 404 Fallback (HTML 대신 JSON 반환)
app.use((req, res) => {
    console.log('[404] Route not found:', req.url);
    res.status(404).json({ error: `요청하신 API 경로(${req.url})를 찾을 수 없습니다.` });
});

// 전역 에러 핸들러 (HTML 대신 JSON 반환)
app.use((err, req, res, next) => {
    console.error('[500] Server Error:', err);
    res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
});

// Vercel 서버리스 함수를 위한 내보내기
module.exports = app;
