# 인사평정 시스템

Next.js + Prisma + PostgreSQL 기반 인사평정 웹 앱입니다.

## 사전 요구

- Node.js 20+
- PostgreSQL 16 — **Docker Desktop** 또는 **Windows에 PostgreSQL 직접 설치** (둘 중 하나)

## 로컬 실행

### A) Docker Desktop 사용 (권장)

[Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) 설치 후 **터미널을 다시 연다.**

`docker`를 인식하지 못하면 → Docker Desktop이 설치·실행 중인지, PATH에 `C:\Program Files\Docker\Docker\resources\bin` 등이 들어갔는지 확인.

```powershell
# 1. DB
docker compose up -d

# 2. 환경 변수
Copy-Item .env.example .env

# 3. 의존성·DB
npm install
npm run db:push
npm run db:seed

# 4. 개발 서버
npm run dev
```

[http://localhost:3000](http://localhost:3000)

### B) Docker 없이 — PostgreSQL만 설치

PowerShell에서 `docker`가 **인식되지 않을 때** (지금과 같은 오류) 이 경로를 쓴다.

1. PostgreSQL 16 설치 (예: [공식 설치 프로그램](https://www.postgresql.org/download/windows/) 또는 `winget install PostgreSQL.PostgreSQL.16`)
2. pgAdmin 또는 `psql`로 DB·사용자 생성 (`.env.example`과 맞춤):

```sql
CREATE USER pe_user WITH PASSWORD 'pe_password';
CREATE DATABASE personnel_evaluation OWNER pe_user;
```

1. `.env`의 `DATABASE_URL`이 위 계정·DB를 가리키는지 확인 (기본값 그대로면 됨).

```powershell
Copy-Item .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

> 로컬에 이미 다른 Postgres가 5432를 쓰고 있으면 포트·비밀번호만 `.env`에서 맞춘다.

## 데모 계정


| 이메일                                         | 역할           | 비밀번호     |
| ------------------------------------------- | ------------ | -------- |
| [admin@demo.local](mailto:admin@demo.local) | SYSTEM_ADMIN | demo1234 |
| [eval1@demo.local](mailto:eval1@demo.local) | 1·2차 평정자     | demo1234 |
| [mgr1@demo.local](mailto:mgr1@demo.local)   | ORG_MANAGER  | demo1234 |


## 스크립트


| 명령                  | 설명            |
| ------------------- | ------------- |
| `npm run dev`       | 개발 서버         |
| `npm run db:push`   | 스키마 반영        |
| `npm run db:seed`   | 시드 (피평정자 30명) |
| `npm run db:studio` | Prisma Studio |


## 문서

- PRD: `docs/requirements/personnel-evaluation-prd.md`
- API: `docs/api/api-contract-mvp.md`
- 디자인(Stitch): `docs/design/stitch/`

## 배포

Railway(앱)는 ADR-0002 참고. DB는 기본 **로컬 Docker**만 사용합니다.