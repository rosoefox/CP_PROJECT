# 🐄 축산 케어 (CP_PROJECT)

농가에서 가축 한 마리 한 마리의 **체온 · 사료 섭취량 · 체중**을 기록하면, 평소와 다른 변화(이상 징후)를 바로 알려 주는 웹서비스입니다.

- **바로 써 보기:** http://s.jedutools.io:22205
- **시연 영상:** https://youtu.be/UBVer7d1Fw8 (1분 20초, 로그인 → 개체 등록 → 이상 징후 알림 → 다른 계정 접근 거절까지)
- **만든 목적:** 초급프로젝트 Term Project (React + Firebase + JCloud 배포, 디자인 패턴 8종 이상 적용)

> 테스트용 계정은 저장소에 적지 않았습니다. 과제 제출란(LMS)을 확인해 주세요.
> 직접 회원가입해서 편하게 써 보셔도 괜찮아요. 계정마다 데이터가 완전히 따로 저장됩니다.

---

## 목차
1. [어떤 서비스인가요?](#1-어떤-서비스인가요)
2. [사용 방법](#2-사용-방법-처음-써-보는-분께)
3. [이상 징후는 어떻게 판단하나요?](#3-이상-징후는-어떻게-판단하나요)
4. [사용한 기술](#4-사용한-기술)
5. [폴더 구조](#5-폴더-구조)
6. [설계: 디자인 패턴 10종](#6-설계-디자인-패턴-10종)
7. [내 컴퓨터에서 실행하기](#7-내-컴퓨터에서-실행하기)
8. [테스트](#8-테스트)
9. [CI (GitHub Actions)](#9-ci-github-actions)
10. [JCloud 배포](#10-jcloud-배포)
11. [데이터 구조와 접근 권한](#11-데이터-구조와-접근-권한-firestore-security-rules)
12. [자주 겪는 문제](#12-자주-겪는-문제)
13. [보안 주의사항](#13-보안-주의사항)

---

## 1. 어떤 서비스인가요?

가축의 병은 **열이 나거나, 사료를 덜 먹거나, 살이 빠지는 것**처럼 숫자로 먼저 드러나는 경우가 많습니다.
그런데 수첩이나 엑셀에 적어 두기만 하면 "어제보다, 지난주보다 얼마나 달라졌는지"를 매번 직접 계산해야 해서 놓치기 쉽습니다.

축산 케어는 기록을 저장하는 순간, 아래 두 가지와 비교해서 이상하면 바로 알려 줍니다.
- 그 **축종의 정상 범위** (예: 소의 정상 체온)
- 그 **개체의 지난 기록** (예: 최근 3번의 사료량 평균)

### 주요 기능

| 기능 | 설명 |
|---|---|
| 회원가입 · 로그인 | 이메일과 비밀번호로 가입합니다. 로그인하지 않으면 다른 화면에 들어갈 수 없습니다. |
| 대시보드 (첫 화면) | 기르는 가축 수와 축종별 마릿수를 보여 줍니다. **이상 징후가 있는 개체**(위험한 것부터)와 **오늘 아직 기록하지 않은 개체**도 보여 줍니다. |
| 개체 관리 | 가축을 등록하고(개체번호·축종·성별·출생일·이름·설명), 정보를 고치거나 지울 수 있습니다. |
| 정렬 | 최근 등록순 · 개체번호순 · 나이 많은 순 · 관리가 필요한 순 |
| 상태 관리 | 사육 중 → 치료 중 → 출하 / 폐사. 출하·폐사한 개체는 더 이상 고치거나 기록을 추가할 수 없습니다. |
| 건강 기록 | 날짜별로 체온·사료 섭취량·체중·메모를 적습니다. 같은 날짜에 두 번 적을 수 없습니다. |
| 이상 징후 알림 | 기록을 저장하면 바로 판정해서 화면 오른쪽 아래에 알림을 띄웁니다. |
| 밝게 / 어둡게 | 헤더의 🌙 / ☀️ 버튼으로 화면 테마를 바꿉니다. 선택은 기억됩니다. |

---

## 2. 사용 방법 (처음 써 보는 분께)

1. http://s.jedutools.io:22205 에 들어갑니다.
2. **회원가입**을 누르고 이름 · 이메일 · 비밀번호(6자 이상)를 적습니다. 이미 계정이 있으면 바로 로그인합니다.
3. 위쪽 메뉴의 **개체 목록**으로 가서 가축을 등록합니다.
   - 개체번호: 영어 · 숫자 · 하이픈(-)만, 20자 이내 (예: `KR-001`)
   - 축종: 한우·육우 / 젖소 / 돼지 / 닭·가금 / 염소·양 / 기타
4. 목록에서 개체를 누르면 **개체 상세 화면**이 열립니다. 여기서 오늘의 체온 · 사료량 · 체중을 기록합니다. 셋 중 하나만 적어도 됩니다.
5. 값이 이상하면 오른쪽 아래에 ⚠️ 알림이 뜨고, 대시보드의 **이상 징후 개체**에도 나타납니다.
   - 한번 해 보기: 한우를 등록하고 체온을 **41**로 기록해 보세요. "발열 의심" 알림이 뜹니다.
6. 아프면 상태를 **치료 중**으로 바꿉니다. 팔았거나 죽었으면 **출하 / 폐사**로 바꿉니다.

---

## 3. 이상 징후는 어떻게 판단하나요?

기록을 저장할 때 아래 세 가지를 검사합니다.

| 검사 | 기준 | 알림 수준 |
|---|---|---|
| 체온 | 축종별 정상 범위보다 **높으면** 발열 의심 | 🔴 위험 |
| 체온 | 축종별 정상 범위보다 **낮으면** 저체온 의심 | 🟡 주의 |
| 사료 섭취량 | **최근 3번 기록의 평균**보다 **30% 이상** 줄면 | 🟡 주의 |
| 체중 | **바로 전 기록**보다 **5% 이상** 줄면 (닭·가금은 **10%**) | 🟡 주의 |

**축종별 정상 체온 (직장 체온, 참고값)**

| 축종 | 정상 범위 |
|---|---|
| 한우·육우, 젖소 | 38.0 ~ 39.5 ℃ |
| 돼지 | 38.0 ~ 40.0 ℃ |
| 닭·가금 | 40.5 ~ 42.0 ℃ |
| 염소·양 | 38.5 ~ 40.0 ℃ |
| 기타 | 기준 없음 (체온 검사 안 함) |

> ⚠️ 이 기준은 일반적으로 알려진 **참고값**입니다. 수의사의 진단을 대신하지 않으니, "한번 살펴봐야 한다"는 신호로만 써 주세요.
> 닭·가금은 몸무게가 작아 저울 오차의 영향이 크기 때문에 체중 기준을 10%로 완화했습니다.

기준값은 `src/domain/species.js`, 판정 규칙은 `src/domain/anomaly.js`에 있습니다.

---

## 4. 사용한 기술

| 구분 | 기술 | 쓰는 곳 |
|---|---|---|
| 화면 | **React 19** + **Vite 8** | 화면 만들기, 개발 서버, 배포용 빌드 |
| 화면 이동 | React Router (HashRouter) | 주소에 `…/#/animals`처럼 `#`이 붙습니다. 그래서 어느 화면에서 새로고침해도 서버가 같은 파일을 돌려줍니다. |
| 로그인 | **Firebase Authentication** | 이메일 · 비밀번호 로그인 |
| 데이터 저장 | **Cloud Firestore** | 개체 · 건강 기록 · 사용자 정보 |
| 접근 권한 | Firestore Security Rules | "내 데이터는 나만" 같은 규칙을 **서버에서** 검사 |
| 테스트 | **Vitest**, Firebase 에뮬레이터 | 기능 테스트 120건, 권한 규칙 테스트 37건 |
| 자동 검사 | **GitHub Actions** | push·PR마다 테스트와 빌드 실행 |
| 배포 | **JCloud** (Ubuntu + Nginx) | 빌드한 화면 파일을 올려 인터넷에 공개 |

서버에는 Node.js가 필요 없습니다. 서버에는 화면 파일만 두고, 로그인과 데이터 요청은 **브라우저가 Firebase에 직접** 보냅니다.

---

## 5. 폴더 구조

```
프로젝트/
├─ src/                    ← 앱 코드
│  ├─ pages/               화면 (로그인, 대시보드, 개체 목록, 개체 상세, 404)
│  ├─ components/          화면 조각 (입력 폼, 알림, 헤더, 배경 그림 등)
│  ├─ contexts/            로그인 상태를 앱 전체에 공유
│  ├─ services/            업무 처리 (로그인 처리, 기록 저장 → 판정 → 알림)
│  ├─ domain/              규칙 (상태 전이, 이상 징후 판정, 입력 검사, 정렬)
│  ├─ repositories/        데이터 읽기·쓰기 (Firestore와 대화하는 곳)
│  ├─ lib/                 Firebase 연결, 이벤트 버스, 화면 테마
│  └─ utils/               작은 공용 함수
├─ tests/rules/            권한 규칙(Security Rules) 테스트
├─ scripts/                배포 스크립트, 배포 전 설정 점검
├─ deploy/                 서버용 Nginx 설정 파일
├─ docs/design-patterns.md 디자인 패턴 정리 문서
├─ firestore.rules         Firestore 접근 권한 규칙
└─ .github/workflows/      GitHub Actions 설정
```

테스트 파일은 검사하는 코드 바로 옆에 `이름.test.js`로 있습니다. (예: `domain/anomaly.js` ↔ `domain/anomaly.test.js`)

---

## 6. 설계: 디자인 패턴 10종

패턴마다 어떤 문제를 풀었고 왜 골랐는지, 구조와 검증 방법은 [docs/design-patterns.md](docs/design-patterns.md)에 자세히 있습니다.

| 패턴 | 어디에 | 한 줄 설명 |
|---|---|---|
| Singleton | `lib/firebase.js`, `lib/eventBus.js` | Firebase 연결과 이벤트 버스를 앱 전체에 **하나만** 만들어 공유 |
| Facade | `services/authService.js` | 가입·로그인의 여러 단계를 **메서드 하나**로 감쌈 |
| Repository | `repositories/*Repository.js` | 화면이 Firestore를 몰라도 되게 **데이터 접근을 한 곳에** 모음 |
| Adapter | `repositories/firestoreAdapter.js` | Firestore 문서를 앱에서 쓰기 편한 **평범한 객체로 변환** |
| Decorator | `repositories/withCache.js` | 저장소 코드를 고치지 않고 **30초 캐시를 덧씌움** |
| Factory | `domain/anomaly.js` | 축종에 맞는 **이상 징후 판정기를 조립**해 줌 |
| State | `domain/animalState.js` | 상태(사육 중/치료 중/출하/폐사)마다 **할 수 있는 일을 상태 객체가 답함** |
| Strategy | `domain/sortStrategies.js` | 정렬 방식을 **바꿔 끼울 수 있는 객체**로 분리 |
| Chain of Responsibility | `domain/validators.js` | 입력 검사(필수 → 형식 → 중복)를 **사슬처럼 연결** |
| Observer | `lib/eventBus.js` | 저장하거나 이상 징후가 생기면 **이벤트를 발행**하고, 알림 화면이 구독 |

---

## 7. 내 컴퓨터에서 실행하기

### 7-1. 준비물
- **Node.js 22 이상**: 터미널에서 `node -v`로 확인합니다. 없으면 https://nodejs.org 에서 LTS 버전을 설치합니다.
- **Git**
- **Firebase 프로젝트**: 무료 Spark 요금제로 충분합니다.

### 7-2. 코드 받기와 설치
```bash
git clone https://github.com/rosoefox/CP_PROJECT.git
cd CP_PROJECT
npm install          # 필요한 라이브러리 설치 (처음 한 번, 몇 분 걸릴 수 있음)
```

### 7-3. Firebase 프로젝트 만들기 (처음 한 번)
1. https://console.firebase.google.com 에서 **프로젝트 추가**를 누르고 이름을 정합니다. Google 애널리틱스는 꺼도 됩니다.
2. 왼쪽 메뉴에서 **빌드 → Authentication → 시작하기 → 로그인 방법**으로 가서 **이메일/비밀번호**를 켭니다.
3. **빌드 → Firestore Database → 데이터베이스 만들기**를 누릅니다.
   - 위치는 `asia-northeast3 (서울)`을 추천합니다.
   - 모드는 아무거나 골라도 됩니다. 바로 다음 단계에서 규칙을 덮어씁니다.
4. Firestore의 **규칙** 탭을 엽니다. 이 저장소의 [`firestore.rules`](firestore.rules) 내용을 **전부 복사해 붙여넣은 뒤 게시**합니다.
   - ⚠️ 이 단계를 건너뛰면 저장·조회가 "권한 없음" 오류로 실패하니, 꼭 해 주세요.
5. 톱니바퀴 **⚙️ → 프로젝트 설정 → 내 앱**에서 **웹 앱(`</>` 아이콘)**을 추가합니다. 화면에 나오는 `firebaseConfig` 값들을 다음 단계에서 씁니다.

### 7-4. 설정 파일(.env) 만들기
```bash
cp .env.example .env     # Windows PowerShell에서는: copy .env.example .env
```
`.env` 파일을 열고, 위 5번에서 본 값을 짝에 맞게 적습니다.

| .env 칸 | firebaseConfig 값 |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

`.env`는 `.gitignore`에 들어 있어서 GitHub에 올라가지 않습니다.
다 적었는지 확인하고 싶다면 `npm run check:env`를 실행해 보세요. 빠진 칸이 있으면 그 **이름만** 알려 주고, 값은 화면에 보여 주지 않습니다.

### 7-5. 실행
```bash
npm run dev          # 개발 서버 시작 → 터미널에 나온 주소(보통 http://localhost:5173)를 브라우저로 엽니다
```

그 밖의 명령:

| 명령 | 하는 일 |
|---|---|
| `npm run build` | 배포용 파일을 `dist/` 폴더에 만듭니다 |
| `npm run preview` | 만든 배포용 파일을 내 컴퓨터에서 미리 봅니다 |
| `npm run lint` | 코드 스타일 검사 (oxlint) |

---

## 8. 테스트

```bash
npm test             # 기능 테스트 120건을 한 번 실행
npm run test:watch   # 파일을 고칠 때마다 자동으로 다시 실행
npm run test:rules   # 권한 규칙 테스트 37건 (Java 21 이상 필요)
```

**`npm test` (기능 테스트)** 는 Firebase에 접속하지 않습니다. 진짜 저장소 대신 가짜 저장소를 넣어서 아래 내용을 검사합니다.
- 이상 징후 판정 (축종별 체온, 사료 감소, 체중 감소)
- 상태 전이 (출하한 개체를 다시 사육 중으로 되돌릴 수 없는지 등)
- 입력 검사, 정렬, 캐시, 알림 이벤트, 배포 설정 점검

**`npm run test:rules` (권한 규칙 테스트)** 는 내 컴퓨터에 **가짜 Firestore(에뮬레이터)**를 띄워서 `firestore.rules`를 검사합니다.
- 사용자 둘(Alice, Bob)과 로그아웃 상태를 가정합니다.
- "Bob은 Alice의 가축을 볼 수 없다", "로그아웃 상태에서는 아무것도 못 한다" 같은 규칙을 확인합니다.
- 데모 프로젝트 ID(`demo-cp-project`)를 쓰므로 **진짜 Firebase 데이터에는 접속하지 않습니다.**
- 에뮬레이터가 Java로 돌아가서 **Java 21 이상**이 필요합니다. Java가 없으면 이 테스트는 GitHub Actions에서만 돌려도 됩니다. (9번 참고)

---

## 9. CI (GitHub Actions)

`main`에 push하거나 PR을 만들면 GitHub가 자동으로 두 가지 검사를 합니다. 설정은 `.github/workflows/ci.yml`에 있습니다.

| 작업 이름 | 하는 일 |
|---|---|
| `build-and-test` | 설치 → 기능 테스트 → 빌드 |
| `security-rules` | Java 21 설치 → 권한 규칙 테스트 |

결과는 GitHub 저장소의 **Actions** 탭이나 PR 화면 아래쪽에서 ✅ / ❌로 볼 수 있습니다.
모든 PR은 CI가 ✅일 때만 main에 병합했습니다. (`security-rules` 작업은 PR #8부터 추가되었습니다.)

---

## 10. JCloud 배포

### 어떻게 동작하나요?
```
내 컴퓨터                                    JCloud 서버 (Ubuntu)
npm run deploy                              Nginx가 화면 파일을 인터넷에 공개
 ① 설정 점검 ② 테스트 ③ 빌드 ──scp 업로드──▶ /var/www/cp-project/
```
- 테스트가 하나라도 실패하면 **업로드하지 않고 멈춥니다.** 그래서 망가진 화면이 배포되지 않습니다.
- 서버에는 Nginx만 있으면 됩니다. Node.js는 필요 없습니다.

### JCloud에서 알아 둘 것: 포트 포워딩
JCloud는 학교 주소 하나를 여러 학생이 나눠 씁니다. 그래서 **바깥 포트 번호를 내 서버의 포트로** 연결해 줍니다.
포트 표는 JCloud 웹 화면의 인스턴스 상세에 있습니다. 이 프로젝트의 예는 아래와 같습니다.

| 용도 | 바깥에서 접속하는 주소 | 서버 안쪽 포트 |
|---|---|---|
| SSH 접속 | `s.jedutools.io` 포트 `12205` | 7777 |
| 웹사이트 | http://s.jedutools.io:22205 | 80 (Nginx) |

> ⚠️ 서버 안에서 **방화벽(ufw)은 켜지 말아 주세요.** JCloud의 SSH는 22번이 아니라 7777번으로 들어옵니다. ufw를 켜면 SSH가 막혀서 서버에 다시 못 들어갈 수 있습니다.

### 1단계. 서버 준비 (처음 한 번)
SSH로 서버에 접속합니다. 키 파일 경로와 포트는 본인 것으로 바꿔 주세요.
```bash
ssh -i 키파일.pem -p 12205 ubuntu@s.jedutools.io
```
접속한 서버에서 Nginx를 설치하고, 화면 파일을 둘 폴더를 만듭니다.
```bash
sudo apt update
sudo apt install -y nginx
sudo systemctl enable --now nginx
sudo install -d -o "$(id -un)" -g www-data -m 755 /var/www/cp-project
```
이 저장소의 [`deploy/nginx-cp-project.conf`](deploy/nginx-cp-project.conf) 내용을 서버에 붙여넣고, 기본 사이트 대신 켭니다.
```bash
sudo nano /etc/nginx/sites-available/cp-project      # 내용 붙여넣기 → Ctrl+O, Enter로 저장 → Ctrl+X로 나가기
sudo unlink /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/cp-project /etc/nginx/sites-enabled/cp-project
sudo nginx -t && sudo systemctl reload nginx         # "syntax is ok"가 나오면 성공
```

### 2단계. 배포 설정 파일 만들기 (내 컴퓨터, 처음 한 번)
```bash
cp .env.deploy.example .env.deploy
```
`.env.deploy`를 열어 본인 서버 정보를 적습니다.

| 칸 | 적을 내용 | 예 |
|---|---|---|
| `LAB_SERVER` | 서버 주소 (`http://`와 포트 없이) | `s.jedutools.io` |
| `LAB_PORT` | SSH 포트. JCloud는 포트 표의 SSH 바깥 번호, 일반 서버는 22 | `12205` |
| `LAB_LOGIN` | 서버 사용자 이름 | `ubuntu` |
| `LAB_KEY` | SSH 키 파일 경로 | `./cp-project-key.pem` |
| `LAB_DIR` | 서버에서 화면 파일을 둘 폴더. Nginx 설정의 root와 같아야 합니다. | `/var/www/cp-project` |

`.env.deploy`와 키 파일(`*.pem`)은 GitHub에 올라가지 않습니다.

### 3단계. 배포 (코드를 고칠 때마다)
```bash
npm run deploy -- --dry-run   # 미리보기: 실행할 명령만 보여 주고 업로드는 안 함
npm run deploy                # 진짜 배포: 설정 점검 → 테스트 → 빌드 → 업로드
```
마지막에 `✓ 배포 완료`가 나오면 웹 주소(http://s.jedutools.io:22205)를 새로고침해서 확인합니다.

### Firebase 승인 도메인은 추가하지 않아도 됩니다
이 서비스는 **이메일·비밀번호 로그인만** 씁니다. 그래서 Firebase 콘솔의 "승인된 도메인"에 서버 주소를 추가하지 않아도, 배포한 주소에서 로그인이 잘 됩니다. 실제 배포 사이트에서 확인했습니다.
나중에 **Google 로그인**처럼 팝업이나 리디렉션으로 로그인하는 방식을 추가한다면, 그때는 승인된 도메인에 서버 주소를 추가해야 합니다. 위치는 Authentication → 설정 → 승인된 도메인이고, 포트 번호는 적지 않습니다.

---

## 11. 데이터 구조와 접근 권한 (Firestore Security Rules)

### 데이터 구조
| 컬렉션 (폴더 같은 것) | 들어 있는 값 | 문서 이름(ID) |
|---|---|---|
| `users` | uid, email, displayName, createdAt | 사용자 UID |
| `animals` | ownerId(주인), tagNumber(개체번호), name, memo(설명), species(축종), sex, birthDate, status(상태), createdAt, updatedAt | 자동 생성 |
| `healthRecords` | ownerId, animalId(어느 개체), date, temperature, feedKg, weightKg, note, createdAt | `개체ID_날짜` |

- 모든 문서에 **ownerId(주인의 UID)** 를 적습니다. 그래서 조회할 때와 권한을 검사할 때 같은 기준을 씁니다.
- 건강 기록의 문서 이름을 `개체ID_날짜`로 정했습니다. 그래서 **같은 개체의 같은 날짜 기록은 두 개가 생길 수 없습니다.**

### 누가 무엇을 할 수 있나요?
| 데이터 | 보기 | 만들기 | 고치기 | 지우기 |
|---|---|---|---|---|
| `users/{uid}` | 본인만 | 본인만 | 본인만 | 본인만 |
| `animals` | 내 것만 | 내 것으로, "사육 중" 상태로만 | 내 것만. 주인·개체번호는 못 바꿈. 출하·폐사 후에는 못 고침. 정해진 상태로만 변경 | 내 것만 (그 개체의 기록도 함께 지워짐) |
| `healthRecords` | 내 것만 | 내 개체에만, 출하·폐사 전에만, 같은 날짜 중복 불가 | **불가** (지우고 다시 적기) | 내 것만, 개체가 출하·폐사 전일 때만 (개체를 지울 때는 함께 지워짐) |
| 그 외 모든 곳 | 불가 | 불가 | 불가 | 불가 |

**상태 변경 규칙:** 사육 중 ↔ 치료 중은 서로 오갈 수 있고, 둘 다 출하·폐사로 갈 수 있습니다. 출하·폐사는 **끝 상태**라 다른 상태로 바꿀 수 없습니다.

### 이 규칙이 잘 지켜지는지 어떻게 확인하나요?
`npm run test:rules`(8번 참고)가 위 표에서 되는 일과 안 되는 일을 자동으로 확인합니다.

| 확인하는 상황 | 테스트 파일 |
|---|---|
| 로그아웃 상태: 프로필·개체·기록을 보거나 만들 수 없음 | `tests/rules/users.spec.js`, `animals.spec.js`, `healthRecords.spec.js` |
| 다른 사용자: Alice의 데이터를 보거나 고치거나 지울 수 없음, Alice 이름으로 만들 수 없음 | 위와 같음 |
| 본인: 허용된 일은 되고, 잘못된 값·상태 변경·출하 개체 기록은 거절됨 | `animals.spec.js`, `healthRecords.spec.js` |

### 규칙을 실제 Firebase에 적용하는 방법
`firestore.rules`를 고쳤다면 실제 프로젝트에도 다시 게시해야 반영됩니다.
- **콘솔에서 (쉬움):** Firebase 콘솔 → Firestore Database → **규칙** 탭에서 `firestore.rules` 내용 전체를 붙여넣고 **게시**합니다. 반영까지 1분쯤 걸립니다.
- **명령어로:** 프로젝트 ID는 `.firebaserc`에 적혀 있습니다.
  ```bash
  npx firebase-tools login
  npx firebase-tools deploy --only firestore:rules
  ```

---

## 12. 자주 겪는 문제

| 증상 | 원인과 해결 |
|---|---|
| 로그인·저장이 전부 실패함 | `.env` 칸이 비었을 수 있어요. `npm run check:env`로 빠진 칸을 확인해 보세요. |
| 저장할 때 "권한이 없습니다" | Firestore **규칙**을 게시하지 않았거나 예전 규칙이 남아 있습니다. 11번의 "규칙을 실제 Firebase에 적용하는 방법"대로 다시 게시해 주세요. |
| `npm run deploy`가 `.env.deploy 파일이 없습니다`에서 멈춤 | 10번 2단계대로 `.env.deploy`를 만들어 주세요. |
| `npm run deploy`가 SSH 단계에서 멈춤 | `LAB_PORT`가 JCloud 포트 표의 **SSH 바깥 번호**인지, `LAB_KEY` 경로가 맞는지 확인해 보세요. |
| 배포는 됐는데 예전 화면이 보임 | 브라우저에서 강력 새로고침(Ctrl + Shift + R)을 해 보세요. |
| `npm run test:rules`가 Java 오류로 실패 | Java 21 이상이 필요합니다. 설치하기 어렵다면 GitHub Actions 결과(9번)로 확인하셔도 괜찮아요. |

---

## 13. 보안 주의사항

아래 파일은 `.gitignore`에 들어 있어 **GitHub에 올라가지 않습니다.** 다른 사람에게 보내거나 채팅에 붙여넣지 말아 주세요.

| 파일 | 내용 |
|---|---|
| `.env` | Firebase 설정값 |
| `.env.deploy` | 배포 서버 주소·계정 |
| `*.pem`, `*.ppk` | 서버에 접속하는 SSH 키 |

Firebase 웹 설정값(apiKey 등)은 원래 브라우저에 공개되는 값입니다. 데이터를 실제로 지키는 것은 **Security Rules**(11번)입니다. 그래서 규칙은 꼭 게시해 주세요.

---

읽어 주셔서 감사합니다. 🐄🌾
