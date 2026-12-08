/*!
 * plus-menu-core v1.0.0
 * 站点无关的可折叠设置/功能菜单核心：注册中心 + 配置持久化 + 面板渲染 + 键盘与无障碍。
 * 用法见 plus-menu-core.demo.js
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PlusMenu = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const ICON = {
    feature: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="m27 7.35-9-5.2a4 4 0 0 0-4 0l-9 5.2a4 4 0 0 0-2 3.46v10.38a4 4 0 0 0 2 3.46l9 5.2a4 4 0 0 0 4 0l9-5.2a4 4 0 0 0 2-3.46V10.81a4 4 0 0 0-2-3.46m-11.74-3a1.51 1.51 0 0 1 1.5 0l8.49 4.9L16 14.56 6.76 9.22Zm-9 18.17a1.51 1.51 0 0 1-.75-1.3v-9.8l9.24 5.33v10.64Zm19.48 0-8.49 4.9v-10.7l9.24-5.33v9.8a1.51 1.51 0 0 1-.75 1.3Z"/></svg>',
    setting: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="m27 7.35-9-5.2a4 4 0 0 0-4 0l-9 5.2a4 4 0 0 0-2 3.46v10.38a4 4 0 0 0 2 3.46l9 5.2a4 4 0 0 0 4 0l9-5.2a4 4 0 0 0 2-3.46V10.81a4 4 0 0 0-2-3.46m-.5 13.84a1.51 1.51 0 0 1-.75 1.3l-9 5.19a1.51 1.51 0 0 1-1.5 0l-9-5.19a1.51 1.51 0 0 1-.75-1.3V10.81a1.51 1.51 0 0 1 .75-1.3l9-5.19a1.51 1.51 0 0 1 1.5 0l9 5.19a1.51 1.51 0 0 1 .75 1.3Z"/><path d="M16 9.75A6.25 6.25 0 1 0 22.25 16 6.25 6.25 0 0 0 16 9.75m0 10A3.75 3.75 0 1 1 19.75 16 3.75 3.75 0 0 1 16 19.75"/></svg>',
    peek: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M1.85189 7.55229C2.7202 6.24218 4.79531 3.75 7.9178 3.75c3.0995 0 5.2567 2.45327 6.1877 3.77711.2029.28853.2029.65725 0 .94578-.931 1.32383-3.0882 3.77711-6.1877 3.77711-3.12249 0-5.1976-2.49218-6.06591-3.80229-.18273-.27571-.18273-.61971 0-.89542M7.9178 2.75c-3.66888 0-6.00521 2.90059-6.89945 4.24984-.404673.61057-.404674 1.38975 0 2.00032C1.91259 10.3494 4.24892 13.25 7.9178 13.25c3.6301 0 6.0493-2.842 7.0057-4.20188.4455-.63363.4455-1.46261 0-2.09624C13.9671 5.59196 11.5479 2.75 7.9178 2.75M6.00012 8c0-1.10457.89543-2 2-2s1.99998.89543 1.99998 2-.89541 2-1.99998 2-2-.89543-2-2m2-3c-1.65685 0-3 1.34315-3 3s1.34315 3 3 3c1.65686 0 2.99998-1.34315 2.99998-3S9.65698 5 8.00012 5" clip-rule="evenodd"/></svg>',
    close: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M3.28707 3.28694c.19526-.19526.51185-.19526.70711 0L8.001 7.29377l4.0079-4.00792c.1953-.19526.5119-.19526.7071 0 .1953.19526.1953.51185 0 .70711L8.70811 8.00087l4.00709 4.00703c.1952.1953.1952.5119 0 .7071-.1953.1953-.5119.1953-.7071 0L8.001 8.70798 3.99504 12.7139c-.19526.1953-.51184.1953-.70711 0-.19526-.1952-.19526-.5118 0-.7071l4.00596-4.00593-4.00682-4.00682c-.19526-.19526-.19526-.51184 0-.70711" clip-rule="evenodd"/></svg>'
  };

  const DEFAULT_TEXT = {
    feature: '功能',
    setting: '设置',
    menu: '脚本菜单',
    currentPage: '当前页面',
    all: '全部',
    notApplicable: '当前页面不生效',
    close: '关闭',
    peek: '预览页面',
    filter: '按页面类型筛选',
    empty: '没有可显示的条目',
    reset: '恢复默认'
  };

  const OPTION_TYPES = new Set(['bool', 'text', 'number', 'select', 'array']);
  const BOOL_PROPS = new Set(['hidden', 'disabled', 'checked', 'selected']);
  const FOCUS_KEYS = ['menuOpen', 'menuClose', 'menuPeek', 'filter', 'featureId', 'settingSwitch', 'settingOptions', 'optionBool', 'optionClose', 'optionsReset', 'optionSetting'];

  function h(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const key of Object.keys(attrs || {})) {
      const value = attrs[key];
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'html') node.innerHTML = value;
      else if (BOOL_PROPS.has(key)) node[key] = !!value;
      else node.setAttribute(key, String(value));
    }
    for (const child of [].concat(children || [])) if (child) node.appendChild(child);
    return node;
  }

  function same(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function isTextControl(node) {
    if (!(node instanceof HTMLElement)) return false;
    const tag = node.tagName;
    if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return tag === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(node.type);
  }

  function resolveStorage(custom) {
    if (custom && typeof custom.get === 'function' && typeof custom.set === 'function') return custom;
    if (typeof GM_getValue === 'function' && typeof GM_setValue === 'function') {
      return { get: (key, fallback) => GM_getValue(key, fallback), set: (key, value) => GM_setValue(key, value) };
    }
    return {
      get(key, fallback) {
        try {
          const raw = localStorage.getItem(key);
          return raw === null ? fallback : JSON.parse(raw);
        } catch (err) {
          return fallback;
        }
      },
      set(key, value) {
        try {
          localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
          /* 隐私模式等场景下写入失败，忽略 */
        }
      }
    };
  }

  function resolveStyleInjector(custom) {
    if (typeof custom === 'function') return custom;
    if (typeof GM_addStyle === 'function') {
      return (css) => {
        try {
          return GM_addStyle(css) || null;
        } catch (err) {
          return null;
        }
      };
    }
    return () => null;
  }

  function create(userOptions) {
    const opt = Object.assign({ id: 'plus', side: 'left', theme: 'auto', zIndex: 99999 }, userOptions);
    const NS = String(opt.id || 'plus');
    const text = Object.assign({}, DEFAULT_TEXT, opt.text);
    const storageKey = opt.storageKey || `${NS}-menu-config-v1`;
    const storage = resolveStorage(opt.storage);
    const injectCSS = resolveStyleInjector(opt.addStyle);
    const report = (err) => {
      console.error(`[${NS}]`, err);
      if (typeof opt.onError === 'function') opt.onError(err);
    };

    const pageTypeMap = new Map();
    const settings = new Map();
    const features = new Map();
    const filters = { feature: 'current', setting: 'current' };
    const optionPanelId = `${NS}-option-panel`;

    let pageTypes = new Set();
    let config = loadConfig();
    let mounted = false;
    let root = null;
    let menus = {};
    let toggles = {};
    let optionPanel = null;
    let openKind = null;
    let optionSettingId = null;
    let listeners = null;

    function loadConfig() {
      const loaded = { enabled: {}, options: {} };
      const raw = storage.get(storageKey, null);
      if (raw && typeof raw === 'object') {
        if (raw.enabled && typeof raw.enabled === 'object') loaded.enabled = Object.assign({}, raw.enabled);
        if (raw.options && typeof raw.options === 'object') loaded.options = Object.assign({}, raw.options);
      }
      return loaded;
    }

    function saveConfig() {
      storage.set(storageKey, config);
    }

    function addStyle(id, css) {
      const existing = document.getElementById(id);
      if (existing) existing.remove();
      let node = injectCSS(css);
      if (!node) {
        node = document.createElement('style');
        node.textContent = css;
        (document.head || document.documentElement).appendChild(node);
      }
      node.id = id;
      return node;
    }

    function coreCSS() {
      const dark = '--pm-bg:#1f2126;--pm-fg:#e6e6e6;--pm-muted:#9aa0a6;--pm-border:#33363c;--pm-hover:#2a2d33;--pm-on:#4caf50;--pm-off:#4b5563;--pm-shadow:0 .2em 1em rgba(0,0,0,.5)';
      return `
.${NS}-app{
  --pm-bg:#fff;--pm-fg:#111;--pm-muted:#6b7280;--pm-border:#e5e7eb;--pm-hover:#f3f4f6;
  --pm-on:#80c783;--pm-off:#d1d5db;--pm-accent:#fb7299;--pm-shadow:0 .2em 1em rgba(0,0,0,.15);
  --pm-z:${Number(opt.zIndex) || 99999};
  font:16px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  color:var(--pm-fg);
}
.${NS}-app[data-theme="dark"]{${dark}}
@media (prefers-color-scheme:dark){.${NS}-app[data-theme="auto"]{${dark}}}
.${NS}-app *,.${NS}-app *::before,.${NS}-app *::after{box-sizing:border-box}
:where(.${NS}-app button){font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.${NS}-app :focus-visible{outline:2px solid var(--pm-accent);outline-offset:2px}
.${NS}-app input,.${NS}-app select,.${NS}-app textarea{user-select:text}

.${NS}-menu-toggle{
  position:fixed;top:calc(50% - 2.5em);z-index:calc(var(--pm-z) - 1);
  display:grid;row-gap:1em;padding:1em 0;
  transform:translateX(-50%);transition:transform .3s ease;
}
.${NS}-app[data-side="right"] .${NS}-menu-toggle{right:0;transform:translateX(50%)}
.${NS}-menu-toggle:hover,.${NS}-menu-toggle:focus-within{transform:none}
.${NS}-menu-toggle__item{
  display:grid;place-items:center;padding:.5em;border-radius:50%;
  background:var(--pm-bg);box-shadow:var(--pm-shadow);fill:var(--pm-muted);
  transition:fill .2s ease,opacity .2s ease;
}
.${NS}-menu-toggle__item:hover{fill:var(--pm-fg)}
.${NS}-menu-toggle__item[aria-expanded="true"]{opacity:.4}
.${NS}-menu-toggle__item svg{display:block;width:1.5em;height:1.5em}

.${NS}-menu{
  position:fixed;top:2em;bottom:2em;left:1em;z-index:var(--pm-z);
  display:flex;flex-direction:column;width:min(22em,90vw);
  background:var(--pm-bg);border:1px solid var(--pm-border);border-radius:.5em;box-shadow:var(--pm-shadow);
  transform:translateX(-200%);visibility:hidden;pointer-events:none;
  transition:transform .3s ease,visibility 0s linear .3s;
}
.${NS}-app[data-side="right"] .${NS}-menu{left:auto;right:1em;transform:translateX(200%)}
.${NS}-menu.${NS}-is-open{transform:none;visibility:visible;pointer-events:auto;transition-delay:0s}
.${NS}-menu.${NS}-is-peeking,
.${NS}-menu:has([data-menu-peek]:hover){background:transparent;border-color:transparent;box-shadow:none}
.${NS}-menu.${NS}-is-peeking > :not(.${NS}-menu-header),
.${NS}-menu:has([data-menu-peek]:hover) > :not(.${NS}-menu-header){opacity:0;pointer-events:none}
.${NS}-menu.${NS}-is-peeking > .${NS}-menu-header,
.${NS}-menu:has([data-menu-peek]:hover) > .${NS}-menu-header{background:var(--pm-bg);border:1px solid var(--pm-border);border-radius:.5em}

.${NS}-menu-header{
  display:flex;align-items:center;justify-content:space-between;gap:.5em;
  padding:.6em .8em;border-bottom:1px solid var(--pm-border);
}
.${NS}-menu-header__title{display:flex;align-items:center;gap:.5em;margin:0;font-size:1em;font-weight:600}
.${NS}-menu-header__title svg{width:1.4em;height:1.4em;fill:currentColor}
.${NS}-menu-header__btns{display:flex;gap:.3em}
.${NS}-menu-header__btn{display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:.35em;fill:currentColor}
.${NS}-menu-header__btn:hover,.${NS}-menu-header__btn[aria-pressed="true"]{background:var(--pm-hover)}
.${NS}-menu-header__btn svg{width:1.2em;height:1.2em}

.${NS}-menu-filter{display:flex;flex-wrap:wrap;gap:.35em;padding:.6em .8em;border-bottom:1px solid var(--pm-border)}
.${NS}-filter-chip{
  display:inline-flex;align-items:center;gap:.35em;padding:.25em .6em;
  border:1px solid var(--pm-border);border-radius:1em;font-size:.8em;color:var(--pm-muted);
}
.${NS}-filter-chip:hover{background:var(--pm-hover)}
.${NS}-filter-chip[aria-pressed="true"]{color:var(--pm-fg);border-color:currentColor;background:var(--pm-hover)}
.${NS}-filter-chip__dot,.${NS}-tag__dot{flex:none;width:.6em;height:.6em;border-radius:50%}
.${NS}-filter-chip__count{opacity:.7}

.${NS}-menu-body{flex:1;min-height:0;overflow-y:auto;padding:.6em .8em}
.${NS}-menu-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:.3em}
.${NS}-menu-empty{margin:1em 0;text-align:center;font-size:.85em;color:var(--pm-muted)}

.${NS}-chip{flex:none;width:.8em;height:.8em;border-radius:4px}
.${NS}-badge{flex:none;padding:.1em .45em;border-radius:.5em;font-size:.7em;color:var(--pm-muted);background:var(--pm-hover)}
.${NS}-is-off .${NS}-setting-item__name,.${NS}-is-off .${NS}-feature-item__name{opacity:.55}

.${NS}-feature-item{
  display:flex;align-items:center;gap:.6em;width:100%;padding:.55em .8em;text-align:left;
  border:1px solid var(--pm-border);border-radius:1em;
}
.${NS}-feature-item:hover{background:var(--pm-hover)}
.${NS}-feature-item__name,.${NS}-setting-item__name{font-size:.85em;font-weight:500}

.${NS}-setting-item{
  display:flex;align-items:center;justify-content:space-between;gap:.5em;
  padding:.15em .4em .15em .8em;border-bottom:1px dashed var(--pm-border);
}
.${NS}-setting-item__title{display:flex;align-items:center;gap:.6em;flex:1;min-width:0;padding:.5em 0;text-align:left}
.${NS}-switch{
  flex:none;position:relative;width:2.4em;height:1.4em;border-radius:1em;
  background:var(--pm-off);transition:background-color .2s ease;
}
.${NS}-switch::after{
  content:"";position:absolute;top:50%;left:.15em;width:1.1em;height:1.1em;border-radius:50%;
  background:#fff;box-shadow:0 0 2px rgba(0,0,0,.35);transform:translateY(-50%);transition:transform .2s ease;
}
.${NS}-switch[aria-checked="true"]{background:var(--pm-on)}
.${NS}-switch[aria-checked="true"]::after{transform:translate(1em,-50%)}
.${NS}-switch:disabled{opacity:.5;cursor:not-allowed}

.${NS}-option-panel{
  position:absolute;top:0;bottom:0;left:100%;width:min(22em,80vw);
  display:flex;flex-direction:column;overflow:hidden;
  background:var(--pm-bg);border:1px solid var(--pm-border);border-left:0;border-radius:0 .5em .5em 0;box-shadow:var(--pm-shadow);
}
.${NS}-app[data-side="right"] .${NS}-option-panel{
  left:auto;right:100%;border-left:1px solid var(--pm-border);border-right:0;border-radius:.5em 0 0 .5em;
}
.${NS}-option-panel[hidden]{display:none}
.${NS}-option-panel__header{
  display:flex;align-items:center;justify-content:space-between;gap:.5em;
  padding:.6em .8em;border-bottom:1px solid var(--pm-border);
}
.${NS}-option-panel__title{margin:0;font-size:.9em;font-weight:600}
.${NS}-option-panel__tags{display:flex;flex-wrap:wrap;gap:.3em;padding:.6em .8em 0}
.${NS}-tag{display:inline-flex;align-items:center;gap:.3em;font-size:.75em;color:var(--pm-muted)}
.${NS}-option-panel__body{
  flex:1;min-height:0;overflow-y:auto;padding:.7em .8em;
  display:flex;flex-direction:column;gap:.8em;
}
.${NS}-option-panel__desc{margin:0;font-size:.8em;color:var(--pm-muted);white-space:pre-wrap;overflow-wrap:anywhere}
.${NS}-option-panel__footer{padding:.6em .8em;border-top:1px solid var(--pm-border)}
.${NS}-option-item{display:flex;flex-direction:column;gap:.3em}
.${NS}-option-item__label{font-size:.85em;font-weight:500}
.${NS}-option-item__desc{font-size:.75em;color:var(--pm-muted)}
.${NS}-control{
  width:100%;padding:.4em .5em;font:inherit;font-size:.85em;color:inherit;
  background:var(--pm-bg);border:1px solid var(--pm-border);border-radius:.35em;
}
textarea.${NS}-control{min-height:6em;resize:vertical}
.${NS}-control:disabled{opacity:.6;cursor:not-allowed}
.${NS}-btn{padding:.35em .8em;border:1px solid var(--pm-border);border-radius:.35em;font-size:.8em}
.${NS}-btn:hover:not(:disabled){background:var(--pm-hover)}
.${NS}-btn:disabled{opacity:.5;cursor:not-allowed}

@media (prefers-reduced-motion:reduce){.${NS}-app *{transition:none !important}}
`;
    }

    function normalizeSorts(value) {
      const list = Array.isArray(value) ? value : [value];
      return list.filter(type => typeof type === 'string' && type.trim()).map(type => type.trim());
    }

    function normalizeOptionValue(def, value) {
      const fallback = def.value;
      switch (def.type) {
        case 'bool':
          return typeof value === 'boolean' ? value : !!fallback;
        case 'number': {
          const num = typeof value === 'number' ? value : Number(value);
          return Number.isFinite(num) ? num : Number(fallback) || 0;
        }
        case 'text':
          return typeof value === 'string' ? value : String(fallback === undefined ? '' : fallback);
        case 'select':
          return (def.choices || []).some(choice => choice.value === value) ? value : fallback;
        case 'array': {
          const list = Array.isArray(value) ? value : Array.isArray(fallback) ? fallback : [];
          return list.map(item => String(item).trim()).filter(Boolean);
        }
        default:
          return value === undefined ? fallback : value;
      }
    }

    function normalizeOptions(list) {
      if (!Array.isArray(list)) return [];
      const defs = [];
      for (const raw of list) {
        if (!raw || typeof raw.name !== 'string' || !raw.name) {
          report(new Error('选项缺少 name'));
          continue;
        }
        const def = {
          name: raw.name,
          displayName: raw.displayName || raw.displayname || raw.name,
          type: OPTION_TYPES.has(raw.type) ? raw.type : 'text',
          value: raw.value,
          choices: Array.isArray(raw.choices)
            ? raw.choices.map(choice => ({ value: choice.value, label: choice.label === undefined ? String(choice.value) : choice.label }))
            : null,
          readonly: !!raw.readonly,
          description: raw.description || ''
        };
        if (def.type === 'select' && !def.choices) {
          report(new Error(`选项 "${raw.name}" 是 select 但没有 choices，已按 text 处理`));
          def.type = 'text';
        }
        defs.push(def);
      }
      return defs;
    }

    function isApplicable(sorts) {
      if (sorts.includes('all')) return true;
      if (pageTypes.size === 0) return true;
      return sorts.some(type => pageTypes.has(type));
    }

    function colorOf(type) {
      const def = pageTypeMap.get(type);
      return def && def.color ? def.color : '#9aa0a6';
    }

    function nameOf(type) {
      const def = pageTypeMap.get(type);
      return def && def.name ? def.name : type;
    }

    function contextOf(s) {
      return {
        options: Object.assign({}, s.values),
        pageTypes: new Set(pageTypes),
        signal: s.controller ? s.controller.signal : null
      };
    }

    function injectSettingCSS(s) {
      if (!s.css) return;
      let css = '';
      try {
        css = s.css.call(s.logic, { options: Object.assign({}, s.values) }) || '';
      } catch (err) {
        report(err);
      }
      if (css.trim()) s.styleEl = addStyle(`${NS}-setting-css-${s.id}`, css);
    }

    function removeSettingCSS(s) {
      if (s.styleEl) {
        s.styleEl.remove();
        s.styleEl = null;
      }
    }

    function startSetting(s) {
      s.running = true;
      s.controller = new AbortController();
      injectSettingCSS(s);
      if (!s.init) return;
      try {
        const result = s.init.call(s.logic, contextOf(s));
        if (result && typeof result.then === 'function') result.catch(report);
      } catch (err) {
        report(err);
      }
    }

    function stopSetting(s) {
      s.running = false;
      if (s.controller) {
        s.controller.abort();
        s.controller = null;
      }
      try {
        if (s.destroy) s.destroy.call(s.logic, contextOf(s));
      } catch (err) {
        report(err);
      }
      removeSettingCSS(s);
    }

    function applySetting(s) {
      const shouldRun = s.enabled && isApplicable(s.sorts);
      if (shouldRun === s.running) return;
      if (shouldRun) startSetting(s);
      else stopSetting(s);
    }

    function reapplySetting(s, changedName) {
      if (!s.running) return;
      if (s.onOptionsChange) {
        try {
          const result = s.onOptionsChange.call(s.logic, Object.assign(contextOf(s), { changed: changedName || null }));
          if (result && typeof result.then === 'function') result.catch(report);
        } catch (err) {
          report(err);
        }
        return;
      }
      stopSetting(s);
      startSetting(s);
    }

    function setOption(id, name, value) {
      const s = settings.get(id);
      if (!s) return;
      const def = s.options.find(item => item.name === name);
      if (!def || def.readonly) return;
      const next = normalizeOptionValue(def, value);
      if (same(s.values[name], next)) return;
      s.values[name] = next;
      config.options[id] = Object.assign({}, config.options[id], { [name]: next });
      saveConfig();
      reapplySetting(s, name);
      if (mounted && optionSettingId === id) {
        const control = findOptionControl(id, name);
        if (control) syncControl(control, def, next);
        updateResetState(s);
      }
    }

    function resetOptions(id) {
      const s = settings.get(id);
      if (!s) return;
      let changed = false;
      for (const def of s.options) {
        if (def.readonly) continue;
        const fallback = normalizeOptionValue(def, undefined);
        if (!same(s.values[def.name], fallback)) {
          s.values[def.name] = fallback;
          changed = true;
        }
      }
      if (!changed) return;
      config.options[id] = Object.assign({}, s.values);
      saveConfig();
      reapplySetting(s, null);
      if (mounted && optionSettingId === id) renderOptionPanel();
    }

    function setEnabled(id, enabled) {
      const s = settings.get(id);
      if (!s) return;
      s.enabled = !!enabled;
      config.enabled[id] = s.enabled;
      saveConfig();
      applySetting(s);
      if (!mounted) return;
      const control = findByDataset('settingSwitch', id);
      if (control) control.setAttribute('aria-checked', String(s.enabled));
    }

    function runFeature(id) {
      const f = features.get(id);
      if (!f) return;
      try {
        const result = f.run.call(f.logic, { pageTypes: new Set(pageTypes) });
        if (result && typeof result.then === 'function') result.catch(report);
      } catch (err) {
        report(err);
      }
    }

    function itemsOf(kind) {
      return kind === 'feature' ? [...features.values()] : [...settings.values()];
    }

    function matchesFilter(kind, item) {
      const filter = filters[kind];
      if (filter === 'all') return true;
      if (filter === 'current') return isApplicable(item.sorts);
      return item.sorts.includes(filter);
    }

    function chipFor(sorts) {
      const colors = sorts.map(colorOf);
      const chip = h('span', { class: `${NS}-chip`, 'aria-hidden': 'true' });
      chip.style.background = colors.length > 1
        ? `conic-gradient(${colors.map((color, i) => `${color} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`).join(',')})`
        : colors[0];
      return chip;
    }

    function badgeFor() {
      return h('span', { class: `${NS}-badge`, text: text.notApplicable });
    }

    function featureItem(f) {
      const applicable = isApplicable(f.sorts);
      const children = [chipFor(f.sorts), h('span', { class: `${NS}-feature-item__name`, text: f.name })];
      if (!applicable) children.push(badgeFor());
      return h('li', { class: applicable ? '' : `${NS}-is-off` }, [
        h('button', { class: `${NS}-feature-item`, type: 'button', 'data-feature-id': f.id }, children)
      ]);
    }

    function settingItem(s) {
      const applicable = isApplicable(s.sorts);
      const nameId = `${NS}-setting-name-${s.id}`;
      const children = [
        chipFor(s.sorts),
        h('span', { class: `${NS}-setting-item__name`, id: nameId, text: s.name })
      ];
      if (!applicable) children.push(badgeFor());
      return h('li', { class: `${NS}-setting-item${applicable ? '' : ` ${NS}-is-off`}` }, [
        h('button', {
          class: `${NS}-setting-item__title`,
          type: 'button',
          'data-setting-options': s.id,
          'aria-expanded': String(optionSettingId === s.id),
          'aria-controls': optionPanelId
        }, children),
        h('button', {
          class: `${NS}-switch`,
          type: 'button',
          role: 'switch',
          'aria-checked': String(s.enabled),
          'aria-labelledby': nameId,
          'data-setting-switch': s.id
        })
      ]);
    }

    function renderFilters(kind) {
      const container = menus[kind].querySelector(`.${NS}-menu-filter`);
      const items = itemsOf(kind);
      const defs = [
        { key: 'current', name: text.currentPage, color: null, count: items.filter(item => isApplicable(item.sorts)).length },
        { key: 'all', name: text.all, color: null, count: items.length }
      ];
      for (const def of pageTypeMap.values()) {
        const count = items.filter(item => item.sorts.includes(def.type)).length;
        if (count) defs.push({ key: def.type, name: def.name, color: def.color, count });
      }
      container.replaceChildren(...defs.map(def => {
        const children = [];
        if (def.color) children.push(h('span', { class: `${NS}-filter-chip__dot`, 'aria-hidden': 'true', style: `background:${def.color}` }));
        children.push(h('span', { text: def.name }));
        children.push(h('span', { class: `${NS}-filter-chip__count`, text: String(def.count) }));
        return h('button', {
          class: `${NS}-filter-chip`,
          type: 'button',
          'data-filter': def.key,
          'aria-pressed': String(filters[kind] === def.key)
        }, children);
      }));
    }

    function renderList(kind) {
      const menu = menus[kind];
      const list = menu.querySelector(`.${NS}-menu-list`);
      const empty = menu.querySelector(`.${NS}-menu-empty`);
      const items = itemsOf(kind).filter(item => matchesFilter(kind, item));
      list.replaceChildren(...items.map(item => (kind === 'feature' ? featureItem(item) : settingItem(item))));
      empty.hidden = items.length > 0;
    }

    function optionControl(s, def, labelId, descId) {
      const attrs = { 'data-option-setting': s.id, 'data-option-name': def.name, 'aria-labelledby': labelId };
      if (descId) attrs['aria-describedby'] = descId;
      if (def.readonly) attrs.disabled = true;
      const value = s.values[def.name];
      if (def.type === 'bool') {
        return h('button', Object.assign({
          class: `${NS}-switch`,
          type: 'button',
          role: 'switch',
          'aria-checked': String(!!value),
          'data-option-bool': ''
        }, attrs));
      }
      if (def.type === 'array') {
        return h('textarea', Object.assign({ class: `${NS}-control`, rows: '4', spellcheck: 'false', text: value.join('\n') }, attrs));
      }
      if (def.type === 'select') {
        const select = h('select', Object.assign({ class: `${NS}-control` }, attrs),
          def.choices.map(choice => h('option', { value: String(choice.value), text: choice.label })));
        select.value = String(value);
        return select;
      }
      return h('input', Object.assign({
        class: `${NS}-control`,
        type: def.type === 'number' ? 'number' : 'text',
        value: String(value)
      }, attrs));
    }

    function optionItem(s, def) {
      const labelId = `${NS}-option-${s.id}-${def.name}`;
      const descId = def.description ? `${labelId}-desc` : null;
      const children = [
        h('span', { class: `${NS}-option-item__label`, id: labelId, text: def.displayName }),
        optionControl(s, def, labelId, descId)
      ];
      if (descId) children.push(h('span', { class: `${NS}-option-item__desc`, id: descId, text: def.description }));
      return h('div', { class: `${NS}-option-item` }, children);
    }

    function renderOptionPanel() {
      const s = settings.get(optionSettingId);
      if (!s) return;
      const titleId = `${NS}-option-panel-title`;
      optionPanel.setAttribute('aria-labelledby', titleId);
      optionPanel.replaceChildren(
        h('div', { class: `${NS}-option-panel__header` }, [
          h('h3', { class: `${NS}-option-panel__title`, id: titleId, text: s.name }),
          h('button', { class: `${NS}-menu-header__btn`, type: 'button', 'data-option-close': '', 'aria-label': text.close, html: ICON.close })
        ]),
        h('div', { class: `${NS}-option-panel__tags` }, s.sorts.map(type => h('span', { class: `${NS}-tag` }, [
          h('span', { class: `${NS}-tag__dot`, 'aria-hidden': 'true', style: `background:${colorOf(type)}` }),
          h('span', { text: nameOf(type) })
        ]))),
        h('div', { class: `${NS}-option-panel__body` }, [
          ...s.options.map(def => optionItem(s, def)),
          s.description ? h('p', { class: `${NS}-option-panel__desc`, text: s.description }) : null
        ]),
        h('div', { class: `${NS}-option-panel__footer` }, [
          h('button', { class: `${NS}-btn`, type: 'button', 'data-options-reset': s.id, text: text.reset })
        ])
      );
      updateResetState(s);
    }

    function updateResetState(s) {
      const button = optionPanel.querySelector('[data-options-reset]');
      if (!button) return;
      button.disabled = s.options.every(def => def.readonly || same(s.values[def.name], normalizeOptionValue(def, undefined)));
    }

    function findOptionControl(id, name) {
      const nodes = optionPanel.querySelectorAll('[data-option-name]');
      for (const node of nodes) {
        if (node.dataset.optionSetting === id && node.dataset.optionName === name) return node;
      }
      return null;
    }

    function syncControl(node, def, value) {
      if (def.type === 'bool') node.setAttribute('aria-checked', String(!!value));
      else if (def.type === 'array') node.value = value.join('\n');
      else node.value = String(value);
    }

    function readControl(node, def) {
      if (def.type === 'number') return node.value === '' ? undefined : Number(node.value);
      if (def.type === 'array') return node.value.split('\n');
      return node.value;
    }

    function openOptionPanel(id) {
      const s = settings.get(id);
      if (!s) return;
      closeOptionPanel();
      optionSettingId = id;
      renderOptionPanel();
      optionPanel.hidden = false;
      const trigger = findByDataset('settingOptions', id);
      if (trigger) trigger.setAttribute('aria-expanded', 'true');
      const first = getFocusables(optionPanel)[0];
      if (first) first.focus();
    }

    function closeOptionPanel(options) {
      if (!optionSettingId) return false;
      const id = optionSettingId;
      optionSettingId = null;
      optionPanel.hidden = true;
      optionPanel.replaceChildren();
      const trigger = findByDataset('settingOptions', id);
      if (trigger) {
        trigger.setAttribute('aria-expanded', 'false');
        if (options && options.restoreFocus) trigger.focus();
      }
      return true;
    }

    function toggleOptionPanel(id) {
      if (optionSettingId === id) closeOptionPanel();
      else openOptionPanel(id);
    }

    function kebab(attr) {
      return attr.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
    }

    function findByDataset(attr, value) {
      const nodes = root.querySelectorAll(`[data-${kebab(attr)}]`);
      for (const node of nodes) {
        if (node.dataset[attr] === value) return node;
      }
      return null;
    }

    function focusKeyOf(node) {
      if (!node || !root || !root.contains(node)) return null;
      for (const attr of FOCUS_KEYS) {
        if (node.hasAttribute(`data-${kebab(attr)}`)) return [attr, node.dataset[attr] || ''];
      }
      return null;
    }

    function preservingFocus(fn) {
      const key = mounted ? focusKeyOf(document.activeElement) : null;
      fn();
      if (!key || !root) return;
      const next = findByDataset(key[0], key[1]);
      if (next && next !== document.activeElement && !next.disabled) next.focus();
    }

    function renderAll() {
      if (!mounted) return;
      preservingFocus(() => {
        for (const kind of ['feature', 'setting']) {
          renderFilters(kind);
          renderList(kind);
        }
        if (optionSettingId) renderOptionPanel();
      });
    }

    function getFocusables(scope) {
      return [...scope.querySelectorAll('button, input, select, textarea, [tabindex]')]
        .filter(node => !node.disabled && node.tabIndex !== -1 && node.getClientRects().length > 0);
    }

    function openMenu(kind) {
      if (openKind === kind) return;
      if (openKind) closeMenu();
      openKind = kind;
      const menu = menus[kind];
      closeOptionPanel();
      menu.classList.add(`${NS}-is-open`);
      menu.inert = false;
      menu.removeAttribute('inert');
      toggles[kind].setAttribute('aria-expanded', 'true');
      const first = getFocusables(menu)[0];
      if (first) first.focus();
      else menu.focus();
    }

    function closeMenu(options) {
      if (!openKind) return false;
      const kind = openKind;
      openKind = null;
      closeOptionPanel();
      const menu = menus[kind];
      menu.classList.remove(`${NS}-is-open`);
      menu.inert = true;
      menu.setAttribute('inert', '');
      toggles[kind].setAttribute('aria-expanded', 'false');
      if (options && options.restoreFocus) toggles[kind].focus();
      return true;
    }

    function togglePeek(button) {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      button.closest(`.${NS}-menu`).classList.toggle(`${NS}-is-peeking`, on);
    }

    function setFilter(kind, key) {
      if (filters[kind] === key) return;
      filters[kind] = key;
      closeOptionPanel();
      preservingFocus(() => {
        renderFilters(kind);
        renderList(kind);
      });
    }

    function onClick(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const open = target.closest('[data-menu-open]');
      if (open) {
        if (openKind === open.dataset.menuOpen) closeMenu();
        else openMenu(open.dataset.menuOpen);
        return;
      }
      if (target.closest('[data-menu-close]')) {
        closeMenu({ restoreFocus: true });
        return;
      }
      const peek = target.closest('[data-menu-peek]');
      if (peek) {
        togglePeek(peek);
        return;
      }
      const chip = target.closest('[data-filter]');
      if (chip) {
        const menu = chip.closest('[data-menu-kind]');
        if (menu) setFilter(menu.dataset.menuKind, chip.dataset.filter);
        return;
      }
      const feature = target.closest('[data-feature-id]');
      if (feature) {
        runFeature(feature.dataset.featureId);
        return;
      }
      const settingSwitch = target.closest('[data-setting-switch]');
      if (settingSwitch) {
        setEnabled(settingSwitch.dataset.settingSwitch, settingSwitch.getAttribute('aria-checked') !== 'true');
        return;
      }
      const optionTrigger = target.closest('[data-setting-options]');
      if (optionTrigger) {
        toggleOptionPanel(optionTrigger.dataset.settingOptions);
        return;
      }
      const optionBool = target.closest('[data-option-bool]');
      if (optionBool) {
        setOption(optionBool.dataset.optionSetting, optionBool.dataset.optionName, optionBool.getAttribute('aria-checked') !== 'true');
        return;
      }
      if (target.closest('[data-option-close]')) {
        closeOptionPanel({ restoreFocus: true });
        return;
      }
      const reset = target.closest('[data-options-reset]');
      if (reset) resetOptions(reset.dataset.optionsReset);
    }

    function onChange(event) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const id = target.dataset.optionSetting;
      const name = target.dataset.optionName;
      if (!id || !name) return;
      const s = settings.get(id);
      if (!s) return;
      const def = s.options.find(item => item.name === name);
      if (!def) return;
      setOption(id, name, readControl(target, def));
    }

    function onKeydown(event) {
      const key = event.key;
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
      if (isTextControl(event.target)) return;
      const scope = event.target instanceof Element ? event.target.closest(`.${NS}-menu`) : null;
      if (!scope) return;
      const list = getFocusables(scope);
      if (!list.length) return;
      const index = list.indexOf(document.activeElement);
      let next;
      if (key === 'Home') next = list[0];
      else if (key === 'End') next = list[list.length - 1];
      else if (key === 'ArrowDown') next = list[index < 0 ? 0 : Math.min(index + 1, list.length - 1)];
      else next = list[index <= 0 ? 0 : index - 1];
      if (next && next !== document.activeElement) {
        event.preventDefault();
        next.focus();
      }
    }

    function onDocumentKeydown(event) {
      if (event.key !== 'Escape' || !openKind) return;
      if (root && !root.contains(event.target) && isTextControl(event.target)) return;
      event.preventDefault();
      if (!closeOptionPanel({ restoreFocus: true })) closeMenu({ restoreFocus: true });
    }

    function buildMenu(kind) {
      const menu = h('section', {
        class: `${NS}-menu ${NS}-menu--${kind}`,
        id: `${NS}-${kind}-menu`,
        role: 'dialog',
        tabindex: '-1',
        'aria-label': text[kind],
        'data-menu-kind': kind
      });
      menu.inert = true;
      menu.setAttribute('inert', '');
      menu.append(
        h('header', { class: `${NS}-menu-header` }, [
          h('h2', { class: `${NS}-menu-header__title`, html: ICON[kind] }, [h('span', { text: text[kind] })]),
          h('div', { class: `${NS}-menu-header__btns` }, [
            h('button', { class: `${NS}-menu-header__btn`, type: 'button', 'data-menu-peek': '', 'aria-pressed': 'false', 'aria-label': text.peek, html: ICON.peek }),
            h('button', { class: `${NS}-menu-header__btn`, type: 'button', 'data-menu-close': '', 'aria-label': text.close, html: ICON.close })
          ])
        ]),
        h('div', { class: `${NS}-menu-filter`, role: 'group', 'aria-label': text.filter }),
        h('div', { class: `${NS}-menu-body` }, [
          h('ul', { class: `${NS}-menu-list` }),
          h('p', { class: `${NS}-menu-empty`, text: text.empty, hidden: true })
        ])
      );
      return menu;
    }

    function build() {
      root = h('div', { class: `${NS}-app`, 'data-side': opt.side, 'data-theme': opt.theme });
      const toggle = h('div', { class: `${NS}-menu-toggle`, role: 'group', 'aria-label': text.menu });
      for (const kind of ['feature', 'setting']) {
        toggles[kind] = h('button', {
          class: `${NS}-menu-toggle__item`,
          type: 'button',
          'data-menu-open': kind,
          'aria-haspopup': 'dialog',
          'aria-expanded': 'false',
          'aria-controls': `${NS}-${kind}-menu`,
          'aria-label': text[kind],
          html: ICON[kind]
        });
        toggle.appendChild(toggles[kind]);
      }
      root.appendChild(toggle);
      for (const kind of ['feature', 'setting']) {
        menus[kind] = buildMenu(kind);
        root.appendChild(menus[kind]);
      }
      optionPanel = h('div', { class: `${NS}-option-panel`, id: optionPanelId, hidden: true });
      menus.setting.appendChild(optionPanel);
    }

    function mount() {
      if (mounted) return Promise.resolve(api);
      if (!document.body) {
        return new Promise(resolve => {
          document.addEventListener('DOMContentLoaded', () => resolve(mount()), { once: true });
        });
      }
      addStyle(`${NS}-core-style`, coreCSS());
      build();
      listeners = new AbortController();
      const signal = { signal: listeners.signal };
      root.addEventListener('click', onClick, signal);
      root.addEventListener('change', onChange, signal);
      root.addEventListener('keydown', onKeydown, signal);
      document.addEventListener('keydown', onDocumentKeydown, signal);
      document.body.appendChild(root);
      mounted = true;
      renderAll();
      for (const s of settings.values()) applySetting(s);
      return Promise.resolve(api);
    }

    function destroy() {
      if (!mounted) return;
      mounted = false;
      listeners.abort();
      listeners = null;
      for (const s of settings.values()) if (s.running) stopSetting(s);
      root.remove();
      root = null;
      menus = {};
      toggles = {};
      optionPanel = null;
      openKind = null;
      optionSettingId = null;
      const style = document.getElementById(`${NS}-core-style`);
      if (style) style.remove();
    }

    function definePageTypes(list) {
      for (const def of list || []) {
        if (!def || typeof def.type !== 'string' || !def.type) continue;
        pageTypeMap.set(def.type, { type: def.type, name: def.name || def.type, color: def.color || '#9aa0a6' });
      }
      renderAll();
    }

    function setPageTypes(types) {
      pageTypes = new Set((types ? [...types] : []).filter(type => type !== 'all'));
      for (const s of settings.values()) applySetting(s);
      renderAll();
    }

    function registerSetting(id, logic) {
      if (typeof id !== 'string' || !id.trim() || !logic || typeof logic !== 'object') {
        report(new Error('registerSetting: 需要 (id, 配置对象)'));
        return false;
      }
      if (typeof logic.name !== 'string' || !logic.name) {
        report(new Error(`registerSetting("${id}"): name 必须是字符串`));
        return false;
      }
      const sorts = normalizeSorts(logic.sorts === undefined ? logic.sort : logic.sorts);
      if (!sorts.length) {
        report(new Error(`registerSetting("${id}"): sorts 必须是非空字符串或数组`));
        return false;
      }
      if (settings.has(id)) report(new Error(`registerSetting("${id}"): 已存在，将被覆盖`));

      const s = {
        id,
        name: logic.name,
        sorts,
        description: logic.description || '',
        options: normalizeOptions(logic.options),
        css: typeof logic.css === 'function' ? logic.css : null,
        init: typeof logic.init === 'function' ? logic.init : null,
        destroy: typeof logic.destroy === 'function' ? logic.destroy : null,
        onOptionsChange: typeof logic.onOptionsChange === 'function' ? logic.onOptionsChange : null,
        logic,
        values: {},
        enabled: !!config.enabled[id],
        running: false,
        styleEl: null,
        controller: null
      };
      const stored = config.options[id] && typeof config.options[id] === 'object' ? config.options[id] : {};
      for (const def of s.options) s.values[def.name] = normalizeOptionValue(def, stored[def.name]);

      settings.set(id, s);
      if (mounted) {
        renderAll();
        applySetting(s);
      }
      return true;
    }

    function registerFeature(id, logic) {
      if (typeof id !== 'string' || !id.trim() || !logic || typeof logic !== 'object') {
        report(new Error('registerFeature: 需要 (id, 配置对象)'));
        return false;
      }
      if (typeof logic.name !== 'string' || !logic.name) {
        report(new Error(`registerFeature("${id}"): name 必须是字符串`));
        return false;
      }
      if (typeof logic.run !== 'function') {
        report(new Error(`registerFeature("${id}"): run 必须是函数`));
        return false;
      }
      const sorts = normalizeSorts(logic.sorts === undefined ? logic.sort : logic.sorts);
      if (!sorts.length) {
        report(new Error(`registerFeature("${id}"): sorts 必须是非空字符串或数组`));
        return false;
      }
      if (features.has(id)) report(new Error(`registerFeature("${id}"): 已存在，将被覆盖`));

      features.set(id, { id, name: logic.name, sorts, run: logic.run, logic });
      renderAll();
      return true;
    }

    const api = {
      version: '1.0.0',
      registerSetting,
      registerFeature,
      definePageTypes,
      setPageTypes,
      mount,
      destroy,
      open: openMenu,
      close: () => closeMenu({ restoreFocus: true }),
      isEnabled: (id) => !!settings.get(id)?.enabled,
      setEnabled,
      getOptions: (id) => Object.assign({}, settings.get(id)?.values),
      setOption,
      get pageTypes() {
        return new Set(pageTypes);
      }
    };
    return api;
  }

  return { create, version: '1.0.0' };
});
