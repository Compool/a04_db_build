# 강의 실습 PRD (Product Requirements Document)

## 1. 개요 (Overview)
- **모듈명:** DB 구축
- **교육 주제:** 데이터베이스 스키마 설계
- **핵심 학습 내용:** SQLite 또는 MySQL을 활용하여 회원 정보 저장용 데이터베이스 구축하기
- **목적:** 설계된 회원 관리 스키마를 바탕으로 실제 RDBMS 환경(SQLite 또는 MySQL)에 데이터베이스와 테이블을 직접 생성하고, 데이터를 저장해보며 데이터베이스 물리적 구축에 대한 실무 역량을 기릅니다.

## 2. 대상 및 선수 지식 (Target Audience & Prerequisites)
- **대상:** 백엔드 입문자, 초보 개발자, 데이터베이스 실무 적용을 원하는 수강생
- **선수 지식:** 관계형 데이터베이스의 기본 개념(테이블, 컬럼, 제약조건) 이해 및 데이터베이스 스키마 설계 이론 수강 완료자.

## 3. 학습 목표 (Learning Objectives)
1. 실습 환경에 맞는 RDBMS(SQLite 또는 MySQL)에 접속하고 데이터베이스를 생성할 수 있다.
2. DDL(Data Definition Language) 쿼리를 활용하여 설계된 스키마 구조에 맞게 테이블을 생성할 수 있다.
3. DBMS 환경에 알맞은 데이터 타입과 필수 제약조건(Primary Key, Not Null, Unique 등)을 적용할 수 있다.
4. DML(Data Manipulation Language) 쿼리를 작성하여 생성된 테이블에 테스트 데이터를 삽입하고 조회할 수 있다.

## 4. 실습 요구사항 (Functional Requirements for the Exercise)

### 4.1. 실습 시나리오
> "수강생은 새롭게 런칭하는 **'온라인 쇼핑몰'**의 백엔드 개발자 역할을 맡고 있습니다. 지난 시간에 기획한 **'회원 관리 시스템'** 스키마를 바탕으로, 서비스가 실제로 작동할 수 있도록 물리적인 데이터베이스를 구축하고 회원 정보를 담을 그릇(테이블)을 만들어야 합니다."

### 4.2. 핵심 기능 요구사항 (설계 대상)
- **DB 준비:** 실습용 데이터베이스(예: `shop_db`) 공간 마련
- **테이블 생성 (DDL):** 요구사항을 충족하는 `users` 테이블 정의
- **데이터 제약조건 적용:**
  - `user_id`: 고유 식별자(PK), 자동 증가 속성 부여
  - `email`: 계정 로그인 용도이므로 중복 불가(UNIQUE) 설정
  - `password`: 필수값(NOT NULL) 지정 (암호화된 문자열 길이 고려)
  - `created_at`: 회원가입 시각 기본값(DEFAULT CURRENT_TIMESTAMP) 적용
- **데이터 처리 (DML):** 테이블에 최소 3건의 샘플 회원 데이터를 입력하고 정상적으로 읽어오기

### 4.3. 실습 단계별 태스크 (Task Breakdown)
- **Step 1: 데이터베이스 환경 설정 및 접속 (10분)**
  - SQLite/MySQL 클라이언트(DB DB Browser for SQLite, DBeaver, MySQL Workbench 등)를 사용해 접속
  - 새로운 실습용 데이터베이스 생성 및 선택
- **Step 2: 테이블 생성용 DDL 스크립트 작성 및 실행 (20분)**
  - `CREATE TABLE users` 구문 작성
  - 설계된 속성에 맞게 컬럼명, 데이터 타입(`VARCHAR`, `INT`, `DATETIME` 등) 매핑
  - PK, UNIQUE, NOT NULL 등의 제약조건 추가
  - 작성한 스크립트 실행 후 `SHOW TABLES` 또는 테이블 구조 확인 메뉴를 통해 생성 여부 확인
- **Step 3: 테스트 데이터 삽입(INSERT) 스크립트 작성 (10분)**
  - `INSERT INTO users` 문을 활용해 가상의 가입자 데이터 3건 이상 삽입
  - 에러 발생 시 트러블슈팅(예: 이메일 중복 시도, 필수값 누락 시도) 진행
- **Step 4: 데이터 검증(SELECT) (10분)**
  - `SELECT * FROM users` 명령어로 삽입된 데이터가 올바르게 조회되는지 확인
  - 날짜 데이터 및 다국어(이름) 처리 확인

## 5. 비기능적 요구사항 및 가이드라인 (Non-Functional Guidelines)
- **DBMS 선택:** 수강생 환경에 따라 경량화된 SQLite 또는 실무 환경에 가까운 MySQL 중 하나를 선택하여 진행합니다. 
- **표준화:** 가능한 한 표준 SQL 구문을 사용하되, 자동 증가 속성과 같이 DBMS별로 상이한 문법(`AUTO_INCREMENT` vs `AUTOINCREMENT`)은 주석으로 차이점을 명시합니다.
- **버전 관리:** 실습 과정에서 작성된 모든 SQL 쿼리는 `init_db.sql` 과 같은 파일 형태로 저장해 추후 재사용 및 리뷰가 가능하게 합니다.

## 6. 산출물 (Deliverables)
- **[수강생 산출물]** 테이블 생성 및 데이터 입력이 포함된 SQL 스크립트 파일 (`.sql`)
- **[수강생 산출물]** DBeaver 등 DB 클라이언트에서 실행한 테이블 구조 및 데이터 조회 결과 화면 스크린샷
- **[강사 제공 자료]** 모범 답안 DDL/DML SQL 파일(SQLite용, MySQL용 분리 제공)

## 7. 평가 및 피드백 기준 (Success Metrics)
- `CREATE TABLE` 문법 오류 없이 데이터베이스 내에 테이블이 정상적으로 생성되었는가?
- 기획 단계에서 요구된 데이터 타입과 무결성 제약조건(기본키, Unique, Not Null)이 올바르게 물리적 스키마에 구현되었는가?
- INSERT 쿼리를 통해 제약조건 위배 없이 데이터 삽입이 성공했으며, 의도한 형태(예: 날짜 포맷)로 데이터가 저장되었는가?
