const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.resolve(__dirname, 'shop_db.sqlite');
// 데이터베이스 인스턴스 생성 (없으면 자동 생성됨)
const db = new Database(dbPath, { verbose: console.log });

console.log('✅ 데이터베이스(better-sqlite3) 연결 성공:', dbPath);

// 테이블 생성 스크립트 실행 (DDL)
// PRD 요구사항: user_id (PK, Auto Increment), email (UNIQUE), password (NOT NULL), created_at (DEFAULT CURRENT_TIMESTAMP)
const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`;

// exec: 결과를 반환하지 않는 쿼리 실행
db.exec(createTableQuery);
console.log('✅ users 테이블 준비 완료 (생성됨 혹은 이미 존재함)');

module.exports = db;
