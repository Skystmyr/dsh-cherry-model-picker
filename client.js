// dsh-cherry-model-picker — Cherry Studio style grouped model picker for DeepSeek Harness.
// Occupies conversation.input.model, providing automatic family/provider/custom grouping,
// capability filter pills, version-descending sorting, collapsible groups, keyboard navigation,
// and portaled reasoning effort controls.
window.__ModuleLoader__.load({
  id: 'dsh-cherry-model-picker',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const ReactDOM = require('react-dom')
    const h = React.createElement
    const {
      useState,
      useEffect,
      useLayoutEffect,
      useCallback,
      useRef,
      useMemo,
      useSyncExternalStore,
    } = React

    const CSS_ID = 'dsh-cherry-model-picker/picker.css'
    const NS = 'cherry-model-picker'
    const STORAGE_KEY = 'dsh-cherry-model-picker.prefs'

    // ---- Locales -----------------------------------------------------------
    const zh = {
      'picker.placeholder': '选择模型',
      'picker.searchPlaceholder': '搜索模型…',
      'picker.searchEmpty': '没有匹配的模型。',
      'picker.noFavorites': '还没有收藏任何模型，点击模型左侧 ☆ 即可收藏。',
      'picker.clearFilters': '清空筛选',
      'picker.empty': '暂无可用模型。',
      'picker.loading': '正在加载模型列表…',
      'picker.retry': '重新加载',
      'picker.unavailable': '此会话暂不可切换模型',
      'picker.selectFailed': '选择失败：{message}',
      'picker.effortFailed': '切换推理强度失败：{message}',
      'picker.groupFailed': '{name} 加载失败：{message}',
      'picker.failuresSummary': '{count} 个渠道加载失败',
      'picker.catalogError': '模型目录读取失败：{message}',
      'picker.modeFamily': '按家族',
      'picker.modeProvider': '按渠道',
      'picker.modeCustom': '自定义分组',
      'picker.manageGroups': '配置分组规则',
      'picker.backToList': '返回模型列表',
      'picker.expand': '切换面板宽度',
      'picker.newGroupName': '分组名称（如：主力编程）',
      'picker.newGroupRules': '自动匹配关键词（逗号分隔，如：claude, gpt-5, deepseek）',
      'picker.addGroup': '添加分组',
      'picker.saveGroup': '保存修改',
      'picker.cancelEdit': '取消',
      'picker.editGroup': '编辑',
      'picker.deleteGroup': '删除',
      'picker.noCustomGroups': '尚未创建自定义分组。添加关键词规则后，每次渠道更新的新模型都会自动归入对应分组。',
      'picker.customEmptyTitle': '尚未配置自定义分组规则',
      'picker.customEmptyCta': '去配置分组规则',
      'picker.rulesHint': '匹配规则：{rules}',
      'picker.unmatchedGroup': '其他（自动归类）',
      'picker.resetDefaults': '重置默认设置',
      'picker.confirmReset': '确认重置？',
      'picker.favoriteOnly': '仅看收藏',
      'picker.favoritesGroup': '常用收藏',
      'picker.teamTitle': '智能体团队协作',
      'picker.teamOn': '已开启',
      'picker.teamOff': '未开启',
      'picker.teamToggleLabel': '开启智能体团队协作',
      'picker.teamDescription': '通过共享任务板协调多个智能体的分工与进度，复杂任务表现更佳，token 开销也相应更高。',
      'picker.teamFailed': '无法确认智能体团队协作设置已保存，请重试：{message}',
      'picker.teamDisableTitle': '确认关闭智能体团队协作？',
      'picker.teamDisableDescription': '对话过程中关闭智能体团队协作，将停止共享任务工具和团队协调指令。',
      'picker.teamDisableWarning': '关闭后可能影响缓存复用、增加后续 token 用量与开销，并影响当前任务的协作效果。',
      'picker.teamCancel': '取消',
      'picker.teamConfirmDisable': '确认关闭',
      'picker.cap.vision': '视觉',
      'picker.cap.audio': '音频',
      'picker.cap.video': '视频',
      'picker.cap.reasoning': '推理',
      'picker.cap.tools': '工具',
      'picker.cap.web': '联网',
      'picker.cap.free': '免费',
      'provider.account': 'DeepSeek 账号',
      'model.effortLabel': '推理强度',
      'model.effortDefault': '默认',
      'model.effortMax': '最强',
      'model.effortOff': '关闭思考',
    }

    const en = {
      'picker.placeholder': 'Select a model',
      'picker.searchPlaceholder': 'Search models…',
      'picker.searchEmpty': 'No matching models.',
      'picker.noFavorites': 'No favorite models yet. Click ☆ beside any model to favorite it.',
      'picker.clearFilters': 'Clear filters',
      'picker.empty': 'No models available.',
      'picker.loading': 'Loading model list…',
      'picker.retry': 'Reload',
      'picker.unavailable': 'Model selection is unavailable for this session',
      'picker.selectFailed': 'Selection failed: {message}',
      'picker.effortFailed': 'Failed to change effort: {message}',
      'picker.groupFailed': '{name} failed to load: {message}',
      'picker.failuresSummary': '{count} provider(s) failed to load',
      'picker.catalogError': 'Model catalog failed to load: {message}',
      'picker.modeFamily': 'Family',
      'picker.modeProvider': 'Provider',
      'picker.modeCustom': 'Custom',
      'picker.manageGroups': 'Configure groups',
      'picker.backToList': 'Back to models',
      'picker.expand': 'Toggle panel width',
      'picker.newGroupName': 'Group name (e.g. Coding)',
      'picker.newGroupRules': 'Auto-match keywords (comma-separated, e.g. claude, deepseek)',
      'picker.addGroup': 'Add group',
      'picker.saveGroup': 'Save changes',
      'picker.cancelEdit': 'Cancel',
      'picker.editGroup': 'Edit',
      'picker.deleteGroup': 'Delete',
      'picker.noCustomGroups': 'No custom groups yet. Add keyword rules so newly synced models automatically land in the right group.',
      'picker.customEmptyTitle': 'No custom group rules yet',
      'picker.customEmptyCta': 'Configure group rules',
      'picker.rulesHint': 'Rules: {rules}',
      'picker.unmatchedGroup': 'Other (Auto)',
      'picker.resetDefaults': 'Reset defaults',
      'picker.confirmReset': 'Confirm reset?',
      'picker.favoriteOnly': 'Favorites',
      'picker.favoritesGroup': 'Favorites',
      'picker.teamTitle': 'Agent teamwork',
      'picker.teamOn': 'On',
      'picker.teamOff': 'Off',
      'picker.teamToggleLabel': 'Enable agent teamwork',
      'picker.teamDescription': 'Coordinate work and progress across agents with a shared task board for better results on complex tasks, with correspondingly higher token costs.',
      'picker.teamFailed': 'Could not confirm the agent teamwork setting was saved. Try again: {message}',
      'picker.teamDisableTitle': 'Disable agent teamwork?',
      'picker.teamDisableDescription': 'Disabling agent teamwork during a conversation stops the use of shared task tools and team coordination instructions.',
      'picker.teamDisableWarning': 'Disabling it may affect cache reuse, increase subsequent token usage and costs, and affect collaboration on the current task.',
      'picker.teamCancel': 'Cancel',
      'picker.teamConfirmDisable': 'Disable',
      'picker.cap.vision': 'Vision',
      'picker.cap.audio': 'Audio',
      'picker.cap.video': 'Video',
      'picker.cap.reasoning': 'Reasoning',
      'picker.cap.tools': 'Tools',
      'picker.cap.web': 'Web',
      'picker.cap.free': 'Free',
      'provider.account': 'Account',
      'model.effortLabel': 'Effort',
      'model.effortDefault': 'Default',
      'model.effortMax': 'Max',
      'model.effortOff': 'Thinking off',
    }

    const EMPTY_DIRECTORY_SNAPSHOT = Object.freeze({
      groups: [],
      current: null,
      pending: null,
      status: 'idle',
      error: null,
      failures: [],
    })
    const EMPTY_CATALOG_SNAPSHOT = Object.freeze({ value: null, status: 'idle', error: null })
    const NOOP_SUBSCRIBE = () => () => {}

    // ---- Persistence -------------------------------------------------------
    function loadPrefs() {
      const defaults = {
        mode: 'family', // 'family' | 'provider' | 'custom'
        wide: false,
        collapsed: {},
        favorites: [],
        customGroups: [], // [{ id, name, rules: string[] }]
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return defaults
        const parsed = JSON.parse(raw)
        return {
          mode: ['family', 'provider', 'custom'].includes(parsed.mode) ? parsed.mode : 'family',
          wide: Boolean(parsed.wide),
          collapsed: parsed.collapsed && typeof parsed.collapsed === 'object' ? parsed.collapsed : {},
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((x) => typeof x === 'string') : [],
          customGroups: Array.isArray(parsed.customGroups)
            ? parsed.customGroups.filter((g) => g && typeof g.id === 'string' && typeof g.name === 'string' && Array.isArray(g.rules))
            : [],
        }
      } catch {
        return defaults
      }
    }

    function savePrefs(next) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore storage quota errors
      }
    }

    // ---- Model Normalization, Family Detection & Version Sorting -----------
    function stripVendorPath(base) {
      let s = String(base ?? '').trim()
      for (let i = 0; i < 2; i += 1) {
        const cut = s.indexOf('/')
        if (cut <= 0) break
        const head = s.slice(0, cut)
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(head)) break
        const rest = s.slice(cut + 1).trim()
        if (rest === '') break
        s = rest
      }
      return s
    }

    const DECORATION = /(?:[\s·・|/_\-]+)(?:x\s*\d+(?:\.\d+)?(?:\s*[→>\-–]\s*x?\d+(?:\.\d+)?)?|免费|free)\s*$/i
    const DATE_STAMP = /(?:[\s\-_·・|]+)?(\d{4})\s*$/

    function splitDecoration(base) {
      let s = String(base ?? '').trim()
      const parts = []
      for (let i = 0; i < 4; i += 1) {
        const match = DECORATION.exec(s)
        if (match === null) break
        parts.unshift(s.slice(match.index).replace(/^[\s·・|/_\-]+/, '').trim())
        s = s.slice(0, match.index).trim()
      }
      const date = DATE_STAMP.exec(s)
      if (date !== null) {
        const head = s.slice(0, date.index).trim()
        if (head !== '' && /[A-Za-z\u4e00-\u9fff]/.test(head)) {
          parts.unshift(date[1])
          s = head
        }
      }
      return { name: s, decoration: parts.filter((p) => p !== '').join(' · ') }
    }

    const FAMILY_RULES = [
      { id: 'deepseek', label: 'DeepSeek', color: '#4D6BFE', re: /\bdeepseek\b|深度求索/i },
      { id: 'gemini', label: 'Gemini', color: '#4285F4', re: /\bgemini\b|\bgemma\b/i },
      { id: 'claude', label: 'Claude', color: '#D97757', re: /\bclaude\b|\banthropic\b/i },
      { id: 'openai', label: 'GPT / OpenAI', color: '#10A37F', re: /\b(gpt|chatgpt|o1|o3|o4|codex)\b/i },
      { id: 'qwen', label: 'Qwen', color: '#615CED', re: /\b(qwen|qwq)\b|通义|千问/i },
      { id: 'glm', label: 'GLM', color: '#3B82F6', re: /\b(glm|chatglm)\b|智谱/i },
      { id: 'kimi', label: 'Kimi', color: '#14B8A6', re: /\b(kimi|moonshot)\b/i },
      { id: 'minimax', label: 'MiniMax', color: '#EC4899', re: /\b(minimax|abab)\b/i },
      { id: 'grok', label: 'Grok', color: '#64748B', re: /\bgrok\b/i },
      { id: 'doubao', label: 'Doubao', color: '#0EA5E9', re: /\b(doubao|seed)\b|豆包/i },
      { id: 'llama', label: 'Llama', color: '#0668E1', re: /\bllama\b/i },
      { id: 'mistral', label: 'Mistral', color: '#F97316', re: /\b(mistral|mixtral|codestral|pixtral)\b/i },
      { id: 'hunyuan', label: 'Hunyuan', color: '#2563EB', re: /\bhunyuan\b|混元/i },
      { id: 'step', label: 'StepFun', color: '#8B5CF6', re: /\bstep[-\s]?\d/i },
    ]

    const FAMILY_ORDER = new Map(FAMILY_RULES.map((r, i) => [r.id, i]))

    function detectFamily(modelId, modelName) {
      const combined = `${modelName ?? ''} ${modelId ?? ''}`
      for (const rule of FAMILY_RULES) {
        if (rule.re.test(combined)) return { id: rule.id, label: rule.label, color: rule.color }
      }
      const stripped = stripVendorPath(modelName || modelId)
      const m = /^([A-Za-z][A-Za-z0-9]{1,15})/.exec(stripped)
      if (m) {
        const raw = m[1]
        const id = raw.toLowerCase()
        const label = raw.charAt(0).toUpperCase() + raw.slice(1)
        return { id: `auto:${id}`, label, color: '#6B7280' }
      }
      return { id: 'other', label: 'Other', color: '#6B7280' }
    }

    function versionKeyOf(name) {
      let text = stripVendorPath(name)
      text = text.replace(/\d+(?:\.\d+)?\s*[bB](?![a-z])/g, ' ')
      let stamp = null
      const fullDate = /[-_\s]+((?:19|20)\d{2})[-_\s]+(\d{1,2})[-_\s]+(\d{1,2})\s*$/.exec(text)
      if (fullDate !== null) {
        stamp = Number(fullDate[1]) * 10000 + Number(fullDate[2]) * 100 + Number(fullDate[3])
        text = text.slice(0, fullDate.index)
      } else {
        const shortStamp = /[-_\s]+(\d{3,4})\s*$/.exec(text)
        if (shortStamp !== null && /\d/.test(text.slice(0, shortStamp.index))) {
          stamp = Number(shortStamp[1])
          text = text.slice(0, shortStamp.index)
        }
      }
      const firstDigit = text.search(/\d/)
      const head = firstDigit < 0 ? text : text.slice(0, firstDigit)
      const tail = firstDigit < 0 ? '' : text.slice(firstDigit)
      const parts = []
      for (const match of tail.matchAll(/\d+(?:\.\d+)*/g)) {
        for (const piece of match[0].split('.')) parts.push(Number(piece))
      }
      const normalize = (v) => v.toLowerCase().replace(/[*.]/g, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
      const family = normalize(head)
      const suffix = normalize(tail.replace(/\d+(?:\.\d+)*/g, ' '))
      return {
        family: family === '' ? normalize(stripVendorPath(name)) : family,
        parts,
        suffix,
        stamp,
      }
    }

    function compareModelsDescending(left, right) {
      const aName = stripVendorPath(left.cleanName || left.model.name || left.model.id)
      const bName = stripVendorPath(right.cleanName || right.model.name || right.model.id)
      const a = versionKeyOf(aName)
      const b = versionKeyOf(bName)
      const byFam = a.family.localeCompare(b.family, 'zh-Hans-CN')
      if (byFam !== 0) return byFam
      const depth = Math.max(a.parts.length, b.parts.length)
      for (let i = 0; i < depth; i += 1) {
        const x = a.parts[i]
        const y = b.parts[i]
        if (x === undefined && y === undefined) break
        if (x === undefined) return 1
        if (y === undefined) return -1
        if (x !== y) return y - x
      }
      const bySuffix = a.suffix.localeCompare(b.suffix, 'zh-Hans-CN')
      if (bySuffix !== 0) return bySuffix
      const aStamp = a.stamp ?? -1
      const bStamp = b.stamp ?? -1
      if (aStamp !== bStamp) return bStamp - aStamp
      return aName.localeCompare(bName, 'zh-Hans-CN')
    }

    // ---- Capability Detection (Cherry Studio style badges) -----------------
    const CAP_DEFS = [
      { id: 'vision', labelKey: 'picker.cap.vision', color: '#10b981', bg: 'rgba(16,185,129,0.14)', badgeOrder: 2 },
      { id: 'audio', labelKey: 'picker.cap.audio', color: '#06b6d4', bg: 'rgba(6,182,212,0.14)', badgeOrder: 4 },
      { id: 'video', labelKey: 'picker.cap.video', color: '#8b5cf6', bg: 'rgba(139,92,246,0.14)', badgeOrder: 5 },
      { id: 'reasoning', labelKey: 'picker.cap.reasoning', color: '#6366f1', bg: 'rgba(99,102,241,0.14)', badgeOrder: 3 },
      { id: 'tools', labelKey: 'picker.cap.tools', color: '#f59e0b', bg: 'rgba(245,158,11,0.14)', badgeOrder: 6 },
      { id: 'web', labelKey: 'picker.cap.web', color: '#0ea5e9', bg: 'rgba(14,165,233,0.14)', badgeOrder: 1 },
      { id: 'free', labelKey: 'picker.cap.free', color: '#16a34a', bg: 'rgba(22,163,74,0.14)', badgeOrder: 0 },
    ]
    // Row badge priority ensures distinguishing tags (free, web, vision, reasoning) are never crowded out by tools.
    const ROW_CAP_DEFS = [...CAP_DEFS].sort((a, b) => a.badgeOrder - b.badgeOrder)

    function detectCapabilities(providerId, model) {
      const caps = new Set()
      const mods = Array.isArray(model.inputModalities) ? model.inputModalities : []
      const raw = `${model.id ?? ''} ${model.name ?? ''} ${model.description ?? ''}`
      const badgeText = typeof model.badge?.text === 'string'
        ? model.badge.text
        : (model.badge?.text?.zh || model.badge?.text?.en || '')

      if (
        mods.includes('image') ||
        /\b(vision|vl|omni|gpt-4o|gpt-5|gpt-6|claude-(3|4|5)|gemini|glm-4v|glm-5|kimi-k|grok-[234]|pixtral|qvq)\b/i.test(raw)
      ) {
        caps.add('vision')
      }
      if (mods.includes('audio') || /\b(audio|omni|gemini-[234]|whisper|speech)\b/i.test(raw)) {
        caps.add('audio')
      }
      if (mods.includes('video') || /\b(video|omni|gemini-[234]|qwen.*vl)\b/i.test(raw)) {
        caps.add('video')
      }
      // Trust catalog reasoning metadata first; avoid broad \bpro\b false positives.
      if (
        (Array.isArray(model.reasoning?.efforts) && model.reasoning.efforts.length > 0) ||
        model.capabilities?.reasoning === true ||
        /\b(r1|reasoner|thinking|think|o1|o3|o4|qwq|qvq|neon|helium|deepseek-v4|claude-(3\.7|4|5)|glm-5|kimi-k[23]|qwen3)\b/i.test(raw)
      ) {
        caps.add('reasoning')
      }
      // Prefer explicit tool metadata; otherwise only tag explicit tool/agentic models or modern function-calling families.
      const explicitTools = model.capabilities?.tools ?? model.supportsTools ?? model.toolCalling
      if (explicitTools === true) {
        caps.add('tools')
      } else if (
        explicitTools !== false &&
        !/\b(embedding|embed|rerank|tts|whisper|dall-e|imagen|flux|midjourney|search-only)\b/i.test(raw) &&
        /\b(tools?|function|agent|codex|gpt-(4|5|6)|o[34]|claude-(3|4|5)|gemini-[234]|deepseek-(chat|v[34]|reasoner)|qwen[23]|glm-[45]|kimi-k|minimax-m|grok-[34]|mistral-large)\b/i.test(raw)
      ) {
        caps.add('tools')
      }
      if (model.capabilities?.web === true || /\b(search|online|web|sonar|perplexity|grounding)\b/i.test(raw)) {
        caps.add('web')
      }
      if (
        providerId === 'our-free-model' ||
        providerId === 'our-free-model-region' ||
        /\bfree\b|免费|:free/i.test(`${raw} ${badgeText}`)
      ) {
        caps.add('free')
      }
      return caps
    }

    function CapIcon({ id, size = 12 }) {
      const common = { width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
      switch (id) {
        case 'vision':
          return h('svg', common,
            h('path', { d: 'M1.5 8s2.5-4 6.5-4 6.5 4 6.5 4-2.5 4-6.5 4-6.5-4-6.5-4Z' }),
            h('circle', { cx: '8', cy: '8', r: '1.8' }),
          )
        case 'audio':
          return h('svg', common,
            h('path', { d: 'M3 10V8a5 5 0 0 1 10 0v2' }),
            h('rect', { x: '2', y: '9.5', width: '2.5', height: '4', rx: '1' }),
            h('rect', { x: '11.5', y: '9.5', width: '2.5', height: '4', rx: '1' }),
          )
        case 'video':
          return h('svg', common,
            h('rect', { x: '1.8', y: '4', width: '8.5', height: '8', rx: '1.6' }),
            h('path', { d: 'M10.3 6.6L14 4.5v7l-3.7-2.1' }),
          )
        case 'reasoning':
          return h('svg', common,
            h('path', { d: 'M5.5 11.2h5M6.3 13.5h3.4M8 2a4 4 0 0 0-2.5 7.1c.4.4.7 1 .7 1.6h3.6c0-.6.3-1.2.7-1.6A4 4 0 0 0 8 2Z' }),
          )
        case 'tools':
          return h('svg', common,
            h('path', { d: 'M10.8 2.6a3.2 3.2 0 0 0-3.9 4.3L2.8 11a1.3 1.3 0 0 0 1.8 1.8l4.1-4.1a3.2 3.2 0 0 0 4.3-3.9l-1.9 1.9-1.8-1.8 1.5-2.3Z' }),
          )
        case 'web':
          return h('svg', common,
            h('circle', { cx: '8', cy: '8', r: '6' }),
            h('path', { d: 'M2.2 8h11.6M8 2a9 9 0 0 1 2.4 6A9 9 0 0 1 8 14a9 9 0 0 1-2.4-6A9 9 0 0 1 8 2Z' }),
          )
        case 'free':
        default:
          return h('svg', common,
            h('path', { d: 'M8 2l1.6 3.7L13.5 7l-3.9 1.3L8 12l-1.6-3.7L2.5 7l3.9-1.3L8 2Z' }),
          )
      }
    }

    // ---- Reasoning Effort --------------------------------------------------
    const EFFORT_RANK = {
      disabled: 0, none: 0, off: 0,
      minimal: 1, light: 1, low: 1,
      medium: 2, balanced: 2,
      high: 3, deep: 3,
      xhigh: 3.5, 'extra-high': 3.5,
      max: 4, ultra: 4,
    }
    const EFFORT_MAX = 4

    function effortStrength(id) {
      if (id === undefined || id === null) return -1
      return EFFORT_RANK[String(id).toLowerCase()] ?? 2
    }

    function strongestEffort(reasoning) {
      const efforts = reasoning?.efforts
      if (!Array.isArray(efforts) || efforts.length === 0) return undefined
      let best = efforts[0]
      for (const level of efforts) if (effortStrength(level.id) > effortStrength(best.id)) best = level
      return best
    }

    function defaultEffortFor(reasoning) {
      const efforts = Array.isArray(reasoning?.efforts) ? reasoning.efforts : []
      const positive = efforts.filter((level) => effortStrength(level.id) > 0)
      if (positive.length > 0) {
        let best = positive[0]
        for (const level of positive) if (effortStrength(level.id) > effortStrength(best.id)) best = level
        return best.id
      }
      return reasoning?.defaultEffort
    }

    function effectiveEffortFor(current, reasoning) {
      const levels = reasoning?.efforts
      if (!Array.isArray(levels) || levels.length === 0) return undefined
      const chosen = current?.reasoningEffort
      if (chosen !== undefined && levels.some((level) => level.id === chosen)) return chosen
      return defaultEffortFor(reasoning)
    }

    function orderModelProviders(groups) {
      const rank = (group) => (group.id === 'deepseek-account' ? 0 : group.id === 'deepseek-official' ? 1 : 2)
      return [...groups].sort((left, right) => rank(left) - rank(right))
    }

    function clampViewport(value, size, margin) {
      return Math.max(margin, Math.min(value, size - margin))
    }

    // ---- Styles (official DSH theme tokens only, light/dark safe) ----------
    const CSS = `
.cmp_root{min-width:0;max-width:100%;position:relative;display:inline-flex;align-items:center;gap:4px}
.cmp_controls{min-width:0;max-width:100%;display:inline-flex;align-items:center;gap:4px}
.cmp_trigger{border-radius:var(--dsw-radius-sm,6px);min-width:0;max-width:min(360px,45cqw);height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:transparent;border:none;outline:none;align-items:center;gap:5px;padding:0 6px 0 8px;font-size:13px;font-weight:400;line-height:20px;display:inline-flex;font-family:inherit}
.cmp_trigger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_trigger:disabled{color:var(--dsw-alias-state-idle-primary);cursor:default}
.cmp_triggerDot{display:inline-block;width:7px;height:7px;border-radius:50%;flex:none}
.cmp_triggerLabel{display:inline;text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}
.cmp_chevron{color:var(--dsw-alias-label-secondary);flex:none;transition:transform .14s}
.cmp_chevron[data-open="true"]{transform:rotate(180deg)}
.cmp_menu{z-index:1100;width:392px;max-width:calc(100vw - 24px);max-height:min(540px,100vh - 88px);background-color:var(--dsw-alias-bg-base);background-image:linear-gradient(var(--dsw-alias-bg-overlay),var(--dsw-alias-bg-overlay));-webkit-backdrop-filter:blur(22px) saturate(125%);backdrop-filter:blur(22px) saturate(125%);border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md,12px);box-shadow:var(--dsw-elevation-prominent,0 12px 32px rgba(0,0,0,.22));color:var(--dsw-alias-label-primary);flex-direction:column;display:flex;position:fixed;overflow:hidden;font-size:13px;transition:width .16s ease}
.cmp_menu[data-wide="true"]{width:540px}
.cmp_searchWrap{display:flex;align-items:center;gap:8px;padding:10px 12px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
.cmp_searchIcon{color:var(--dsw-alias-label-secondary);flex:none}
.cmp_searchInput{flex:1;min-width:0;border:none;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none;padding:2px 0}
.cmp_searchInput::placeholder{color:var(--dsw-alias-label-secondary);opacity:.78}
.cmp_clearBtn{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;padding:0 4px;font-size:14px;line-height:1}
.cmp_clearBtn:hover{color:var(--dsw-alias-label-primary)}
.cmp_toolbar{display:flex;flex-direction:column;gap:6px;padding:8px 10px 6px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
.cmp_pills{display:flex;flex-wrap:wrap;gap:5px}
.cmp_pill{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 8px;border-radius:999px;border:1px solid transparent;background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1;cursor:pointer;font-family:inherit;transition:background .12s,border-color .12s,color .12s}
.cmp_pill:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 13%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_pill[data-active="true"]{border-color:currentColor;font-weight:600}
.cmp_modeRow{display:flex;align-items:center;justify-content:space-between;gap:6px}
.cmp_modes{display:inline-flex;gap:2px;background:var(--dsw-alias-bg-layer-2);padding:2px;border-radius:7px}
.cmp_modeBtn{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:3px 9px;border-radius:5px;cursor:pointer}
.cmp_modeBtn[data-active="true"]{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.cmp_favToggle{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:3px 7px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.cmp_favToggle:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.cmp_favToggle[data-active="true"]{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 15%,transparent);font-weight:600}
.cmp_list{flex:1;min-height:120px;overflow-y:auto;padding:4px 6px;scrollbar-width:thin}
.cmp_group{margin-bottom:4px}
.cmp_groupHead{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;border:none;background-color:var(--dsw-alias-bg-base);background-image:linear-gradient(var(--dsw-alias-bg-overlay),var(--dsw-alias-bg-overlay));padding:6px 8px 5px;cursor:pointer;text-align:left;font-family:inherit;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:650;border-radius:6px}
.cmp_groupHead:hover{color:var(--dsw-alias-label-primary)}
.cmp_groupChevron{font-size:10px;width:12px;text-align:center;flex:none;transition:transform .12s}
.cmp_groupChevron[data-collapsed="true"]{transform:rotate(-90deg)}
.cmp_groupDot{width:7px;height:7px;border-radius:50%;flex:none}
.cmp_groupTitle{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_groupCount{font-size:10.5px;font-weight:500;color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);padding:1px 6px;border-radius:999px;flex:none}
.cmp_item{display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;cursor:pointer;min-width:0;line-height:18px;margin:1px 0}
.cmp_item:hover,.cmp_item[data-highlight="true"]{background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cmp_item[data-current="true"]{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,transparent)}
.cmp_item[data-current="true"][data-highlight="true"]{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent)}
.cmp_star{border:none;background:transparent;padding:0 2px;cursor:pointer;font-size:12px;color:var(--dsw-alias-state-idle-primary);flex:none;line-height:1}
.cmp_star:hover{color:var(--dsw-alias-state-warn-primary)}
.cmp_star[data-fav="true"]{color:var(--dsw-alias-state-warn-primary)}
.cmp_itemMain{flex:1;min-width:0;display:flex;align-items:center;gap:6px;overflow:hidden}
.cmp_itemName{text-overflow:ellipsis;white-space:nowrap;overflow:hidden;font-size:13px;color:var(--dsw-alias-label-primary)}
.cmp_providerTag{font-size:10.5px;color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);padding:1px 5px;border-radius:4px;flex:none;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_decTag{font-size:10.5px;color:var(--dsw-alias-label-secondary);opacity:.85;flex:none;white-space:nowrap}
.cmp_caps{display:inline-flex;align-items:center;gap:3px;flex:none}
.cmp_capBadge{display:inline-flex;align-items:center;justify-content:center;width:20px;height:18px;border-radius:999px;flex:none}
.cmp_check{width:14px;text-align:center;color:var(--dsw-alias-brand-primary);font-size:12px;flex:none}
.cmp_footer{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-top:1px solid var(--dsw-alias-border-l1);flex:none}
.cmp_footerBtn{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:12px;display:inline-flex;align-items:center;gap:6px;padding:4px 6px;border-radius:6px}
.cmp_footerBtn:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_footerBtn[data-danger="true"]{color:var(--dsw-alias-state-error-primary);font-weight:600}
.cmp_manager{flex:1;overflow-y:auto;padding:10px 12px;display:flex;flex-direction:column;gap:10px}
.cmp_form{display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:8px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1)}
.cmp_formActions{display:flex;align-items:center;gap:6px}
.cmp_input{width:100%;box-sizing:border-box;height:28px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;padding:0 8px;outline:none}
.cmp_input:focus{border-color:var(--dsw-alias-brand-primary)}
.cmp_primaryBtn{height:26px;padding:0 12px;border-radius:6px;border:1px solid var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.cmp_primaryBtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--dsw-alias-bg-layer-2))}
.cmp_primaryBtn:disabled{opacity:.45;cursor:default}
.cmp_secondaryBtn{height:26px;padding:0 10px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.cmp_secondaryBtn:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_cgCard{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cmp_cgInfo{min-width:0;flex:1}
.cmp_cgName{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cmp_cgRules{font-size:11px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_cgActions{display:inline-flex;align-items:center;gap:2px;flex:none}
.cmp_editBtn{border:none;background:transparent;color:var(--dsw-alias-brand-primary);cursor:pointer;font:inherit;font-size:11.5px;padding:3px 6px;border-radius:4px}
.cmp_editBtn:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.cmp_delBtn{border:none;background:transparent;color:var(--dsw-alias-state-error-primary);cursor:pointer;font:inherit;font-size:11.5px;padding:3px 6px;border-radius:4px}
.cmp_delBtn:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}
.cmp_strip{color:var(--dsw-alias-label-secondary);padding:14px 10px;font-size:12px;line-height:18px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
.cmp_guideCard{margin:8px 4px;padding:14px 12px;border-radius:10px;border:1px dashed var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.cmp_guideTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cmp_guideDesc{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.cmp_error{color:var(--dsw-alias-state-error-primary);display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;font-size:12px;border-top:1px solid var(--dsw-alias-border-l1)}
.cmp_failures{border-top:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);padding:5px 10px;font-size:11.5px;color:var(--dsw-alias-label-secondary);display:flex;flex-direction:column;gap:4px}
.cmp_failuresHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cmp_failuresToggle{border:none;background:transparent;color:var(--dsw-alias-state-warn-primary);cursor:pointer;font:inherit;font-weight:600;padding:0;display:inline-flex;align-items:center;gap:4px}
.cmp_failuresList{display:flex;flex-direction:column;gap:2px;max-height:76px;overflow-y:auto;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cmp_retry{background:transparent;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);cursor:pointer;font-size:11px;padding:2px 8px;border-radius:4px;flex:none;font-family:inherit}
.cmp_retry:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.cmp_spinner{width:10px;height:10px;border-radius:50%;border:1.5px solid currentColor;border-top-color:transparent;display:inline-block;animation:cmp_spin .7s linear infinite;flex:none}
@keyframes cmp_spin{to{transform:rotate(360deg)}}
.cmp_effort{position:relative;display:inline-flex;align-items:center;min-width:0;flex:none}
.cmp_effortBtn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 7px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;cursor:pointer;font-family:inherit;white-space:nowrap}
.cmp_effortBtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_effortBtn:disabled{opacity:.55;cursor:default}
.cmp_effortMenu{position:fixed;min-width:120px;max-width:calc(100vw - 24px);background-color:var(--dsw-alias-bg-base);background-image:linear-gradient(var(--dsw-alias-bg-overlay),var(--dsw-alias-bg-overlay));-webkit-backdrop-filter:blur(20px) saturate(120%);backdrop-filter:blur(20px) saturate(120%);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.22));padding:4px;z-index:1200;display:flex;flex-direction:column;gap:1px}
.cmp_effortItem{border:none;background:transparent;color:var(--dsw-alias-label-primary);text-align:left;padding:5px 8px;border-radius:5px;cursor:pointer;font-size:12px;line-height:16px;font-family:inherit;white-space:nowrap;display:flex;align-items:center;justify-content:space-between;gap:8px}
.cmp_effortItem:hover,.cmp_effortItem[data-highlight="true"]{background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cmp_effortCheck{color:var(--dsw-alias-brand-primary);font-size:11px}
.cmp_toast{position:fixed;z-index:1250;max-width:min(360px,calc(100vw - 24px));padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-state-error-primary);box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.22));font-size:12px;display:flex;align-items:center;gap:8px}
.cmp_teamRow{display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;border:none;border-top:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);padding:8px 12px;font-size:12.5px;line-height:18px;cursor:pointer;font-family:inherit;text-align:left;flex:none}
.cmp_teamRow:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}
.cmp_teamRowLabel{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_teamRowState{font-size:11px;color:var(--dsw-alias-label-secondary);flex:none}
.cmp_teamRowState[data-on="true"]{color:var(--dsw-alias-state-success-primary)}
.cmp_teamRowChevron{color:var(--dsw-alias-label-secondary);font-size:14px;line-height:1;flex:none}
.cmp_teamPane{display:flex;flex-direction:column;gap:8px;padding:10px 14px 14px}
.cmp_teamPaneTitle{font-size:13.5px;font-weight:600;color:var(--dsw-alias-label-primary);display:flex;align-items:center;gap:6px}
.cmp_teamPaneDesc{margin:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.cmp_teamSwitchRow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;font-size:13px;color:var(--dsw-alias-label-primary)}
.cmp_switch{position:relative;width:36px;height:20px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);cursor:pointer;padding:0;flex:none;transition:background .14s,border-color .14s}
.cmp_switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}
.cmp_switch:disabled{opacity:.55;cursor:default}
.cmp_switchKnob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-bg-base);display:block;transition:transform .14s}
.cmp_switch[aria-checked="true"] .cmp_switchKnob{transform:translateX(16px)}
.cmp_teamConfirm{border:1px solid var(--dsw-alias-state-warn-primary);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:6px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent)}
.cmp_teamConfirmTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cmp_teamConfirmText{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:17px;margin:0}
.cmp_teamConfirmActions{display:flex;justify-content:flex-end;gap:6px}
.cmp_teamError{font-size:11.5px;color:var(--dsw-alias-state-error-primary);line-height:17px}
`

    // ---- Portaled EffortControl with keyboard navigation -------------------
    function EffortControl({ levels, active, strongest, disabled, open, onOpenChange, onPick, translate }) {
      const btnRef = useRef(null)
      const menuRef = useRef(null)
      const [menuPos, setMenuPos] = useState(null)
      const [activeIdx, setActiveIdx] = useState(0)

      const labelOf = useCallback((id) => {
        if (id === undefined) return translate('model.effortDefault')
        const level = levels.find((entry) => entry.id === id)
        if (level?.name !== undefined && level.name !== '') return level.name
        if (effortStrength(id) <= 0) return translate('model.effortOff')
        if (id === strongest?.id && effortStrength(id) >= EFFORT_MAX) return translate('model.effortMax')
        return id
      }, [levels, strongest, translate])

      const options = useMemo(() => (
        [{ id: undefined, label: translate('model.effortDefault') }]
          .concat((levels ?? []).map((level) => ({ id: level.id, label: labelOf(level.id) })))
      ), [levels, labelOf, translate])

      useEffect(() => {
        if (!open) return
        const idx = options.findIndex((o) => o.id === active)
        setActiveIdx(idx >= 0 ? idx : 0)
      }, [open, active, options])

      useEffect(() => {
        if (!open) return undefined
        const onDown = (event) => {
          if (btnRef.current?.contains(event.target) === true) return
          if (menuRef.current?.contains(event.target) === true) return
          onOpenChange(false)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            onOpenChange(false)
            try { btnRef.current?.focus() } catch {}
          } else if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIdx((i) => Math.min(i + 1, options.length - 1))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIdx((i) => Math.max(i - 1, 0))
          } else if (event.key === 'Home') {
            event.preventDefault()
            setActiveIdx(0)
          } else if (event.key === 'End') {
            event.preventDefault()
            setActiveIdx(Math.max(0, options.length - 1))
          } else if (event.key === 'Enter') {
            event.preventDefault()
            const chosen = options[activeIdx]
            if (chosen) {
              onOpenChange(false)
              onPick(chosen.id)
            }
          }
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey, true)
        return () => {
          document.removeEventListener('mousedown', onDown)
          document.removeEventListener('keydown', onKey, true)
        }
      }, [open, onOpenChange, options, activeIdx, onPick])

      useLayoutEffect(() => {
        if (!open) { setMenuPos(null); return undefined }
        const place = () => {
          const rect = btnRef.current?.getBoundingClientRect()
          const node = menuRef.current
          if (!rect || !node) return
          const width = node.offsetWidth
          const height = node.offsetHeight
          let x = rect.right - width
          let y = rect.top - 6 - height
          if (y < 12) y = rect.bottom + 6
          if (width > 0) x = clampViewport(x, window.innerWidth - width, 12)
          if (height > 0) y = clampViewport(y, window.innerHeight - height, 12)
          setMenuPos((prev) => (prev && prev.left === x && prev.top === y ? prev : { left: x, top: y }))
        }
        place()
        window.addEventListener('scroll', place, true)
        window.addEventListener('resize', place)
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null
        if (observer && menuRef.current) observer.observe(menuRef.current)
        return () => {
          observer?.disconnect()
          window.removeEventListener('scroll', place, true)
          window.removeEventListener('resize', place)
        }
      }, [open, options.length])

      if (!Array.isArray(levels) || levels.length === 0) return null

      const effortMenu = h('div', {
        ref: menuRef,
        className: 'cmp_effortMenu',
        role: 'listbox',
        style: menuPos === null ? { visibility: 'hidden', left: 0, top: 0 } : { left: `${menuPos.left}px`, top: `${menuPos.top}px` },
      },
        options.map((option, idx) => h('button', {
          key: option.id ?? '__default__',
          type: 'button',
          role: 'option',
          className: 'cmp_effortItem',
          'aria-selected': option.id === active ? 'true' : 'false',
          'data-highlight': idx === activeIdx ? 'true' : undefined,
          onMouseEnter: () => setActiveIdx(idx),
          onClick: () => { onOpenChange(false); onPick(option.id) },
        },
          h('span', null, option.label),
          option.id === active ? h('span', { className: 'cmp_effortCheck' }, '✓') : null,
        )),
      )

      return h('div', { className: 'cmp_effort' },
        h('button', {
          ref: btnRef,
          type: 'button',
          className: 'cmp_effortBtn',
          disabled: disabled === true,
          title: translate('model.effortLabel'),
          'aria-haspopup': 'listbox',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => onOpenChange(!open),
        }, labelOf(active)),
        open ? ReactDOM.createPortal(effortMenu, document.body) : null,
      )
    }

    // ---- Main Picker Component ---------------------------------------------
    function CherryModelSelect({ locked, available, directory, catalog, load, select, setTeamEnabled, t, useProjection, useSession, useSessions, sessionId }) {
      const dirState = useSyncExternalStore(
        (fn) => (directory ? directory.subscribe(fn) : NOOP_SUBSCRIBE()),
        () => (directory ? directory.getSnapshot() : EMPTY_DIRECTORY_SNAPSHOT),
      )
      const catState = useSyncExternalStore(
        (fn) => (catalog ? catalog.subscribe(fn) : NOOP_SUBSCRIBE()),
        () => (catalog ? catalog.getSnapshot() : EMPTY_CATALOG_SNAPSHOT),
      )

      // Agent teamwork projection (the same per-session projection the built-in
      // conversation.input.model.options row reads). Shown only for root Sessions.
      const teamProjection = typeof useProjection === 'function' ? useProjection('agentTeam') : undefined
      const modelSelectionProjection = typeof useProjection === 'function' ? useProjection('modelSelection') : undefined
      const addressedSubagent = typeof useSession === 'function' ? useSession((snapshot) => snapshot.subagent !== null) : false
      const listedSubagent = typeof useSessions === 'function' ? useSessions((state) => state.byId?.[sessionId]?.origin === 'subagent') : false
      const teamEligible = teamProjection !== undefined && !addressedSubagent && !listedSubagent
      const teamEnabled = teamProjection?.enabled === true

      const state = useMemo(() => {
        const catGroups = catState?.value?.groups
        const groups = Array.isArray(catGroups) && catGroups.length > 0 ? catGroups : (dirState.groups ?? [])
        const catStatus = catState?.status ?? 'idle'
        const status = catStatus === 'error'
          ? 'error'
          : catStatus === 'ready'
            ? (dirState.status === 'selecting' ? 'selecting' : 'ready')
            : catStatus
        return {
          groups,
          current: dirState.current ?? null,
          pending: dirState.pending ?? null,
          status,
          error: catState?.error ?? dirState.error ?? null,
          failures: catState?.value?.failures ?? dirState.failures ?? [],
        }
      }, [catState, dirState])

      const [prefs, setPrefs] = useState(loadPrefs)
      const [open, setOpen] = useState(false)
      const [effortOpen, setEffortOpen] = useState(false)
      const [managing, setManaging] = useState(false)
      const [editingGroupId, setEditingGroupId] = useState(null)
      const [confirmReset, setConfirmReset] = useState(false)
      const [failuresExpanded, setFailuresExpanded] = useState(false)
      const [query, setQuery] = useState('')
      const [activeCaps, setActiveCaps] = useState(() => new Set())
      const [favOnly, setFavOnly] = useState(false)
      const [activeIndex, setActiveIndex] = useState(0)
      const [newGroupName, setNewGroupName] = useState('')
      const [newGroupRules, setNewGroupRules] = useState('')
      const [menuPos, setMenuPos] = useState(null)
      const [selectError, setSelectError] = useState(null)
      const [effortToast, setEffortToast] = useState(null)
      const [teamView, setTeamView] = useState(false)
      const [teamPending, setTeamPending] = useState(false)
      const [teamConfirm, setTeamConfirm] = useState(false)
      const [teamError, setTeamError] = useState(null)

      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const menuRef = useRef(null)
      const searchRef = useRef(null)
      const listRef = useRef(null)

      const updatePrefs = useCallback((updater) => {
        setPrefs((prev) => {
          const next = typeof updater === 'function' ? updater(prev) : updater
          savePrefs(next)
          return next
        })
      }, [])

      const translate = t ?? ((key, params) => {
        const dict = zh[key] !== undefined ? zh[key] : en[key] !== undefined ? en[key] : key
        return String(dict).replace(/\{(\w+)\}/g, (_, name) => (params && params[name] !== undefined ? String(params[name]) : `{${name}}`))
      })

      const accountProviderName = translate('provider.account')

      const providerGroups = useMemo(
        () => orderModelProviders(state.groups ?? []).map((group) => ({
          ...group,
          provider: { id: group.id, name: group.id === 'deepseek-account' ? accountProviderName : (group.name ?? group.id) },
        })),
        [state.groups, accountProviderName],
      )

      const allItems = useMemo(() => {
        const list = []
        for (const group of providerGroups) {
          for (const model of group.models ?? []) {
            const rawName = model.name ?? model.id
            const { name: cleanName, decoration } = splitDecoration(stripVendorPath(rawName))
            const family = detectFamily(model.id, rawName)
            const caps = detectCapabilities(group.id, model)
            const reasoningEffort = defaultEffortFor(model.reasoning)
            list.push({
              key: `${group.id}/${model.id}`,
              group,
              model,
              rawName,
              cleanName: cleanName || rawName,
              decoration,
              family,
              caps,
              selection: {
                provider: group.id,
                model: model.id,
                ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
              },
            })
          }
        }
        return list
      }, [providerGroups])

      const favSet = useMemo(() => new Set(prefs.favorites), [prefs.favorites])

      const currentItem = useMemo(() => (
        state.current === null || state.current === undefined
          ? undefined
          : allItems.find((item) => item.group.id === state.current.provider && item.model.id === state.current.model)
      ), [allItems, state.current])

      const explicitSelection = modelSelectionProjection !== undefined
        ? (modelSelectionProjection.next ?? null)
        : (state.current ?? null)

      const triggerItem = useMemo(() => (
        explicitSelection === null
          ? undefined
          : allItems.find((item) => item.group.id === explicitSelection.provider && item.model.id === explicitSelection.model)
      ), [allItems, explicitSelection])

      const formatTriggerModelName = useCallback((item) => {
        if (!item) return ''
        let name = String(item.cleanName || item.rawName || '').trim()
        const providerName = String(item.group?.provider?.name || '').trim()
        if (providerName !== '') {
          const escaped = providerName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          name = name.replace(new RegExp(`\\s*[·・•∙]\\s*${escaped}\\s*$`, 'i'), '').trim()
        }
        // Strip any remaining trailing source/channel suffix such as "· ChatGPT", "· Google AI Studio".
        const dotMatch = /^(.+)\s+[·・•∙]\s+.+$/.exec(name)
        if (dotMatch !== null && dotMatch[1].trim() !== '') {
          name = dotMatch[1].trim()
        }
        return name || String(item.cleanName || item.rawName || '').trim()
      }, [])

      const filteredItems = useMemo(() => {
        const q = query.trim().toLowerCase()
        return allItems.filter((item) => {
          if (favOnly && !favSet.has(item.key)) return false
          for (const cap of activeCaps) {
            if (!item.caps.has(cap)) return false
          }
          if (q !== '') {
            const hay = `${item.cleanName} ${item.rawName} ${item.model.id} ${item.group.provider.name} ${item.family.label}`.toLowerCase()
            if (!hay.includes(q)) return false
          }
          return true
        })
      }, [allItems, query, activeCaps, favOnly, favSet])

      const isCustomEmpty = prefs.mode === 'custom' && prefs.customGroups.length === 0

      const sections = useMemo(() => {
        if (isCustomEmpty) return []
        const map = new Map()
        const addTo = (id, title, color, order, item) => {
          let sec = map.get(id)
          if (!sec) {
            sec = { id, title, color, order, items: [] }
            map.set(id, sec)
          }
          sec.items.push(item)
        }

        if (!favOnly && query.trim() === '' && activeCaps.size === 0 && prefs.favorites.length > 0) {
          for (const item of filteredItems) {
            if (favSet.has(item.key)) {
              addTo('__favorites__', translate('picker.favoritesGroup'), '#f59e0b', -100, item)
            }
          }
        }

        if (prefs.mode === 'provider') {
          const providerIndex = new Map(providerGroups.map((g, idx) => [g.id, idx]))
          for (const item of filteredItems) {
            const pId = `prov:${item.group.id}`
            addTo(pId, item.group.provider.name, '#4F6BF6', providerIndex.get(item.group.id) ?? 999, item)
          }
        } else if (prefs.mode === 'custom') {
          for (const item of filteredItems) {
            const hay = `${item.cleanName} ${item.rawName} ${item.model.id} ${item.group.provider.name} ${item.family.label}`.toLowerCase()
            let matched = false
            prefs.customGroups.forEach((cg, idx) => {
              const hit = cg.rules.some((r) => {
                const kw = r.trim().toLowerCase()
                return kw !== '' && hay.includes(kw)
              })
              if (hit) {
                addTo(`custom:${cg.id}`, cg.name, '#6366f1', idx, item)
                matched = true
              }
            })
            if (!matched) {
              addTo('__unmatched__', translate('picker.unmatchedGroup'), '#6B7280', 999, item)
            }
          }
        } else {
          for (const item of filteredItems) {
            const ord = FAMILY_ORDER.has(item.family.id) ? FAMILY_ORDER.get(item.family.id) : (item.family.id === 'other' ? 999 : 500)
            addTo(`fam:${item.family.id}`, item.family.label, item.family.color, ord, item)
          }
        }

        const result = [...map.values()].sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'zh-Hans-CN'))
        for (const sec of result) {
          sec.items.sort(compareModelsDescending)
        }
        return result
      }, [isCustomEmpty, filteredItems, prefs.mode, prefs.customGroups, prefs.favorites.length, favOnly, favSet, query, activeCaps.size, providerGroups, translate])

      const forceExpand = query.trim() !== '' || activeCaps.size > 0 || favOnly

      // Flat list of currently expanded & visible items for safe keyboard navigation
      const visibleItems = useMemo(() => {
        const flat = []
        for (const sec of sections) {
          const isCollapsed = !forceExpand && Boolean(prefs.collapsed[sec.id])
          if (isCollapsed) continue
          for (const item of sec.items) {
            flat.push({ rowKey: `${sec.id}::${item.key}`, item })
          }
        }
        return flat
      }, [sections, forceExpand, prefs.collapsed])

      const visibleIndexByRowKey = useMemo(() => {
        const map = new Map()
        visibleItems.forEach((entry, idx) => map.set(entry.rowKey, idx))
        return map
      }, [visibleItems])

      useEffect(() => {
        setActiveIndex((prev) => {
          if (visibleItems.length === 0) return 0
          return Math.min(prev, visibleItems.length - 1)
        })
      }, [visibleItems.length])

      useEffect(() => {
        if (open && query.trim() === '' && activeCaps.size === 0 && !favOnly && currentItem !== undefined) {
          const curIdx = visibleItems.findIndex((entry) => entry.item.key === currentItem.key)
          if (curIdx >= 0) {
            setActiveIndex(curIdx)
            return
          }
        }
        setActiveIndex(0)
      }, [query, activeCaps, favOnly, prefs.mode, managing, open])

      useEffect(() => {
        if (!open || managing || visibleItems.length === 0) return
        const host = listRef.current
        if (!host) return
        const el = host.querySelector('[data-highlight="true"]')
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ block: 'nearest' })
        }
      }, [activeIndex, open, managing, visibleItems.length])

      // When the menu opens, center the currently selected model in the list
      // so models above and below stay visible and easy to pick.
      useLayoutEffect(() => {
        if (!open || managing || teamView) return undefined
        const host = listRef.current
        if (!host) return undefined
        const target = host.querySelector('[data-current="true"]') ?? host.querySelector('[data-highlight="true"]')
        if (!target) return undefined
        const hostRect = host.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        if (hostRect.height === 0 || targetRect.height === 0) return undefined
        host.scrollTop += (targetRect.top - hostRect.top) - host.clientHeight / 2 + targetRect.height / 2
        return undefined
      }, [open])

      const effortReasoning = currentItem?.model.reasoning
      const effortLevels = useMemo(() => effortReasoning?.efforts ?? [], [effortReasoning])
      const effortActive = effectiveEffortFor(state.current, effortReasoning)
      const effortStrongest = strongestEffort(effortReasoning)
      const busy = state.pending !== null && state.pending !== undefined

      const showEffortError = useCallback((message) => {
        setSelectError(message)
        setEffortToast(message)
      }, [])

      useEffect(() => {
        if (!effortToast) return undefined
        const timer = setTimeout(() => setEffortToast(null), 4000)
        return () => clearTimeout(timer)
      }, [effortToast])

      const pickEffort = useCallback(async (level) => {
        if (state.current === null || state.current === undefined || !select) return
        try {
          const result = await select({
            provider: state.current.provider,
            model: state.current.model,
            ...(level === undefined ? {} : { reasoningEffort: level }),
          })
          if (result && result.ok === false) {
            const msg = `${result.error?.code ?? ''}${result.error?.code ? ': ' : ''}${result.error?.message ?? ''}` || 'unknown error'
            showEffortError(translate('picker.effortFailed', { message: msg }))
          }
        } catch (error) {
          const msg = error instanceof Error ? error.message : String(error)
          console.error('[cherry-model-picker] effort change failed', error)
          showEffortError(translate('picker.effortFailed', { message: msg }))
        }
      }, [state.current, select, showEffortError, translate])

      const applyTeamMode = useCallback(async (enabled) => {
        if (typeof setTeamEnabled !== 'function') {
          setTeamError(translate('picker.teamFailed', { message: 'agentTeams service is unavailable' }))
          return
        }
        setTeamPending(true)
        setTeamError(null)
        try {
          const result = await setTeamEnabled(enabled)
          if (result && result.ok === false) {
            const message = result.error?.message ?? String(result.error ?? 'unknown error')
            setTeamError(translate('picker.teamFailed', { message }))
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          setTeamError(translate('picker.teamFailed', { message }))
        } finally {
          setTeamPending(false)
        }
      }, [setTeamEnabled, translate])

      const requestTeamToggle = useCallback(() => {
        if (teamPending) return
        if (teamEnabled) {
          if (modelSelectionProjection !== undefined && modelSelectionProjection.lastUsed !== null) {
            setTeamConfirm(true)
            return
          }
          void applyTeamMode(false)
          return
        }
        void applyTeamMode(true)
      }, [teamPending, teamEnabled, modelSelectionProjection, applyTeamMode])

      useEffect(() => {
        if (available && load) load()
      }, [available, load])

      useEffect(() => {
        if (!open) return
        if (state.status === 'idle' || state.status === 'error') {
          if (available && load) load()
        }
      }, [open, state.status, available, load])

      const closeMenu = useCallback((refocus) => {
        setOpen(false)
        setManaging(false)
        setEditingGroupId(null)
        setConfirmReset(false)
        setTeamView(false)
        setTeamConfirm(false)
        setTeamError(null)
        setQuery('')
        setSelectError(null)
        if (refocus) {
          try { triggerRef.current?.focus() } catch {}
        }
      }, [])

      const handleEffortOpenChange = useCallback((nextOpen) => {
        if (nextOpen) {
          setOpen(false)
          setManaging(false)
          setConfirmReset(false)
        }
        setEffortOpen(nextOpen)
      }, [])

      const commit = useCallback(async (selection) => {
        if (!select) return
        setSelectError(null)
        const attempt = async (value) => {
          try {
            const result = await select(value)
            if (result && result.ok === false) {
              return {
                ok: false,
                code: String(result.error?.code ?? ''),
                message: `${result.error?.code ?? ''}${result.error?.code ? ': ' : ''}${result.error?.message ?? ''}`,
              }
            }
            return { ok: true }
          } catch (error) {
            return { ok: false, code: '', message: error instanceof Error ? error.message : String(error) }
          }
        }
        let outcome = await attempt(selection)
        if (!outcome.ok && selection.reasoningEffort !== undefined && /UNSUPPORTED_REASONING_EFFORT/i.test(`${outcome.code} ${outcome.message}`)) {
          const { reasoningEffort: _dropped, ...fallback } = selection
          outcome = await attempt(fallback)
        }
        if (!outcome.ok) {
          setSelectError(outcome.message || outcome.code || 'unknown error')
          return
        }
        closeMenu(true)
      }, [closeMenu, select])

      useEffect(() => {
        if (!open) return undefined
        const onDown = (event) => {
          if (rootRef.current?.contains(event.target) === true) return
          if (menuRef.current?.contains(event.target) === true) return
          closeMenu(false)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            if (teamView) {
              setTeamView(false)
              setTeamConfirm(false)
              setTeamError(null)
            } else if (managing) {
              setManaging(false)
              setEditingGroupId(null)
              setConfirmReset(false)
            } else {
              closeMenu(true)
            }
            return
          }
          if (managing || teamView || visibleItems.length === 0) return
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActiveIndex((i) => Math.min(i + 1, visibleItems.length - 1))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((i) => Math.max(i - 1, 0))
          } else if (event.key === 'Home') {
            if (document.activeElement !== searchRef.current) {
              event.preventDefault()
              setActiveIndex(0)
            }
          } else if (event.key === 'End') {
            if (document.activeElement !== searchRef.current) {
              event.preventDefault()
              setActiveIndex(visibleItems.length - 1)
            }
          } else if (event.key === 'Enter' && document.activeElement === searchRef.current) {
            event.preventDefault()
            const chosen = visibleItems[activeIndex]
            if (chosen) void commit(chosen.item.selection)
          }
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey, true)
        return () => {
          document.removeEventListener('mousedown', onDown)
          document.removeEventListener('keydown', onKey, true)
        }
      }, [open, managing, teamView, closeMenu, visibleItems, activeIndex, commit])

      useEffect(() => {
        if (!open || managing || teamView) return undefined
        const timer = setTimeout(() => { try { searchRef.current?.focus() } catch {} }, 0)
        return () => clearTimeout(timer)
      }, [open, managing, teamView])

      useLayoutEffect(() => {
        if (!open) { setMenuPos(null); return undefined }
        const place = () => {
          const rect = triggerRef.current?.getBoundingClientRect()
          const node = menuRef.current
          if (!rect || !node) return
          const width = node.offsetWidth
          const height = node.offsetHeight
          let x = rect.left
          let y = rect.top - 8 - height
          if (y < 12) y = rect.bottom + 8
          if (width > 0) x = clampViewport(x, window.innerWidth - width, 12)
          if (height > 0) y = clampViewport(y, window.innerHeight - height, 12)
          setMenuPos((prev) => (prev && prev.left === x && prev.top === y ? prev : { left: x, top: y }))
        }
        place()
        window.addEventListener('scroll', place, true)
        window.addEventListener('resize', place)
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null
        if (observer && menuRef.current) observer.observe(menuRef.current)
        return () => {
          observer?.disconnect()
          window.removeEventListener('scroll', place, true)
          window.removeEventListener('resize', place)
        }
      }, [open, managing, prefs.wide, sections.length, query, failuresExpanded, teamView, teamConfirm])

      const toggleCap = useCallback((capId) => {
        setActiveCaps((prev) => {
          const next = new Set(prev)
          if (next.has(capId)) next.delete(capId)
          else next.add(capId)
          return next
        })
      }, [])

      const clearAllFilters = useCallback(() => {
        setQuery('')
        setActiveCaps(new Set())
        setFavOnly(false)
      }, [])

      const toggleGroupCollapsed = useCallback((groupId) => {
        updatePrefs((prev) => ({
          ...prev,
          collapsed: { ...prev.collapsed, [groupId]: !prev.collapsed[groupId] },
        }))
      }, [updatePrefs])

      const toggleFavorite = useCallback((event, itemKey) => {
        event.stopPropagation()
        updatePrefs((prev) => {
          const exists = prev.favorites.includes(itemKey)
          return {
            ...prev,
            favorites: exists ? prev.favorites.filter((k) => k !== itemKey) : [...prev.favorites, itemKey],
          }
        })
      }, [updatePrefs])

      const handleSaveCustomGroup = useCallback(() => {
        const name = newGroupName.trim()
        const rules = newGroupRules.split(/[,，、;；\n]+/).map((s) => s.trim()).filter(Boolean)
        if (!name || rules.length === 0) return
        if (editingGroupId !== null) {
          updatePrefs((prev) => ({
            ...prev,
            mode: 'custom',
            customGroups: prev.customGroups.map((g) => (g.id === editingGroupId ? { ...g, name, rules } : g)),
          }))
          setEditingGroupId(null)
        } else {
          updatePrefs((prev) => ({
            ...prev,
            mode: 'custom',
            customGroups: [...prev.customGroups, { id: `cg_${Date.now()}`, name, rules }],
          }))
        }
        setNewGroupName('')
        setNewGroupRules('')
      }, [newGroupName, newGroupRules, editingGroupId, updatePrefs])

      const handleStartEditGroup = useCallback((cg) => {
        setEditingGroupId(cg.id)
        setNewGroupName(cg.name)
        setNewGroupRules(cg.rules.join(', '))
      }, [])

      const handleCancelEditGroup = useCallback(() => {
        setEditingGroupId(null)
        setNewGroupName('')
        setNewGroupRules('')
      }, [])

      const handleDeleteCustomGroup = useCallback((id) => {
        if (editingGroupId === id) handleCancelEditGroup()
        updatePrefs((prev) => ({
          ...prev,
          customGroups: prev.customGroups.filter((g) => g.id !== id),
        }))
      }, [editingGroupId, handleCancelEditGroup, updatePrefs])

      const handleResetClick = useCallback(() => {
        if (!confirmReset) {
          setConfirmReset(true)
          return
        }
        updatePrefs({ mode: 'family', wide: false, collapsed: {}, favorites: [], customGroups: [] })
        setEditingGroupId(null)
        setNewGroupName('')
        setNewGroupRules('')
        setConfirmReset(false)
      }, [confirmReset, updatePrefs])

      if (!available) {
        return h('div', { className: 'cmp_root', ref: rootRef },
          h('button', { type: 'button', className: 'cmp_trigger', disabled: true, title: translate('picker.unavailable') },
            h('span', { className: 'cmp_triggerLabel' }, translate('picker.placeholder')),
          ),
        )
      }

      const hasActiveFilters = query.trim() !== '' || activeCaps.size > 0 || favOnly
      const emptyReason = (() => {
        if (favOnly && prefs.favorites.length === 0) return translate('picker.noFavorites')
        if (hasActiveFilters) return translate('picker.searchEmpty')
        if (state.status === 'error') return translate('picker.catalogError', { message: state.error ?? '' })
        if (state.status === 'loading' || state.status === 'idle') return translate('picker.loading')
        return translate('picker.empty')
      })()

      const triggerModelName = triggerItem ? formatTriggerModelName(triggerItem) : ''
      const triggerTitle = triggerItem
        ? triggerModelName
        : translate('picker.placeholder')

      const failures = Array.isArray(state.failures) ? state.failures : []
      const isRefreshing = state.status === 'loading'
      const showChrome = !managing && !teamView

      const teamPane = h('div', { className: 'cmp_manager' },
        h('div', { className: 'cmp_teamPane' },
          h('button', {
            type: 'button',
            className: 'cmp_secondaryBtn',
            style: { alignSelf: 'flex-start' },
            onClick: () => { setTeamView(false); setTeamConfirm(false); setTeamError(null) },
          }, `‹ ${translate('picker.backToList')}`),
          h('div', { className: 'cmp_teamPaneTitle' }, translate('picker.teamTitle')),
          h('p', { className: 'cmp_teamPaneDesc' }, translate('picker.teamDescription')),
          teamConfirm
            ? h('div', { className: 'cmp_teamConfirm' },
                h('div', { className: 'cmp_teamConfirmTitle' }, translate('picker.teamDisableTitle')),
                h('p', { className: 'cmp_teamConfirmText' }, translate('picker.teamDisableDescription')),
                h('p', { className: 'cmp_teamConfirmText' }, translate('picker.teamDisableWarning')),
                h('div', { className: 'cmp_teamConfirmActions' },
                  h('button', { type: 'button', className: 'cmp_secondaryBtn', onClick: () => setTeamConfirm(false) }, translate('picker.teamCancel')),
                  h('button', {
                    type: 'button',
                    className: 'cmp_primaryBtn',
                    disabled: teamPending,
                    onClick: () => { setTeamConfirm(false); void applyTeamMode(false) },
                  }, translate('picker.teamConfirmDisable')),
                ),
              )
            : h('div', { className: 'cmp_teamSwitchRow' },
                h('span', null, translate('picker.teamToggleLabel')),
                h('button', {
                  type: 'button',
                  role: 'switch',
                  'aria-checked': teamEnabled ? 'true' : 'false',
                  'aria-label': translate('picker.teamToggleLabel'),
                  className: 'cmp_switch',
                  disabled: teamPending || locked === true,
                  onClick: requestTeamToggle,
                }, teamPending ? h('span', { className: 'cmp_spinner' }) : h('span', { className: 'cmp_switchKnob' })),
              ),
          teamError !== null ? h('div', { className: 'cmp_teamError', role: 'alert' }, teamError) : null,
        ),
      )

      const menu = h('div', {
        ref: menuRef,
        className: 'cmp_menu',
        role: 'dialog',
        'data-wide': prefs.wide ? 'true' : undefined,
        style: menuPos === null ? { visibility: 'hidden', left: 0, top: 0 } : { left: `${menuPos.left}px`, top: `${menuPos.top}px` },
      },
        // Top search bar
        showChrome ? h('div', { className: 'cmp_searchWrap' },
          h('svg', { className: 'cmp_searchIcon', width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.6', strokeLinecap: 'round' },
            h('circle', { cx: '7', cy: '7', r: '4.5' }),
            h('path', { d: 'M10.5 10.5L14 14' }),
          ),
          h('input', {
            ref: searchRef,
            className: 'cmp_searchInput',
            type: 'text',
            value: query,
            placeholder: translate('picker.searchPlaceholder'),
            onChange: (e) => setQuery(e.target.value),
          }),
          isRefreshing ? h('span', { className: 'cmp_spinner', title: translate('picker.loading') }) : null,
          query !== '' ? h('button', { type: 'button', className: 'cmp_clearBtn', onClick: () => setQuery('') }, '×') : null,
        ) : null,

        // Capability pills + Group mode switcher
        showChrome ? h('div', { className: 'cmp_toolbar' },
          h('div', { className: 'cmp_pills' },
            CAP_DEFS.map((cap) => {
              const active = activeCaps.has(cap.id)
              return h('button', {
                key: cap.id,
                type: 'button',
                className: 'cmp_pill',
                'data-active': active ? 'true' : undefined,
                style: active ? { color: cap.color, background: cap.bg } : undefined,
                onClick: () => toggleCap(cap.id),
              },
                h(CapIcon, { id: cap.id, size: 12 }),
                h('span', null, translate(cap.labelKey)),
              )
            }),
          ),
          h('div', { className: 'cmp_modeRow' },
            h('div', { className: 'cmp_modes' },
              [
                { id: 'family', label: translate('picker.modeFamily') },
                { id: 'provider', label: translate('picker.modeProvider') },
                { id: 'custom', label: translate('picker.modeCustom') },
              ].map((m) => h('button', {
                key: m.id,
                type: 'button',
                className: 'cmp_modeBtn',
                'data-active': prefs.mode === m.id ? 'true' : undefined,
                onClick: () => updatePrefs((prev) => ({ ...prev, mode: m.id })),
              }, m.label)),
            ),
            h('button', {
              type: 'button',
              className: 'cmp_favToggle',
              'data-active': favOnly ? 'true' : undefined,
              onClick: () => setFavOnly((v) => !v),
            }, favOnly ? '★' : '☆', ' ', translate('picker.favoriteOnly')),
          ),
        ) : null,

        // Main Body: either Model List or Custom Group Manager
        managing
          ? h('div', { className: 'cmp_manager' },
              h('div', { className: 'cmp_form' },
                h('input', {
                  className: 'cmp_input',
                  type: 'text',
                  value: newGroupName,
                  placeholder: translate('picker.newGroupName'),
                  onChange: (e) => setNewGroupName(e.target.value),
                }),
                h('input', {
                  className: 'cmp_input',
                  type: 'text',
                  value: newGroupRules,
                  placeholder: translate('picker.newGroupRules'),
                  onChange: (e) => setNewGroupRules(e.target.value),
                  onKeyDown: (e) => { if (e.key === 'Enter') handleSaveCustomGroup() },
                }),
                h('div', { className: 'cmp_formActions' },
                  h('button', {
                    type: 'button',
                    className: 'cmp_primaryBtn',
                    disabled: newGroupName.trim() === '' || newGroupRules.trim() === '',
                    onClick: handleSaveCustomGroup,
                  }, editingGroupId !== null ? translate('picker.saveGroup') : translate('picker.addGroup')),
                  editingGroupId !== null
                    ? h('button', {
                        type: 'button',
                        className: 'cmp_secondaryBtn',
                        onClick: handleCancelEditGroup,
                      }, translate('picker.cancelEdit'))
                    : null,
                ),
              ),
              prefs.customGroups.length === 0
                ? h('div', { className: 'cmp_strip' }, translate('picker.noCustomGroups'))
                : prefs.customGroups.map((cg) => h('div', { key: cg.id, className: 'cmp_cgCard' },
                    h('div', { className: 'cmp_cgInfo' },
                      h('div', { className: 'cmp_cgName' }, cg.name),
                      h('div', { className: 'cmp_cgRules' }, translate('picker.rulesHint', { rules: cg.rules.join(', ') })),
                    ),
                    h('div', { className: 'cmp_cgActions' },
                      h('button', { type: 'button', className: 'cmp_editBtn', onClick: () => handleStartEditGroup(cg) }, translate('picker.editGroup')),
                      h('button', { type: 'button', className: 'cmp_delBtn', onClick: () => handleDeleteCustomGroup(cg.id) }, translate('picker.deleteGroup')),
                    ),
                  )),
              h('button', {
                type: 'button',
                className: 'cmp_footerBtn',
                'data-danger': confirmReset ? 'true' : undefined,
                style: { alignSelf: 'flex-start' },
                onClick: handleResetClick,
              }, confirmReset ? translate('picker.confirmReset') : translate('picker.resetDefaults')),
            )
          : teamView
            ? teamPane
            : h('div', { className: 'cmp_list', ref: listRef, role: 'menu' },
              isCustomEmpty
                ? h('div', { className: 'cmp_guideCard' },
                    h('div', { className: 'cmp_guideTitle' }, translate('picker.customEmptyTitle')),
                    h('div', { className: 'cmp_guideDesc' }, translate('picker.noCustomGroups')),
                    h('button', {
                      type: 'button',
                      className: 'cmp_primaryBtn',
                      onClick: () => setManaging(true),
                    }, translate('picker.customEmptyCta')),
                  )
                : sections.length === 0
                  ? h('div', { className: 'cmp_strip' },
                      h('span', null, emptyReason),
                      hasActiveFilters
                        ? h('button', {
                            type: 'button',
                            className: 'cmp_secondaryBtn',
                            onClick: clearAllFilters,
                          }, translate('picker.clearFilters'))
                        : null,
                    )
                  : sections.map((sec) => {
                      const isCollapsed = !forceExpand && Boolean(prefs.collapsed[sec.id])
                      return h('div', { key: sec.id, className: 'cmp_group' },
                        h('button', {
                          type: 'button',
                          className: 'cmp_groupHead',
                          'aria-expanded': isCollapsed ? 'false' : 'true',
                          onClick: () => toggleGroupCollapsed(sec.id),
                        },
                          h('span', { className: 'cmp_groupChevron', 'data-collapsed': isCollapsed ? 'true' : undefined }, '▾'),
                          h('span', { className: 'cmp_groupDot', style: { background: sec.color } }),
                          h('span', { className: 'cmp_groupTitle' }, sec.title),
                          h('span', { className: 'cmp_groupCount' }, String(sec.items.length)),
                        ),
                        !isCollapsed ? sec.items.map((item) => {
                          const rowKey = `${sec.id}::${item.key}`
                          const flatIdx = visibleIndexByRowKey.get(rowKey)
                          const isHighlighted = flatIdx !== undefined && flatIdx === activeIndex
                          const isCurrent = currentItem !== undefined && currentItem.key === item.key
                          const pendingHere = busy && state.pending?.provider === item.group.id && state.pending?.model === item.model.id
                          const isFav = favSet.has(item.key)
                          return h('div', {
                            key: rowKey,
                            role: 'menuitemradio',
                            'aria-checked': isCurrent ? 'true' : 'false',
                            className: 'cmp_item',
                            'data-current': isCurrent ? 'true' : undefined,
                            'data-highlight': isHighlighted ? 'true' : undefined,
                            tabIndex: -1,
                            onMouseEnter: () => { if (flatIdx !== undefined) setActiveIndex(flatIdx) },
                            onClick: () => { void commit(item.selection) },
                          },
                            h('button', {
                              type: 'button',
                              className: 'cmp_star',
                              'data-fav': isFav ? 'true' : undefined,
                              onClick: (e) => toggleFavorite(e, item.key),
                            }, isFav ? '★' : '☆'),
                            h('div', { className: 'cmp_itemMain', title: `${item.group.provider.name} · ${item.rawName}` },
                              h('span', { className: 'cmp_itemName' }, item.cleanName),
                              prefs.mode !== 'provider' ? h('span', { className: 'cmp_providerTag' }, item.group.provider.name) : null,
                              item.decoration ? h('span', { className: 'cmp_decTag' }, item.decoration) : null,
                            ),
                            h('div', { className: 'cmp_caps' },
                              ROW_CAP_DEFS.filter((c) => item.caps.has(c.id)).slice(0, 5).map((c) => h('span', {
                                key: c.id,
                                className: 'cmp_capBadge',
                                title: translate(c.labelKey),
                                style: { color: c.color, background: c.bg },
                              }, h(CapIcon, { id: c.id, size: 11 }))),
                            ),
                            h('span', { className: 'cmp_check' }, pendingHere ? h('span', { className: 'cmp_spinner' }) : (isCurrent ? '✓' : '')),
                          )
                        }) : null,
                      )
                    }),
            ),

        // Partial provider failures
        failures.length > 0 ? h('div', { className: 'cmp_failures' },
          h('div', { className: 'cmp_failuresHead' },
            h('button', {
              type: 'button',
              className: 'cmp_failuresToggle',
              onClick: () => setFailuresExpanded((v) => !v),
            },
              h('span', null, failuresExpanded ? '▾' : '▸'),
              h('span', null, translate('picker.failuresSummary', { count: failures.length })),
            ),
            h('button', {
              type: 'button',
              className: 'cmp_retry',
              onClick: () => { if (load) load() },
            }, translate('picker.retry')),
          ),
          failuresExpanded ? h('div', { className: 'cmp_failuresList' },
            failures.map((failure, idx) => h('div', { key: `${failure.id ?? idx}` },
              translate('picker.groupFailed', {
                name: failure.id === 'deepseek-account' ? accountProviderName : (failure.name ?? failure.id ?? ''),
                message: failure.message ?? '',
              }),
            )),
          ) : null,
        ) : null,

        // Errors
        selectError !== null ? h('div', { className: 'cmp_error' },
          h('span', { className: 'cmp_itemName' }, translate('picker.selectFailed', { message: selectError })),
          h('button', { type: 'button', className: 'cmp_retry', onClick: () => setSelectError(null) }, '×'),
        ) : null,
        state.error ? h('div', { className: 'cmp_error' },
          h('span', { className: 'cmp_itemName' }, translate('picker.catalogError', { message: state.error })),
          h('button', { type: 'button', className: 'cmp_retry', onClick: () => { if (load) load() } }, translate('picker.retry')),
        ) : null,

        teamEligible && !managing && !teamView ? h('button', {
          type: 'button',
          className: 'cmp_teamRow',
          onClick: () => { setTeamView(true); setTeamConfirm(false); setTeamError(null) },
        },
          h('span', { className: 'cmp_teamRowLabel' }, translate('picker.teamTitle')),
          h('span', {
            className: 'cmp_teamRowState',
            'data-on': teamEnabled ? 'true' : undefined,
          }, teamEnabled ? translate('picker.teamOn') : translate('picker.teamOff')),
          h('span', { className: 'cmp_teamRowChevron', 'aria-hidden': 'true' }, '›'),
        ) : null,

        // Footer (Cherry Studio style)
        teamView ? null : h('div', { className: 'cmp_footer' },
          h('button', {
            type: 'button',
            className: 'cmp_footerBtn',
            onClick: () => {
              setManaging((v) => !v)
              setEditingGroupId(null)
              setConfirmReset(false)
            },
          },
            h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.4', strokeLinecap: 'round' },
              h('path', { d: 'M2.5 4.5h11M2.5 11.5h11' }),
              h('circle', { cx: '5.5', cy: '4.5', r: '1.5', fill: 'var(--dsw-alias-bg-base)' }),
              h('circle', { cx: '10.5', cy: '11.5', r: '1.5', fill: 'var(--dsw-alias-bg-base)' }),
            ),
            h('span', null, managing ? translate('picker.backToList') : translate('picker.manageGroups')),
          ),
          h('button', {
            type: 'button',
            className: 'cmp_footerBtn',
            title: translate('picker.expand'),
            onClick: () => updatePrefs((prev) => ({ ...prev, wide: !prev.wide })),
          },
            h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' },
              h('path', { d: 'M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9.5 6.5M2.5 13.5l4-4' }),
            ),
          ),
        ),
      )

      const toastNode = effortToast && !open ? ReactDOM.createPortal(
        h('div', {
          className: 'cmp_toast',
          role: 'alert',
          style: { right: '16px', bottom: '72px' },
        },
          h('span', null, effortToast),
          h('button', { type: 'button', className: 'cmp_clearBtn', onClick: () => setEffortToast(null) }, '×'),
        ),
        document.body,
      ) : null

      return h('div', { className: 'cmp_root', ref: rootRef },
        h('div', { className: 'cmp_controls' },
          h('button', {
            type: 'button',
            ref: triggerRef,
            className: 'cmp_trigger',
            title: triggerTitle,
            disabled: locked === true,
            'aria-haspopup': 'listbox',
            'aria-expanded': open ? 'true' : 'false',
            onClick: () => {
              if (open) { closeMenu(true); return }
              if (currentItem !== undefined) {
                const curSec = sections.find((sec) => sec.items.some((it) => it.key === currentItem.key))
                if (curSec !== undefined && prefs.collapsed[curSec.id]) {
                  updatePrefs((prev) => ({ ...prev, collapsed: { ...prev.collapsed, [curSec.id]: false } }))
                }
              }
              setEffortOpen(false)
              setOpen(true)
              setManaging(false)
              setEditingGroupId(null)
              setConfirmReset(false)
              setTeamView(false)
              setTeamConfirm(false)
              setTeamError(null)
              setQuery('')
              setSelectError(null)
            },
          },
            h('span', { className: 'cmp_triggerLabel' }, triggerItem ? triggerModelName : translate('picker.placeholder')),
            busy
              ? h('span', { className: 'cmp_spinner' })
              : h('svg', { className: 'cmp_chevron', 'data-open': open ? 'true' : 'false', viewBox: '0 0 16 16', width: '12', height: '12', 'aria-hidden': true },
                  h('path', { d: 'M3.5 6l4.5 4.5L12.5 6', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }),
                ),
          ),
          h(EffortControl, {
            key: 'effort',
            levels: effortLevels,
            active: effortActive,
            strongest: effortStrongest,
            disabled: locked === true,
            open: effortOpen,
            onOpenChange: handleEffortOpenChange,
            onPick: (level) => { void pickEffort(level) },
            translate,
          }),
        ),
        open ? ReactDOM.createPortal(menu, document.body) : null,
        toastNode,
      )
    }

    // ---- Plugin Entry ------------------------------------------------------
    const inject = ['slots', 'locale', 'modelDirectories', 'sessions', 'remote', 'remote.session']

    function apply(ctx) {
      ctx.effect(
        () => ctx.locale.register(NS, { zh, en }),
        'cherry-model-picker: dictionaries',
      )

      ctx.effect(() => {
        if (typeof document === 'undefined') return undefined
        let tag = document.querySelector(`style[data-plugin-css=${JSON.stringify(CSS_ID)}]`)
        if (tag === null) {
          tag = document.createElement('style')
          tag.dataset.plugin = 'dsh-cherry-model-picker'
          tag.dataset.pluginCss = CSS_ID
          tag.textContent = CSS
          document.head.appendChild(tag)
        } else {
          tag.textContent = CSS
        }
        return () => {
          tag?.remove()
        }
      }, 'cherry-model-picker: styles')

      ctx.inject(['slots', 'modelDirectories', 'sessions', 'remote', 'remote.session', 'remote.agentTeams'], (scope) => {
        const directories = scope.modelDirectories
        const sessions = scope.sessions
        const remoteSession = scope.get('remote.session')
        const globalCatalog = directories.catalog?.store ?? null
        const agentTeamsRemote = () => {
          try {
            const fromProp = scope.remote?.agentTeams
            if (fromProp && typeof fromProp.setEnabled === 'function') return fromProp
            return scope.get('remote.agentTeams') ?? scope.get('remote')?.agentTeams
          } catch {
            return undefined
          }
        }

        scope.slots.inject('conversation.input.model', () => scope.slots.register({
          name: 'conversation.input.model',
          priority: -1000,
          order: 0,
          locale: NS,
          inject: (sessionId) => {
            const resolveDirectory = () => {
              try {
                return directories.directoryFor(sessionId)
              } catch (error) {
                console.error('[cherry-model-picker] directory resolution failed', error)
                return null
              }
            }
            let directory = resolveDirectory()
            let sessionAvailable = false
            try {
              sessionAvailable = sessions.subagentAddress(sessionId) === undefined
            } catch {
              sessionAvailable = false
            }

            const listeners = new Set()
            const emit = () => { for (const fn of [...listeners]) fn() }
            let unsubscribeStore = null

            const detachStore = () => {
              if (typeof unsubscribeStore === 'function') {
                try { unsubscribeStore() } catch {}
              }
              unsubscribeStore = null
            }

            const attachStore = () => {
              detachStore()
              if (listeners.size > 0 && directory !== null) {
                unsubscribeStore = directory.store.subscribe(emit)
              }
            }

            const refreshDirectory = () => {
              if (directory === null) {
                directory = resolveDirectory()
                if (listeners.size > 0) attachStore()
                emit()
              }
              return directory
            }

            return {
              available: sessionAvailable,
              directory: {
                getSnapshot: () => (directory !== null ? directory.store.getSnapshot() : EMPTY_DIRECTORY_SNAPSHOT),
                subscribe: (fn) => {
                  const wasEmpty = listeners.size === 0
                  listeners.add(fn)
                  if (wasEmpty) {
                    if (directory === null) directory = resolveDirectory()
                    attachStore()
                  }
                  return () => {
                    listeners.delete(fn)
                    if (listeners.size === 0) detachStore()
                  }
                },
              },
              catalog: globalCatalog,
              setTeamEnabled: (enabled) => {
                const api = agentTeamsRemote()
                if (!api || typeof api.setEnabled !== 'function') {
                  return Promise.reject(new Error('agentTeams service is unavailable'))
                }
                try {
                  return Promise.resolve(api.setEnabled(sessionId, enabled))
                } catch (error) {
                  return Promise.reject(error)
                }
              },
              load: () => {
                try { directories.catalog?.load?.()?.catch?.(() => {}) } catch {}
                const dir = refreshDirectory()
                if (sessionAvailable && dir !== null) dir.load().catch(() => {})
              },
              select: (selection) => {
                const dir = refreshDirectory()
                if (!sessionAvailable) return Promise.reject(new Error('model selection is unavailable for addressed subagent sessions'))
                if (dir === null) {
                  if (remoteSession === undefined || typeof remoteSession.selectModel !== 'function') {
                    return Promise.reject(new Error('this session has no model directory yet — click again'))
                  }
                  return remoteSession.selectModel({
                    sessionId,
                    provider: selection.provider,
                    model: selection.model,
                    ...(selection.reasoningEffort === undefined ? {} : { reasoningEffort: selection.reasoningEffort }),
                  }).then((result) => {
                    if (result.ok) return result
                    throw new Error(`${result.error?.code ?? ''}${result.error?.code ? ': ' : ''}${result.error?.message ?? ''}`)
                  })
                }
                return dir.select(selection)
              },
            }
          },
        }, CherryModelSelect))
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  },
})
