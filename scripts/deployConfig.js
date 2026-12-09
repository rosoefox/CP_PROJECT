// JCloud(Ubuntu + Nginx) 배포 설정 읽기와 실행 계획 만들기
// 실제 서버 주소·접속 키 경로는 .env.deploy(저장소에 올리지 않음)에 둡니다.

export const DEPLOY_KEYS = ['LAB_SERVER', 'LAB_PORT', 'LAB_LOGIN', 'LAB_KEY', 'LAB_DIR'];
export const DEFAULT_DIR = '/var/www/cp-project';
// JCloud처럼 포트 포워딩을 쓰는 서버는 SSH 포트가 22가 아닙니다. (예: 19xxx)
export const DEFAULT_PORT = 22;

/** KEY=VALUE 형식 텍스트를 객체로 바꿉니다. (# 주석, 빈 줄, 따옴표 허용) */
export function parseEnvFile(text) {
  const result = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const at = line.indexOf('=');
    if (at < 1) continue;
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    result[key] = value;
  }
  return result;
}

/**
 * 배포 설정을 검사하고 정리합니다.
 * @param {Record<string,string>} env
 * @param {string} homeDir 키 경로의 ~ 를 바꿀 홈 폴더
 * @returns {{ config?: object, errors: string[] }}
 */
export function resolveDeployConfig(env, homeDir) {
  const errors = [];
  const server = (env.LAB_SERVER ?? '').trim();
  const portText = (env.LAB_PORT ?? '').trim();
  const port = portText === '' ? DEFAULT_PORT : Number(portText);
  const login = (env.LAB_LOGIN ?? 'ubuntu').trim();
  const key = (env.LAB_KEY ?? '').trim().replace(/^~(?=$|[\\/])/, homeDir).replace(/^\$HOME(?=$|[\\/])/, homeDir);
  const dir = (env.LAB_DIR ?? DEFAULT_DIR).trim().replace(/\/+$/, '');

  if (!server) errors.push('LAB_SERVER(서버 IP 또는 주소)가 비어 있습니다.');
  else if (!/^[A-Za-z0-9.-]+$/.test(server)) errors.push('LAB_SERVER에는 IP나 도메인만 적어 주세요. (http://, 포트, 경로 제외)');
  if (!/^\d+$/.test(String(port)) || port < 1 || port > 65535) errors.push('LAB_PORT(SSH 포트)는 1~65535 사이 숫자여야 합니다.');
  if (!/^[a-z_][a-z0-9_-]*$/.test(login)) errors.push('LAB_LOGIN(SSH 사용자 이름) 형식이 올바르지 않습니다.');
  if (!key) errors.push('LAB_KEY(SSH 키 파일 경로)가 비어 있습니다.');
  // 업로드 폴더는 /var/www 아래만 허용해, 잘못된 경로에 파일을 덮어쓰지 않게 합니다.
  if (!/^\/var\/www\/(?!\.+$)[A-Za-z0-9._-]+$/.test(dir)) errors.push('LAB_DIR은 /var/www/폴더이름 형식이어야 합니다.');

  if (errors.length > 0) return { errors };
  return { config: { server, port, login, key, dir, target: `${login}@${server}` }, errors };
}

/** 빌드 결과(dist)를 올리고 권한을 맞추는 명령 목록 */
export function buildDeployPlan(config) {
  const common = ['-i', config.key, '-o', 'StrictHostKeyChecking=accept-new'];
  // scp는 대문자 -P, ssh는 소문자 -p로 포트를 지정합니다.
  return [
    { label: '빌드 파일 업로드', command: 'scp', args: [...common, '-P', String(config.port), '-r', 'dist/.', `${config.target}:${config.dir}/`] },
    {
      label: '파일 권한 설정 (Nginx가 읽을 수 있게)',
      command: 'ssh',
      args: [...common, '-p', String(config.port), config.target, `chmod -R u=rwX,go=rX ${config.dir}`],
    },
  ];
}
