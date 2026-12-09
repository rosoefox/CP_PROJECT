// JCloud 배포: 설정 점검 → 테스트 → 빌드 → 서버 업로드
// 사용: npm run deploy            (실제 업로드)
//       npm run deploy -- --dry-run (업로드 명령만 보여 주고 실행하지 않음)
//
// 준비: .env.deploy.example을 .env.deploy로 복사하고 서버 IP·사용자·키 경로를 적습니다.
// 서버에는 Nginx만 있으면 되고 Node는 필요 없습니다. (서버 준비 순서는 README의 'JCloud 배포' 참고)
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { buildDeployPlan, parseEnvFile, resolveDeployConfig } from './deployConfig.js';

const dryRun = process.argv.includes('--dry-run');
const ENV_FILE = '.env.deploy';

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function run(label, command, args, { shell = false } = {}) {
  console.log(`\n▶ ${label}`);
  console.log(`  $ ${command} ${args.join(' ')}`);
  if (dryRun && (command === 'scp' || command === 'ssh')) return;
  // 셸을 거칠 때는 고정된 명령 한 줄로 넘깁니다. (npm 명령에만 사용, 사용자 입력은 넣지 않음)
  const result = shell
    ? spawnSync([command, ...args].join(' '), { stdio: 'inherit', shell: true })
    : spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) fail(`${command} 실행 실패: ${result.error.message}`);
  if (result.status !== 0) fail(`${label} 단계에서 중단했습니다. (종료 코드 ${result.status})`);
}

// 1. 배포 설정
if (!existsSync(ENV_FILE)) {
  fail(`${ENV_FILE} 파일이 없습니다. .env.deploy.example을 복사해 서버 정보를 적어 주세요.`);
}
const { config, errors } = resolveDeployConfig(parseEnvFile(readFileSync(ENV_FILE, 'utf8')), homedir());
if (errors.length > 0) fail(`${ENV_FILE} 확인이 필요합니다.\n  - ${errors.join('\n  - ')}`);
if (!existsSync(config.key)) fail(`SSH 키 파일을 찾을 수 없습니다: ${config.key}`);
console.log(`배포 대상: ${config.target}:${config.dir}${dryRun ? '  (미리보기: 업로드하지 않음)' : ''}`);

// 2. 점검 → 테스트 → 빌드 (npm은 Windows에서 셸을 거쳐야 실행됩니다)
run('Firebase 설정 점검', 'npm', ['run', 'check:env'], { shell: true });
run('단위 테스트', 'npm', ['test'], { shell: true });
run('배포용 빌드', 'npm', ['run', 'build'], { shell: true });
if (!existsSync('dist/index.html')) fail('dist/index.html이 없습니다. 빌드 결과를 확인해 주세요.');

// 3. 업로드
for (const step of buildDeployPlan(config)) run(step.label, step.command, step.args);

console.log(dryRun ? '\n✓ 미리보기 완료 (업로드하지 않았습니다)' : `\n✓ 배포 완료 (${config.server}:${config.dir})\n  웹 주소는 서버 80번 포트로 연결된 주소입니다. (JCloud는 HTTP 포트 포워딩 주소)`);
