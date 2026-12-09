# CP_PROJECT

초급프로젝트 Term Project — React + Firebase 웹서비스 (JCloud 배포)

## 기술 스택
- React + Vite
- Firebase Authentication / Cloud Firestore
- Vitest (테스트)
- GitHub Actions (빌드·테스트 CI)

## 요구 사항
- Node.js 22 이상 (CI는 Node 22)
- 배포: SSH로 접속할 수 있는 Ubuntu 서버 (JCloud)

## 설치 및 실행
```bash
npm install      # 의존성 설치
npm run dev      # 로컬 개발 서버 실행
npm run build    # 프로덕션 빌드 (dist/)
npm run preview  # 빌드 결과 미리보기
```

## Firebase 설정
1. Firebase 콘솔에서 프로젝트와 웹 앱을 만듭니다.
2. `.env.example`을 복사해 `.env` 파일을 만들고 설정값을 채웁니다.
   ```bash
   cp .env.example .env
   ```
3. `.env`는 `.gitignore`에 포함되어 저장소에 올라가지 않습니다.

## 테스트
```bash
npm test             # 단위 테스트 1회 실행
npm run test:watch   # 변경 감지 모드
npm run test:rules   # Security Rules 테스트 (Java 21 이상 필요)
```

`test:rules`는 Firestore 에뮬레이터를 띄워 `firestore.rules`를 검증합니다. 데모 프로젝트 ID(`demo-cp-project`)를 쓰므로 실제 Firebase 프로젝트와 데이터에는 접속하지 않습니다. 테스트 코드는 `tests/rules/`에 있습니다.

## CI
`main` 브랜치 push 및 PR마다 GitHub Actions가 두 작업을 실행합니다. (`.github/workflows/ci.yml`)
- `build-and-test`: `npm ci → npm test → npm run build`
- `security-rules`: Java 21 설치 → `npm ci → npm run test:rules`

## JCloud 배포
내 컴퓨터에서 빌드한 정적 파일(`dist/`)을 Ubuntu 서버에 올리고 Nginx가 제공합니다. 서버에는 Node·Firebase SDK가 필요 없습니다. 로그인과 데이터 요청은 브라우저가 Firebase로 직접 보냅니다.

### 1. 서버 준비 (처음 한 번)
SSH로 서버에 접속한 뒤 실행합니다. JCloud는 포트 포워딩을 쓰므로 `ssh -i 키.pem -p <SSH 포트> ubuntu@<학교 IP>` 형태로 접속합니다.
```bash
sudo apt update
sudo apt install -y nginx
sudo systemctl enable --now nginx
sudo install -d -o "$(id -un)" -g www-data -m 755 /var/www/cp-project
```

`deploy/nginx-cp-project.conf` 내용을 서버의 `/etc/nginx/sites-available/cp-project`에 붙여 넣고 활성화합니다.
```bash
sudo nano /etc/nginx/sites-available/cp-project
sudo unlink /etc/nginx/sites-enabled/default
sudo ln -s /etc/nginx/sites-available/cp-project /etc/nginx/sites-enabled/cp-project
sudo nginx -t && sudo systemctl reload nginx
```

### 2. 배포 설정 (내 컴퓨터, 처음 한 번)
```bash
cp .env.deploy.example .env.deploy   # 서버 IP·SSH 포트·사용자·SSH 키 경로 입력
```
JCloud에서는 `LAB_SERVER`에 학교 IP, `LAB_PORT`에 SSH 포트 포워딩 번호를 적습니다. 일반 서버라면 `LAB_PORT=22`입니다.
`.env.deploy`는 저장소에 올라가지 않습니다.

### 3. 배포 (수정할 때마다)
```bash
npm run deploy -- --dry-run   # 실행할 명령만 미리 보기
npm run deploy                # 설정 점검 → 테스트 → 빌드 → 업로드
```
설정값이 빠졌거나 테스트가 실패하면 업로드하지 않고 멈춥니다.

### 4. Firebase 승인 도메인 (처음 한 번)
Firebase 콘솔 → Authentication → 설정 → **승인된 도메인**에 서버 IP(또는 도메인)를 추가합니다. 포트 번호는 적지 않습니다. 추가하지 않으면 배포한 주소에서 로그인할 때 `auth/unauthorized-domain` 오류가 납니다.

## Firestore Security Rules
접근 규칙은 [`firestore.rules`](firestore.rules)에서 관리합니다.

### 데이터 구조
| 컬렉션 | 주요 필드 | 문서 ID |
|---|---|---|
| `users` | uid, email, displayName, createdAt | 사용자 UID |
| `animals` | ownerId, tagNumber, name, species, sex, birthDate, status, createdAt, updatedAt | 자동 생성 |
| `healthRecords` | ownerId, animalId, date, temperature, feedKg, weightKg, note, createdAt | `{animalId}_{date}` |

### 접근 권한
| 데이터 | 조회 | 등록 | 수정 | 삭제 |
|---|---|---|---|---|
| `users/{uid}` | 본인 | 본인 | 본인 | 본인 |
| `animals` | 본인 소유 | 본인 소유 + `active` 상태로만 | 본인 소유, 소유자·개체번호 변경 불가, 출하·폐사 후 불가, 허용된 상태 전이만 | 본인 소유 (해당 개체의 기록도 함께 삭제) |
| `healthRecords` | 본인 소유 | 본인 개체 + 출하·폐사 아님 + 같은 날짜 중복 불가 | 불가 (삭제 후 다시 등록) | 본인 소유 + 개체가 출하·폐사 아님 (개체와 함께 삭제할 때는 허용) |
| 그 외 경로 | 불가 | 불가 | 불가 | 불가 |

### 권한 검증
위 표의 허용·거절을 `npm run test:rules`가 자동으로 확인합니다. 사용자 두 명(Alice, Bob)과 로그아웃 상태를 가정합니다.

| 검증 항목 | 테스트 파일 |
|---|---|
| 로그아웃 상태: 프로필·개체·기록 조회와 등록 거절 | `users.spec.js`, `animals.spec.js`, `healthRecords.spec.js` |
| 다른 사용자: Alice의 데이터 조회·수정·삭제, Alice 명의 등록 거절 | 위와 같음 |
| 본인: 허용된 동작 성공, 잘못된 값·상태 전이·출하 개체 기록 거절 | `animals.spec.js`, `healthRecords.spec.js` |

### 규칙 적용
- **콘솔:** Firebase 콘솔 → Firestore Database → 규칙 탭에 `firestore.rules` 내용을 붙여넣고 게시
- **CLI:** (프로젝트 ID는 `.firebaserc`에 지정)
  ```bash
  npx firebase-tools login
  npx firebase-tools deploy --only firestore:rules
  ```
