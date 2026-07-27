const fs = require('fs');
const path = require('path');

// SQLite 설치 불가 환경(Windows Native Build 실패)을 위한 JSON 파일 기반 임시 Mock DB
const isVercel = !!process.env.VERCEL;
// Vercel(서버리스) 환경은 읽기 전용이므로 /tmp 폴더를 사용
const dbPath = isVercel 
    ? path.join('/tmp', 'shop_db.json') 
    : path.resolve(__dirname, 'shop_db.json');

// JSON DB 초기화
if (!fs.existsSync(dbPath)) {
    if (isVercel && fs.existsSync(path.resolve(__dirname, 'shop_db.json'))) {
        // Vercel 배포 시 원본 데이터를 임시 폴더로 복사 (권한 문제 방지를 위해 read/write 사용)
        const initialData = fs.readFileSync(path.resolve(__dirname, 'shop_db.json'), 'utf8');
        fs.writeFileSync(dbPath, initialData);
    } else {
        fs.writeFileSync(dbPath, JSON.stringify([]));
    }
}

// better-sqlite3 의 API(prepare, run, all)를 동일하게 모방하여 server.js 수정 없이 동작하게 함
const db = {
    prepare: (query) => {
        const isDelete = query.toUpperCase().startsWith('DELETE');
        
        return {
            run: (...args) => {
                let users = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
                
                if (isDelete) {
                    const initialLength = users.length;
                    const idsToDelete = args.map(String);
                    users = users.filter(u => !idsToDelete.includes(String(u.user_id)));
                    const changes = initialLength - users.length;
                    fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));
                    return { changes };
                } else {
                    const [email, password] = args;
                    // UNIQUE 제약조건 모방
                    if (users.find(u => u.email === email)) {
                        throw new Error('UNIQUE constraint failed');
                    }
                    const nextId = users.length > 0 ? Math.max(...users.map(u => u.user_id)) + 1 : 1;
                    const newUser = {
                        user_id: nextId,
                        email,
                        password,
                        // 실제 SQLite의 DATETIME DEFAULT CURRENT_TIMESTAMP 형태와 유사하게 저장
                        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
                    };
                    users.push(newUser);
                    fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));
                    return { lastInsertRowid: nextId };
                }
            },
            all: () => {
                let users = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
                // 최신 가입자 순 정렬
                return [...users].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            }
        };
    }
};

console.log('[성공] 임시 데이터베이스(JSON Mock DB) 구동 성공: SQLite 설치 문제 우회 완료');

module.exports = db;
