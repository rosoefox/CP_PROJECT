import { describe, expect, it } from 'vitest';
import { buildDeployPlan, parseEnvFile, resolveDeployConfig } from './deployConfig';

const HOME = '/home/me';

describe('parseEnvFile', () => {
  it('주석·빈 줄을 건너뛰고 따옴표를 벗김', () => {
    const text = '# 서버\nLAB_SERVER=10.0.0.5\n\nLAB_KEY="~/.ssh/my key.pem"\r\nLAB_LOGIN=\'ubuntu\'\n잘못된줄';
    expect(parseEnvFile(text)).toEqual({ LAB_SERVER: '10.0.0.5', LAB_KEY: '~/.ssh/my key.pem', LAB_LOGIN: 'ubuntu' });
  });
});

describe('resolveDeployConfig', () => {
  it('기본값(ubuntu, /var/www/cp-project)을 채우고 ~ 를 홈 폴더로 바꿈', () => {
    const { config, errors } = resolveDeployConfig({ LAB_SERVER: '10.0.0.5', LAB_KEY: '~/.ssh/cloud.pem' }, HOME);
    expect(errors).toEqual([]);
    expect(config).toEqual({
      server: '10.0.0.5',
      port: 22,
      login: 'ubuntu',
      key: '/home/me/.ssh/cloud.pem',
      dir: '/var/www/cp-project',
      target: 'ubuntu@10.0.0.5',
    });
  });

  it('서버·키가 비어 있으면 오류', () => {
    expect(resolveDeployConfig({}, HOME).errors).toHaveLength(2);
  });

  it('서버 칸에 http:// 나 포트를 넣으면 오류', () => {
    const { errors } = resolveDeployConfig({ LAB_SERVER: 'http://10.0.0.5:80', LAB_KEY: 'k.pem' }, HOME);
    expect(errors[0]).toContain('IP나 도메인만');
  });

  it('LAB_PORT를 숫자로 읽고, 범위를 벗어나거나 숫자가 아니면 오류', () => {
    const base = { LAB_SERVER: '1.2.3.4', LAB_KEY: 'k.pem' };
    expect(resolveDeployConfig({ ...base, LAB_PORT: ' 19123 ' }, HOME).config.port).toBe(19123);
    for (const port of ['0', '65536', 'abc', '22.5', '-1']) {
      const { errors } = resolveDeployConfig({ ...base, LAB_PORT: port }, HOME);
      expect(errors, port).toContain('LAB_PORT(SSH 포트)는 1~65535 사이 숫자여야 합니다.');
    }
  });

  it('업로드 폴더는 /var/www/폴더이름만 허용 (다른 경로 덮어쓰기 방지)', () => {
    for (const dir of ['/', '/var/www', '/etc/nginx', '/var/www/a/../b', '/var/www/..', '/var/www/my app']) {
      const { errors } = resolveDeployConfig({ LAB_SERVER: '1.2.3.4', LAB_KEY: 'k.pem', LAB_DIR: dir }, HOME);
      expect(errors, dir).toContain('LAB_DIR은 /var/www/폴더이름 형식이어야 합니다.');
    }
    const { errors } = resolveDeployConfig({ LAB_SERVER: '1.2.3.4', LAB_KEY: 'k.pem', LAB_DIR: '/var/www/farm/' }, HOME);
    expect(errors).toEqual([]);
  });
});

describe('buildDeployPlan', () => {
  it('dist 내용을 업로드한 뒤 읽기 권한을 맞춤', () => {
    const { config } = resolveDeployConfig({ LAB_SERVER: '1.2.3.4', LAB_KEY: '/k.pem' }, HOME);
    const [upload, chmod] = buildDeployPlan(config);
    expect(upload.command).toBe('scp');
    expect(upload.args.slice(-3)).toEqual(['-r', 'dist/.', 'ubuntu@1.2.3.4:/var/www/cp-project/']);
    expect(chmod.command).toBe('ssh');
    expect(chmod.args.at(-1)).toBe('chmod -R u=rwX,go=rX /var/www/cp-project');
  });

  it('포트를 scp는 -P, ssh는 -p로 넘김', () => {
    const { config } = resolveDeployConfig({ LAB_SERVER: '1.2.3.4', LAB_PORT: '19123', LAB_KEY: '/k.pem' }, HOME);
    const [upload, chmod] = buildDeployPlan(config);
    expect(upload.args).toEqual(expect.arrayContaining(['-P', '19123']));
    expect(upload.args).not.toContain('-p');
    expect(chmod.args).toEqual(expect.arrayContaining(['-p', '19123']));
    expect(chmod.args).not.toContain('-P');
  });
});
