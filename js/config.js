/**
 * ============================================================
 *  站点配置中心 —— 所有可变参数集中在此，改这里即可改网站
 * ============================================================
 *  维护指南：
 *  1. 修改下方 SITE / HERO / SOCIAL 等对象的字符串即可
 *  2. 想增删模块，调整 NAV 数组（保留 href 对应 section id）
 *  3. 主题色改 THEME.accent / accent2，全站自动同步
 *  4. 动画强度用 ANIMATION 开关，低配设备可关闭粒子
 * ============================================================
 */
const CONFIG = {
  // 站点基础信息
  SITE: {
    title: 'Liora · 光汇',
    name: 'Liora 光汇',
    description: '聚合项目、灵感、知识与工具的个人数字空间',
    favicon: 'favicon.ico',
    footer: 'Made with ✦ by sucls · Powered by GitHub Pages',
    copyright: '© 2026 sucls. All rights reserved.'
  },

  // 首页 Hero 区
  HERO: {
    greeting: 'Hello, I\'m',
    name: 'sucls',
    // 打字机循环展示的短语
    typing: [
      '一个热爱创造的 Javaer',
      '把想法变成产品的人',
      '持续探索全栈开发',
      '欢迎来到我的数字宇宙'
    ],
    intro: '这里是我的个人数字空间——项目、灵感、知识与工具，都汇聚于此。',
    ctaPrimary: { text: '探索项目', href: '#projects' },
    ctaSecondary: { text: '在线工具', href: '#tools' },
    // 统计数字（也可由 Actions 自动覆盖）
    stats: [
      { label: '精选项目', value: '3', suffix: '' },
      { label: '灵感记录', value: '12', suffix: '' },
      { label: '书签导航', value: '1123', suffix: '' },
      { label: '在线工具', value: '8', suffix: '' }
    ]
  },

  // 社交链接
  SOCIAL: [
    { icon: 'github', label: 'GitHub', url: 'https://github.com/sucls' },
    { icon: 'blog', label: '本站', url: 'https://sucls.github.io' },
    { icon: 'gitee', label: 'Gitee', url: 'https://gitee.com/sucls' },
    { icon: 'email', label: '邮箱', url: 'mailto:suclee@foxmail.com' }
  ],

  // 导航菜单（href 对应各 section 的 id；icon 用 Unicode 符号，可任意替换）
  NAV: [
    { label: '首页', href: '#home', icon: '⌂', num: '00' },
    { label: '项目', href: '#projects', icon: '◈', num: '01' },
    { label: '灵感', href: '#ideas', icon: '✦', num: '02' },
    { label: '书签', href: '#bookmarks', icon: '⚑', num: '03' },
    { label: '知识', href: '#knowledge', icon: '◎', num: '04' },
    { label: '工具', href: '#tools', icon: '⚙', num: '05' },
    { label: '关于', href: '#about', icon: '☻', num: '06' }
  ],

  // 主题色（深空科幻风）
  THEME: {
    accent: '#00e5ff',      // 主强调色：青色
    accent2: '#7b5cff',     // 次强调色：紫色
    accent3: '#ff3d9a',     // 点缀色：品红
    bg: '#05060f',          // 背景色
    bgElevated: '#0d1024'   // 卡片背景色
  },

  // GitHub 数据源（Actions 会抓取此账号的仓库）
  GITHUB: {
    username: 'sucls',
    // 项目数据文件（由 Actions 自动生成）
    projectsData: 'data/projects.json',
    // 是否优先使用本地示例数据（线上自动读取 projects.json）
    useLocalFallback: true,
    // 排除的仓库（不展示在项目墙）—— sucls.github.io 即本站自身，必须排除
    exclude: ['sucls.github.io']
  },

  // 动画与特效开关（低配设备可关闭以提升性能）
  ANIMATION: {
    particles3d: true,      // Three.js 3D 粒子星云
    gsapScroll: true,       // GSAP 滚动动画
    cursorGlow: true,       // 鼠标跟随光晕
    konami: true,           // Konami 彩蛋
    typewriter: true        // 打字机效果
  },

  // 页面加载时的引导语（控制台彩蛋）
  CONSOLE_GREETING: '✦ 欢迎来到 sucls 的数字宇宙，按 ↑↑↓↓←→←→BA 有惊喜 ✦'
};

// 挂载到全局供其他脚本使用
window.CONFIG = CONFIG;
console.log('%c' + CONFIG.CONSOLE_GREETING, 'color:#00e5ff;font-size:14px;');
