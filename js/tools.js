/**
 * ============================================================
 *  在线工具集 —— 全部纯前端实现，数据不离开浏览器
 * ============================================================
 */
(function Tools() {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const toolViews = {
    'json-format': {
      html: `
        <div class="tool-row">
          <button class="tool-btn" data-action="format">格式化</button>
          <button class="tool-btn" data-action="minify">压缩</button>
          <button class="tool-btn secondary" data-action="clear">清空</button>
        </div>
        <textarea class="tool-area" id="tool-input" placeholder='粘贴 JSON，例如 {"name":"sucls"}' spellcheck="false"></textarea>
        <div class="tool-label">输出结果</div>
        <textarea class="tool-area" id="tool-output" readonly spellcheck="false"></textarea>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input');
        const output = root.querySelector('#tool-output');
        root.querySelector('[data-action="format"]').onclick = () => {
          try { output.value = JSON.stringify(JSON.parse(input.value), null, 2); }
          catch (e) { output.value = '✕ JSON 无效：' + e.message; }
        };
        root.querySelector('[data-action="minify"]').onclick = () => {
          try { output.value = JSON.stringify(JSON.parse(input.value)); }
          catch (e) { output.value = '✕ JSON 无效：' + e.message; }
        };
        root.querySelector('[data-action="clear"]').onclick = () => { input.value = ''; output.value = ''; };
      }
    },

    'base64': {
      html: `
        <div class="tool-row">
          <button class="tool-btn" data-action="encode">编码 → Base64</button>
          <button class="tool-btn" data-action="decode">解码 ← Base64</button>
          <button class="tool-btn secondary" data-action="swap">交换</button>
        </div>
        <div class="tool-label">输入</div>
        <textarea class="tool-area" id="tool-input" placeholder="输入文本..." spellcheck="false"></textarea>
        <div class="tool-label">输出</div>
        <textarea class="tool-area" id="tool-output" readonly spellcheck="false"></textarea>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input');
        const output = root.querySelector('#tool-output');
        root.querySelector('[data-action="encode"]').onclick = () => {
          try { output.value = btoa(unescape(encodeURIComponent(input.value))); }
          catch (e) { output.value = '✕ 编码失败：' + e.message; }
        };
        root.querySelector('[data-action="decode"]').onclick = () => {
          try { output.value = decodeURIComponent(escape(atob(input.value))); }
          catch (e) { output.value = '✕ 解码失败：内容可能不是有效 Base64'; }
        };
        root.querySelector('[data-action="swap"]').onclick = () => { const t = input.value; input.value = output.value; output.value = t; };
      }
    },

    'timestamp': {
      html: `
        <div class="tool-row">
          <button class="tool-btn" data-action="toDate">时间戳 → 日期</button>
          <button class="tool-btn" data-action="toStamp">日期 → 时间戳</button>
        </div>
        <div class="tool-label">输入（毫秒或秒级时间戳 / 日期字符串）</div>
        <input class="tool-input" id="tool-input" placeholder="例如 1734768000000 或 2026-12-21" >
        <div class="tool-label" id="result-label">结果</div>
        <div class="tool-result" id="tool-result" style="font-family:var(--font-mono);font-size:16px;color:var(--accent)"></div>
        <div class="tool-label" style="margin-top:20px">当前时间</div>
        <div id="now-display" style="font-family:var(--font-mono);color:var(--text-muted)"></div>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input');
        const result = root.querySelector('#tool-result');
        const now = root.querySelector('#now-display');
        const updateNow = () => {
          const d = new Date();
          now.innerHTML = `${d.toLocaleString('zh-CN')} <span style="color:var(--accent)">· ${d.getTime()} ms</span>`;
        };
        updateNow();
        root.querySelector('[data-action="toDate"]').onclick = () => {
          let v = input.value.trim();
          if (!v) return;
          let n = Number(v);
          if (String(v).length === 10) n *= 1000;
          const d = new Date(isNaN(n) ? v : n);
          result.textContent = isNaN(d.getTime()) ? '✕ 无效的时间' : d.toLocaleString('zh-CN') + ' · ' + d.toISOString();
        };
        root.querySelector('[data-action="toStamp"]').onclick = () => {
          const d = new Date(input.value.trim());
          result.textContent = isNaN(d.getTime()) ? '✕ 无效的日期' : `${d.getTime()} ms / ${Math.floor(d.getTime()/1000)} s`;
        };
      }
    },

    'url-encode': {
      html: `
        <div class="tool-row">
          <button class="tool-btn" data-action="encode">URL 编码</button>
          <button class="tool-btn" data-action="decode">URL 解码</button>
        </div>
        <div class="tool-label">输入</div>
        <textarea class="tool-area" id="tool-input" placeholder="输入 URL 或文本..." spellcheck="false"></textarea>
        <div class="tool-label">输出</div>
        <textarea class="tool-area" id="tool-output" readonly spellcheck="false"></textarea>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input'), output = root.querySelector('#tool-output');
        root.querySelector('[data-action="encode"]').onclick = () => output.value = encodeURIComponent(input.value);
        root.querySelector('[data-action="decode"]').onclick = () => {
          try { output.value = decodeURIComponent(input.value); } catch (e) { output.value = '✕ 解码失败'; }
        };
      }
    },

    'regex': {
      html: `
        <div class="tool-row">
          <input class="tool-input" id="regex-pattern" placeholder="正则表达式，例如 \\d+" style="flex:1;margin:0" >
          <input class="tool-input" id="regex-flags" placeholder="标志 g i m" style="width:100px;margin:0" >
        </div>
        <div class="tool-label">测试文本</div>
        <textarea class="tool-area" id="tool-input" placeholder="输入要测试的文本..." spellcheck="false"></textarea>
        <button class="tool-btn" data-action="test">运行匹配</button>
        <div class="tool-label" style="margin-top:16px">匹配结果</div>
        <div class="tool-result" id="tool-result"></div>
      `,
      bind(root) {
        const pattern = root.querySelector('#regex-pattern'), flags = root.querySelector('#regex-flags');
        const input = root.querySelector('#tool-input'), result = root.querySelector('#tool-result');
        root.querySelector('[data-action="test"]').onclick = () => {
          try {
            const re = new RegExp(pattern.value, flags.value.replace(/\s/g, ''));
            const matches = [...input.value.matchAll(re)];
            if (!matches.length) { result.innerHTML = '<span style="color:var(--text-muted)">没有匹配项</span>'; return; }
            result.innerHTML = `<span style="color:var(--accent)">找到 ${matches.length} 个匹配：</span><br>` +
              matches.slice(0, 20).map(m => `<code style="color:var(--accent2)">${esc(m[0])}</code>`).join(' · ') +
              (matches.length > 20 ? ' ...' : '');
          } catch (e) { result.innerHTML = '<span class="tool-error">✕ ' + esc(e.message) + '</span>'; }
        };
      }
    },

    'text-stats': {
      html: `
        <div class="tool-label">输入文本</div>
        <textarea class="tool-area" id="tool-input" placeholder="输入文本实时统计..." spellcheck="false" style="min-height:200px"></textarea>
        <div id="stats-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:14px"></div>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input'), grid = root.querySelector('#stats-grid');
        const update = () => {
          const v = input.value;
          const chars = v.length;
          const noSpace = v.replace(/\s/g, '').length;
          const lines = v ? v.split('\n').length : 0;
          const words = (v.match(/\S+/g) || []).length;
          const bytes = new TextEncoder().encode(v).length;
          const data = [['字符数', chars], ['不含空格', noSpace], ['单词数', words], ['行数', lines], ['字节数', bytes]];
          grid.innerHTML = data.map(([k, val]) => `
            <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:16px;text-align:center">
              <div style="font-family:var(--font-display);font-size:26px;color:var(--accent);font-weight:600">${val}</div>
              <div style="font-size:12px;color:var(--text-muted)">${k}</div>
            </div>`).join('');
        };
        input.addEventListener('input', update);
        update();
      }
    },

    'case-convert': {
      html: `
        <div class="tool-label">输入文本</div>
        <textarea class="tool-area" id="tool-input" placeholder="例如 helloWorld 或 hello_world" spellcheck="false"></textarea>
        <div class="tool-row" id="convert-buttons">
          <button class="tool-btn" data-type="camel">驼峰命名</button>
          <button class="tool-btn" data-type="snake">下划线</button>
          <button class="tool-btn" data-type="kebab">连字符</button>
          <button class="tool-btn" data-type="constant">常量大写</button>
          <button class="tool-btn" data-type="pascal">帕斯卡</button>
        </div>
        <div class="tool-label">输出</div>
        <textarea class="tool-area" id="tool-output" readonly spellcheck="false"></textarea>
      `,
      bind(root) {
        const input = root.querySelector('#tool-input'), output = root.querySelector('#tool-output');
        const words = (s) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
        root.querySelectorAll('#convert-buttons button').forEach(btn => {
          btn.onclick = () => {
            const w = words(input.value);
            const type = btn.dataset.type;
            if (type === 'camel') output.value = w.map((x,i) => i ? x[0].toUpperCase()+x.slice(1).toLowerCase() : x.toLowerCase()).join('');
            else if (type === 'pascal') output.value = w.map(x => x[0].toUpperCase()+x.slice(1).toLowerCase()).join('');
            else if (type === 'snake') output.value = w.map(x => x.toLowerCase()).join('_');
            else if (type === 'kebab') output.value = w.map(x => x.toLowerCase()).join('-');
            else if (type === 'constant') output.value = w.map(x => x.toUpperCase()).join('_');
          };
        });
      }
    },

    'color-picker': {
      html: `
        <div class="tool-label">选择颜色</div>
        <div class="tool-row">
          <input type="color" id="color-native" value="#00e5ff" style="width:60px;height:44px;border:none;background:none;cursor:pointer">
          <input class="tool-input" id="color-hex" value="#00E5FF" style="flex:1;margin:0" >
          <div class="tool-color-preview" id="color-preview"></div>
        </div>
        <div style="display:grid;gap:12px;margin-top:16px">
          <div><span class="tool-label">RGB</span><input class="tool-input" id="color-rgb" readonly></div>
          <div><span class="tool-label">HSL</span><input class="tool-input" id="color-hsl" readonly></div>
        </div>
      `,
      bind(root) {
        const native = root.querySelector('#color-native'), hexInput = root.querySelector('#color-hex');
        const preview = root.querySelector('#color-preview'), rgbOut = root.querySelector('#color-rgb'), hslOut = root.querySelector('#color-hsl');
        function update(hex) {
          hex = hex.replace('#','');
          if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
          if (!/^[0-9a-f]{6}$/i.test(hex)) return;
          const r = parseInt(hex.slice(0,2),16), g = parseInt(hex.slice(2,4),16), b = parseInt(hex.slice(4,6),16);
          native.value = '#' + hex;
          preview.style.background = '#' + hex;
          rgbOut.value = `rgb(${r}, ${g}, ${b})`;
          const [h, s, l] = rgbToHsl(r, g, b);
          hslOut.value = `hsl(${h}, ${s}%, ${l}%)`;
        }
        native.addEventListener('input', e => { hexInput.value = e.target.value.toUpperCase(); update(e.target.value); });
        hexInput.addEventListener('input', e => update(e.target.value));
        update('#00E5FF');
      }
    }
  };

  function rgbToHsl(r, g, b) {
    r/=255; g/=255; b/=255;
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    let h, s, l = (max+min)/2;
    if (max === min) { h = s = 0; }
    else {
      const d = max-min;
      s = l > 0.5 ? d/(2-max-min) : d/(max+min);
      switch(max) { case r: h = (g-b)/d+(g<b?6:0); break; case g: h = (b-r)/d+2; break; default: h = (r-g)/d+4; }
      h /= 6;
    }
    return [Math.round(h*360), Math.round(s*100), Math.round(l*100)];
  }

  function open(tool) {
    const view = toolViews[tool.id];
    if (!view) return;
    $('#tool-panel-title').textContent = tool.icon + '  ' + tool.title;
    const body = $('#tool-panel-body');
    body.innerHTML = view.html;
    view.bind(body);
    $('#tool-modal').classList.add('open');
  }

  window.Tools = { open };
})();
