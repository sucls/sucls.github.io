#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Liora Bridge —— 以「拉 / 推」两种模式集成外部模块。

拉模式（pull）：从 GitHub 仓库或本地项目读取 .liora/ 目录，规范化后写入 data/projects.json
推模式（push）：把 .liora/ 规范模板推送到目标项目目录，或写入指定 meta.json
校验（validate）：检查目标项目的 .liora/ 目录是否符合规范

无 .liora/ 目录时启用简化推断：从 README 提取功能亮点与截图，从仓库描述与技术栈推断分类，
保证即使项目尚未按规范准备，也能生成可用的展示卡片。

本脚本不执行 git commit / push，不改动任何远程仓库。
"""
import argparse
import base64
import json
import os
import re
import sys
import urllib.request
from datetime import datetime

SCHEMA = 'liora.project/v1'
DEFAULT_OWNER = 'sucls'
DEFAULT_PROJECTS = 'data/projects.json'
DIR_NAME = '.liora'
IMAGE_EXT = ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif')

META_TEMPLATE = {
    'schema': SCHEMA,
    'tagline': '一句话说清这个项目解决什么问题',
    'category': '后端架构',
    'featured': True,
    'highlights': ['核心能力 1', '核心能力 2'],
    'stack': ['Java', 'Spring Boot'],
    'links': [],
    'quickStart': '```bash\n# 启动命令\n```',
    'screenshots': []
}

CATEGORY_RULES = [
    ('身份安全', ('oauth2', 'oidc', 'sso', 'security', 'auth', 'jwt')),
    ('AI 与智能体', ('ai', 'llm', 'mcp', 'agent', 'deepseek', 'prompt')),
    ('前端工程', ('svelte', 'vue', 'react', 'frontend', 'css', 'tailwind', 'vite', 'admin', 'ui')),
    ('数据库与搜索', ('database', 'elasticsearch', 'redis', 'mongodb', 'sql', 'search')),
    ('系统与运维', ('devops', 'docker', 'kubernetes', 'nginx', 'deploy', 'ci')),
    ('后端架构', ('spring', 'microservice', 'java', 'python', 'go', 'rust', 'api', 'backend')),
]
SKIP_HIGHLIGHTS = {'快速开始', '工程结构', '文档', '已知约束', '目录结构', '特性', '能力概览', '概述', '简介'}


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write_json(path, data):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def api_get(url, token=''):
    headers = {'Accept': 'application/vnd.github+json', 'User-Agent': 'liora-bridge'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def infer_category(name, topics, language):
    text = ' '.join([name] + list(topics or []) + [language or '']).lower()
    for category, keywords in CATEGORY_RULES:
        if any(k in text for k in keywords):
            return category
    return '其他项目'


def infer_highlights(readme):
    heads = re.findall(r'^#{2,3}\s+(.+?)\s*$', readme or '', re.M)
    result = []
    for h in heads:
        clean = re.sub(r'[`*_]', '', h).strip()
        if clean and clean not in SKIP_HIGHLIGHTS and clean not in result:
            result.append(clean)
        if len(result) >= 5:
            break
    return result


def infer_stack(topics, language):
    stack = list(topics or [])
    if language and language not in stack:
        stack.insert(0, language)
    return stack[:8]


def infer_screenshot(readme):
    match = re.search(r'!\[[^\]]*\]\((https?://[^)\s]+)\)', readme or '')
    return match.group(1) if match else ''


def fetch_github_project(owner, repo, token=''):
    base = f'https://api.github.com/repos/{owner}/{repo}'
    info = api_get(base, token)
    branch = info.get('default_branch', 'main')

    def text(path):
        try:
            data = api_get(f'{base}/contents/{path}?ref={branch}', token)
            if data.get('encoding') == 'base64':
                return base64.b64decode(data['content']).decode('utf-8', errors='ignore')
        except Exception:
            pass
        return ''

    meta_raw = text(f'{DIR_NAME}/meta.json')
    meta = json.loads(meta_raw) if meta_raw else {}
    readme = text(f'{DIR_NAME}/README.md') or text('README.md')
    simplified = not meta_raw

    images = []
    for folder in (f'{DIR_NAME}/screenshots', DIR_NAME, 'docs/screenshots', 'screenshots', 'docs/images'):
        try:
            files = api_get(f'{base}/contents/{folder}?ref={branch}', token)
            for f in files:
                if f.get('type') == 'file' and f['name'].lower().endswith(IMAGE_EXT):
                    images.append({'file': f['name'], 'url': f.get('raw_url', ''), 'caption': ''})
        except Exception:
            continue
    captions = {s.get('file'): s.get('caption', '') for s in meta.get('screenshots', []) if isinstance(s, dict)}
    for img in images:
        img['caption'] = captions.get(img['file'], '')

    if not images:
        inferred = infer_screenshot(readme)
        if inferred:
            images = [{'file': 'README 内嵌图片', 'url': inferred, 'caption': '来自 README'}]

    description = info.get('description') or ''
    project = {
        'name': repo,
        'description': description,
        'tagline': meta.get('tagline', description or '欢迎查看这个项目'),
        'category': meta.get('category', infer_category(repo, info.get('topics'), info.get('language'))),
        'featured': bool(meta.get('featured', False)),
        'url': info['html_url'],
        'homepage': info.get('homepage') or '',
        'language': info.get('language') or '',
        'languageColor': {'Java': '#b07219', 'Svelte': '#ff3e00', 'HTML': '#e34c26',
                          'JavaScript': '#f1e05a', 'TypeScript': '#3178c6', 'Python': '#3572A5'}.get(info.get('language'), '#888888'),
        'stars': info.get('stargazers_count', 0),
        'forks': info.get('forks_count', 0),
        'topics': info.get('topics', []),
        'updatedAt': info.get('updated_at', '')[:10],
        'highlights': meta.get('highlights') or infer_highlights(readme),
        'stack': meta.get('stack') or infer_stack(info.get('topics'), info.get('language')),
        'quickStart': meta.get('quickStart', ''),
        'links': meta.get('links', []),
        'screenshot': images[0]['url'] if images else '',
        'screenshots': images,
        'gallery': [i['url'] for i in images],
        'readme': readme[:12000],
        '_source': 'simplified' if simplified else DIR_NAME,
    }
    return project


def fetch_local_project(path):
    root = os.path.abspath(path)
    name = os.path.basename(root)
    liora = os.path.join(root, DIR_NAME)
    meta = {}
    meta_path = os.path.join(liora, 'meta.json')
    if os.path.isfile(meta_path):
        meta = read_json(meta_path)
    simplified = not os.path.isfile(meta_path)
    readme = ''
    for candidate in (os.path.join(liora, 'README.md'), os.path.join(root, 'README.md')):
        if os.path.isfile(candidate):
            with open(candidate, encoding='utf-8') as f:
                readme = f.read()
            break

    images = []
    for folder in (os.path.join(liora, 'screenshots'), liora, os.path.join(root, 'docs', 'screenshots')):
        if not os.path.isdir(folder):
            continue
        for fn in sorted(os.listdir(folder)):
            if fn.lower().endswith(IMAGE_EXT):
                rel = os.path.relpath(os.path.join(folder, fn), root).replace('\\', '/')
                images.append({'file': rel, 'url': '', 'caption': ''})
    if not images:
        inferred = infer_screenshot(readme)
        if inferred:
            images = [{'file': 'README 内嵌图片', 'url': inferred, 'caption': '来自 README'}]
    captions = {s.get('file'): s.get('caption', '') for s in meta.get('screenshots', []) if isinstance(s, dict)}
    for img in images:
        img['caption'] = captions.get(os.path.basename(img['file']), '')

    description = meta.get('tagline', '')
    return {
        'name': name,
        'description': description,
        'tagline': meta.get('tagline', description or '欢迎查看这个项目'),
        'category': meta.get('category', infer_category(name, meta.get('topics'), meta.get('language'))),
        'featured': bool(meta.get('featured', False)),
        'url': meta.get('url', f'https://github.com/{DEFAULT_OWNER}/{name}'),
        'homepage': meta.get('homepage', ''),
        'language': meta.get('language', ''),
        'languageColor': '#888888',
        'stars': 0, 'forks': 0,
        'topics': meta.get('topics', []),
        'updatedAt': '',
        'highlights': meta.get('highlights') or infer_highlights(readme),
        'stack': meta.get('stack') or infer_stack(meta.get('topics'), meta.get('language')),
        'quickStart': meta.get('quickStart', ''),
        'links': meta.get('links', []),
        'screenshot': images[0]['url'] if images else '',
        'screenshots': images,
        'gallery': [i['url'] for i in images],
        'readme': readme[:12000],
        '_source': 'simplified' if simplified else DIR_NAME,
    }


def merge_project(data, project):
    projects = data.get('projects', [])
    for i, p in enumerate(projects):
        if p.get('name') == project['name']:
            projects[i] = project
            break
    else:
        projects.append(project)
    data['projects'] = projects
    data['schema'] = SCHEMA
    data['_generatedAt'] = datetime.now().isoformat(timespec='seconds')
    data['_note'] = '由 Liora Bridge 更新；GitHub Actions 下次同步会覆盖为远端真实数据'


def cmd_pull(args):
    if args.source == 'github':
        project = fetch_github_project(args.owner, args.repo, args.token)
    else:
        project = fetch_local_project(args.path)
    data = read_json(args.projects) if os.path.isfile(args.projects) else {'projects': []}
    merge_project(data, project)
    write_json(args.projects, data)
    source = project.get('_source', DIR_NAME)
    label = '简化推断' if source == 'simplified' else f'{DIR_NAME}/ 规范'
    print(f'[pull] 已更新 {project["name"]} -> {args.projects}（来源：{label}）')
    print(f'       亮点 {len(project["highlights"])} 条 | 技术栈 {len(project["stack"])} 项 | 截图 {len(project["gallery"])} 张')
    return 0


def cmd_push(args):
    liora = os.path.join(os.path.abspath(args.target), DIR_NAME)
    os.makedirs(os.path.join(liora, 'screenshots'), exist_ok=True)
    meta_path = os.path.join(liora, 'meta.json')
    if args.meta and os.path.isfile(args.meta):
        meta = read_json(args.meta)
    elif os.path.exists(meta_path) and not args.force:
        print(f'[push] {meta_path} 已存在，跳过（如需覆盖请加 --force）')
        meta = None
    else:
        meta = dict(META_TEMPLATE)
    if meta is not None:
        write_json(meta_path, meta)
        print(f'[push] 已写入 {meta_path}')
    readme_path = os.path.join(liora, 'README.md')
    if not os.path.exists(readme_path):
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write('# 项目展示说明\n\n此 README 可覆盖仓库根目录 README，用于站点详情展示。\n')
        print(f'[push] 已创建 {readme_path}')
    print('[push] .liora/ 目录结构已就绪。请自行 git add / commit（本脚本不提交）。')
    return 0


def cmd_validate(args):
    root = os.path.abspath(args.path)
    liora = os.path.join(root, DIR_NAME)
    errors = []
    if not os.path.isdir(liora):
        errors.append(f'缺少 {DIR_NAME}/ 目录')
    else:
        meta_path = os.path.join(liora, 'meta.json')
        if not os.path.isfile(meta_path):
            errors.append(f'缺少 {DIR_NAME}/meta.json')
        else:
            try:
                meta = read_json(meta_path)
                if meta.get('schema') != SCHEMA:
                    errors.append(f'schema 应为 {SCHEMA}')
                for key in ('tagline', 'category', 'highlights', 'stack'):
                    if key not in meta:
                        errors.append(f'meta.json 缺少字段: {key}')
                for s in meta.get('screenshots', []):
                    fn = s.get('file')
                    if fn and not os.path.isfile(os.path.join(liora, fn)) and not os.path.isfile(os.path.join(liora, 'screenshots', fn)):
                        errors.append(f'截图文件不存在: {fn}')
            except Exception as e:
                errors.append(f'meta.json 解析失败: {e}')
    if errors:
        print('[validate] 不通过：')
        for e in errors:
            print('  -', e)
        return 1
    print(f'[validate] 通过：{DIR_NAME}/ 目录符合规范')
    return 0


def main():
    parser = argparse.ArgumentParser(description='Liora Bridge - pull/push integration for modules')
    sub = parser.add_subparsers(dest='command', required=True)

    p = sub.add_parser('pull', help='拉取外部模块内容到站点')
    p.add_argument('--source', choices=['github', 'local'], default='github')
    p.add_argument('--owner', default=DEFAULT_OWNER)
    p.add_argument('--repo', help='GitHub 仓库名')
    p.add_argument('--path', help='本地项目路径（source=local）')
    p.add_argument('--token', default=os.environ.get('GITHUB_TOKEN', ''))
    p.add_argument('--projects', default=DEFAULT_PROJECTS)
    p.set_defaults(func=cmd_pull)

    p = sub.add_parser('push', help='向目标项目推送 .liora/ 规范模板')
    p.add_argument('--target', required=True, help='目标项目根目录')
    p.add_argument('--meta', help='可选 meta.json 来源路径')
    p.add_argument('--force', action='store_true')
    p.set_defaults(func=cmd_push)

    p = sub.add_parser('validate', help='校验目标项目的 .liora/ 规范')
    p.add_argument('--path', required=True)
    p.set_defaults(func=cmd_validate)

    args = parser.parse_args()
    if args.command == 'pull' and args.source == 'github' and not args.repo:
        parser.error('github 模式需要 --repo')
    if args.command == 'pull' and args.source == 'local' and not args.path:
        parser.error('local 模式需要 --path')
    return args.func(args)


if __name__ == '__main__':
    raise SystemExit(main())
