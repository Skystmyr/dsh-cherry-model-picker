// dsh-cherry-model-picker — Cherry Studio style grouped model picker for DeepSeek Harness.
// Occupies conversation.input.model, providing automatic source/family/provider/custom grouping,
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
      'picker.modeSource': '按名称后缀',
      'picker.sourceOther': '其他模型',
      'picker.modeFamily': '按家族',
      'picker.modeProvider': '按渠道',
      'picker.modeCustom': '自定义分组',
      'picker.manageGroups': '配置分组规则',
      'picker.backToList': '返回模型列表',
      'picker.expand': '切换面板宽度',
      'picker.sortGroups': '排序',
      'picker.sortGroupsTip': '自定义分组顺序',
      'picker.sortTitle': '分组排序 · {mode}',
      'picker.sortHint': '拖动 ⋮⋮ 或使用按钮调整顺序；未排序的新分组会自动排在后面。',
      'picker.sortCustomHint': '调整后的顺序会同步到「自定义分组」和规则列表。',
      'picker.sortDone': '完成',
      'picker.sortTop': '置顶',
      'picker.sortUp': '上移',
      'picker.sortDown': '下移',
      'picker.sortDrag': '拖动排序',
      'picker.sortReset': '恢复默认排序',
      'picker.sortConfirmReset': '确认恢复？',
      'picker.sortEmpty': '当前模式下暂无可排序的分组。',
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
      'picker.modeSource': 'Name suffix',
      'picker.sourceOther': 'Other models',
      'picker.modeFamily': 'Family',
      'picker.modeProvider': 'Provider',
      'picker.modeCustom': 'Custom',
      'picker.manageGroups': 'Configure groups',
      'picker.backToList': 'Back to models',
      'picker.expand': 'Toggle panel width',
      'picker.sortGroups': 'Sort',
      'picker.sortGroupsTip': 'Customize group order',
      'picker.sortTitle': 'Sort groups · {mode}',
      'picker.sortHint': 'Drag ⋮⋮ or use the buttons to reorder; new groups appear after ordered ones.',
      'picker.sortCustomHint': 'Changes sync directly with custom group rules.',
      'picker.sortDone': 'Done',
      'picker.sortTop': 'Top',
      'picker.sortUp': 'Move up',
      'picker.sortDown': 'Move down',
      'picker.sortDrag': 'Drag to reorder',
      'picker.sortReset': 'Reset order',
      'picker.sortConfirmReset': 'Confirm reset?',
      'picker.sortEmpty': 'No groups to sort in this mode yet.',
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
    const DEFAULT_MODE = 'source'
    const GROUP_ORDER_MODES = ['source', 'family', 'provider']

    function sanitizeGroupOrder(raw) {
      const out = {}
      if (!raw || typeof raw !== 'object') return out
      for (const mode of GROUP_ORDER_MODES) {
        if (!Array.isArray(raw[mode])) continue
        const seen = new Set()
        const list = []
        for (const id of raw[mode]) {
          if (typeof id === 'string' && id !== '' && id !== '__favorites__' && !seen.has(id)) {
            seen.add(id)
            list.push(id)
          }
        }
        if (list.length > 0) out[mode] = list
      }
      return out
    }

    function sortSectionsWithOrder(list, orderIds) {
      const hasOrder = Array.isArray(orderIds) && orderIds.length > 0
      const rank = hasOrder ? new Map(orderIds.map((id, idx) => [id, idx])) : null
      const tailId = hasOrder ? orderIds[orderIds.length - 1] : null
      const otherAtEnd = tailId === 'source:other' || tailId === 'fam:other'
      const rankOf = (id) => {
        if (rank.has(id)) {
          if (otherAtEnd && id === tailId) return orderIds.length - 0.1
          return rank.get(id)
        }
        return otherAtEnd ? orderIds.length - 0.5 : Number.POSITIVE_INFINITY
      }
      return [...list].sort((a, b) => {
        if (a.id === '__favorites__') return -1
        if (b.id === '__favorites__') return 1
        if (rank) {
          const ra = rankOf(a.id)
          const rb = rankOf(b.id)
          if (ra !== rb) return ra - rb
        }
        return a.order - b.order || a.title.localeCompare(b.title, 'zh-Hans-CN')
      })
    }

    function moveArrayItem(list, fromIndex, toIndex) {
      if (!Array.isArray(list)) return []
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
        return list
      }
      const next = [...list]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    }

    // ---- Persistence -------------------------------------------------------
    function loadPrefs() {
      const defaults = {
        mode: DEFAULT_MODE,
        wide: false,
        collapsed: {},
        favorites: [],
        customGroups: [], // [{ id, name, rules: string[] }]
        groupOrder: {}, // { source?: string[], family?: string[], provider?: string[] }
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return defaults
        const parsed = JSON.parse(raw)
        return {
          mode: ['source', 'family', 'provider', 'custom'].includes(parsed.mode) ? parsed.mode : DEFAULT_MODE,
          wide: Boolean(parsed.wide),
          collapsed: parsed.collapsed && typeof parsed.collapsed === 'object' ? parsed.collapsed : {},
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites.filter((x) => typeof x === 'string') : [],
          customGroups: Array.isArray(parsed.customGroups)
            ? parsed.customGroups.filter((g) => g && typeof g.id === 'string' && typeof g.name === 'string' && Array.isArray(g.rules))
            : [],
          groupOrder: sanitizeGroupOrder(parsed.groupOrder),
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
    const MODEL_SOURCES = [
      { id: 'antigravity', suffix: 'Antigravity (local agy CLI)', color: '#4285F4' },
      { id: 'gemini-web', suffix: 'Gemini 网页版', color: '#4285F4' },
      { id: 'chatgpt', suffix: 'ChatGPT', color: '#10A37F' },
      { id: 'workbuddy', suffix: 'WorkBuddy', color: '#396CDE' },
      { id: 'ai-studio', suffix: 'Google AI Studio', color: '#6366F1' },
    ]

    function splitModelSource(displayName) {
      const match = /^(.+)\s*[·・•∙]\s*([^·・•∙]+)$/.exec(displayName)
      if (match === null) return null
      const name = match[1].trim()
      const suffix = match[2].trim().replace(/\s+/g, ' ')
      if (name === '' || suffix === '') return null
      const key = suffix.toLowerCase()
      const order = MODEL_SOURCES.findIndex((source) => source.suffix.toLowerCase() === key)
      const source = order === -1
        ? { id: `dynamic:${key}`, suffix, color: '#6B7280' }
        : MODEL_SOURCES[order]
      return { source, order: order === -1 ? MODEL_SOURCES.length : order, name }
    }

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
      { id: 'hunyuan', label: 'Hunyuan', color: '#2563EB', re: /\bhunyuan\b|\bhy(?=$|[\s_.\d-])|混元/i },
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

    /* Model brand artwork: Lobe Icons, upstream commit ea434b96e75813517b377825e01c0df61dee8836.
     * https://github.com/lobehub/lobe-icons
     * MIT License
     *
     * Copyright (c) 2023 LobeHub
     *
     * Permission is hereby granted, free of charge, to any person obtaining a copy
     * of this software and associated documentation files (the "Software"), to deal
     * in the Software without restriction, including without limitation the rights
     * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     * copies of the Software, and to permit persons to whom the Software is
     * furnished to do so, subject to the following conditions:
     *
     * The above copyright notice and this permission notice shall be included in all
     * copies or substantial portions of the Software.
     *
     * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
     * SOFTWARE.
     */
    const MODEL_BRAND_ARTWORK = Object.freeze({
      deepseek: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>DeepSeek</title><path d=\"M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588zM11.581 18c-2.089-1.642-3.102-2.183-3.52-2.16-.392.024-.321.471-.235.763.09.288.207.486.371.739.114.167.192.416-.113.603-.673.416-1.842-.14-1.897-.167-1.361-.802-2.5-1.86-3.301-3.307-.774-1.393-1.224-2.887-1.298-4.482-.02-.386.093-.522.477-.592a4.696 4.696 0 011.529-.039c2.132.312 3.946 1.265 5.468 2.774.868.86 1.525 1.887 2.202 2.891.72 1.066 1.494 2.082 2.48 2.914.348.292.625.514.891.677-.802.09-2.14.11-3.054-.614zm1-6.44a.306.306 0 01.415-.287.302.302 0 01.2.288.306.306 0 01-.31.307.303.303 0 01-.304-.308zm3.11 1.596c-.2.081-.399.151-.59.16a1.245 1.245 0 01-.798-.254c-.274-.23-.47-.358-.552-.758a1.73 1.73 0 01.016-.588c.07-.327-.008-.537-.239-.727-.187-.156-.426-.199-.688-.199a.559.559 0 01-.254-.078c-.11-.054-.2-.19-.114-.358.028-.054.16-.186.192-.21.356-.202.767-.136 1.146.016.352.144.618.408 1.001.782.391.451.462.576.685.914.176.265.336.537.445.848.067.195-.019.354-.25.452z\" fill=\"#4D6BFE\"></path></svg>",
      gemini: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Gemini</title><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs></svg>",
      gemma: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Gemma</title><defs><linearGradient id=\"lobe-icons-gemma-_R_0_\" x1=\"24.419%\" x2=\"75.194%\" y1=\"75.581%\" y2=\"25.194%\"><stop offset=\"0%\" stop-color=\"#446EFF\"></stop><stop offset=\"36.661%\" stop-color=\"#2E96FF\"></stop><stop offset=\"83.221%\" stop-color=\"#B1C5FF\"></stop></linearGradient></defs><path d=\"M12.34 5.953a8.233 8.233 0 01-.247-1.125V3.72a8.25 8.25 0 015.562 2.232H12.34zm-.69 0c.113-.373.199-.755.257-1.145V3.72a8.25 8.25 0 00-5.562 2.232h5.304zm-5.433.187h5.373a7.98 7.98 0 01-.267.696 8.41 8.41 0 01-1.76 2.65L6.216 6.14zm-.264-.187H2.977v.187h2.915a8.436 8.436 0 00-2.357 5.767H0v.186h3.535a8.436 8.436 0 002.357 5.767H2.977v.186h2.976v2.977h.187v-2.915a8.436 8.436 0 005.767 2.357V24h.186v-3.535a8.436 8.436 0 005.767-2.357v2.915h.186v-2.977h2.977v-.186h-2.915a8.436 8.436 0 002.357-5.767H24v-.186h-3.535a8.436 8.436 0 00-2.357-5.767h2.915v-.187h-2.977V2.977h-.186v2.915a8.436 8.436 0 00-5.767-2.357V0h-.186v3.535A8.436 8.436 0 006.14 5.892V2.977h-.187v2.976zm6.14 14.326a8.25 8.25 0 005.562-2.233H12.34c-.108.367-.19.743-.247 1.126v1.107zm-.186-1.087a8.015 8.015 0 00-.258-1.146H6.345a8.25 8.25 0 005.562 2.233v-1.087zm-8.186-7.285h1.107a8.23 8.23 0 001.125-.247V6.345a8.25 8.25 0 00-2.232 5.562zm1.087.186H3.72a8.25 8.25 0 002.232 5.562v-5.304a8.012 8.012 0 00-1.145-.258zm15.47-.186a8.25 8.25 0 00-2.232-5.562v5.315c.367.108.743.19 1.126.247h1.107zm-1.086.186c-.39.058-.772.144-1.146.258v5.304a8.25 8.25 0 002.233-5.562h-1.087zm-1.332 5.69V12.41a7.97 7.97 0 00-.696.267 8.409 8.409 0 00-2.65 1.76l3.346 3.346zm0-6.18v-5.45l-.012-.013h-5.451c.076.235.162.468.26.696a8.698 8.698 0 001.819 2.688 8.698 8.698 0 002.688 1.82c.228.097.46.183.696.259zM6.14 17.848V12.41c.235.078.468.167.696.267a8.403 8.403 0 012.688 1.799 8.404 8.404 0 011.799 2.688c.1.228.19.46.267.696H6.152l-.012-.012zm0-6.245V6.326l3.29 3.29a8.716 8.716 0 01-2.594 1.728 8.14 8.14 0 01-.696.259zm6.257 6.257h5.277l-3.29-3.29a8.716 8.716 0 00-1.728 2.594 8.135 8.135 0 00-.259.696zm-2.347-7.81a9.435 9.435 0 01-2.88 1.96 9.14 9.14 0 012.88 1.94 9.14 9.14 0 011.94 2.88 9.435 9.435 0 011.96-2.88 9.14 9.14 0 012.88-1.94 9.435 9.435 0 01-2.88-1.96 9.434 9.434 0 01-1.96-2.88 9.14 9.14 0 01-1.94 2.88z\" fill=\"url(#lobe-icons-gemma-_R_0_)\" fill-rule=\"evenodd\"></path></svg>",
      claude: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Claude</title><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></svg>",
      openai: "<svg fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>OpenAI</title><path d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></svg>",
      qwen: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Qwen</title><path d=\"M19.713 2.825h-5.907c0-.251-.066-.503-.196-.728L12.819.728A1.46 1.46 0 0 0 11.559 0h-1.58c-.52 0-1 .275-1.26.728l-2.42 4.19a1.45 1.45 0 0 0 0 1.453l.791 1.37c.26.448.74.727 1.26.727h11.36c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-.79-1.37a1.46 1.46 0 0 0-1.26-.728zM.195 9.905l2.951 5.115a1.46 1.46 0 0 0-.531.531l-.791 1.37a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h4.84c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451L5.086 7.083a1.46 1.46 0 0 0-1.26-.728h-1.58c-.52 0-1 .276-1.26.728l-.79 1.37a1.45 1.45 0 0 0 0 1.452m15.888 13.367 2.951-5.115c.217.125.469.196.728.196h1.582c.52 0 1-.275 1.26-.728l.79-1.37a1.45 1.45 0 0 0 0-1.451l-2.42-4.191a1.46 1.46 0 0 0-1.259-.728h-1.582c-.52 0-1 .276-1.259.728l-5.678 9.838a1.45 1.45 0 0 0 0 1.452l.79 1.37c.26.448.74.727 1.26.727h1.582c.52 0 1-.275 1.26-.728z\" fill=\"#082dff\"></path></svg>",
      glm: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Zhipu</title><path d=\"M11.991 23.503a.24.24 0 00-.244.248.24.24 0 00.244.249.24.24 0 00.245-.249.24.24 0 00-.22-.247l-.025-.001zM9.671 5.365a1.697 1.697 0 011.099 2.132l-.071.172-.016.04-.018.054c-.07.16-.104.32-.104.498-.035.71.47 1.279 1.186 1.314h.366c1.309.053 2.338 1.173 2.286 2.523-.052 1.332-1.152 2.38-2.478 2.327h-.174c-.715.018-1.274.64-1.239 1.368 0 .124.018.23.053.337.209.373.54.658.96.8.75.23 1.517-.125 1.9-.782l.018-.035c.402-.64 1.17-.96 1.92-.711.854.284 1.378 1.226 1.099 2.167a1.661 1.661 0 01-2.077 1.102 1.711 1.711 0 01-.907-.711l-.017-.035c-.2-.323-.463-.58-.851-.711l-.056-.018a1.646 1.646 0 00-1.954.746 1.66 1.66 0 01-1.065.764 1.677 1.677 0 01-1.989-1.279c-.209-.906.332-1.83 1.257-2.043a1.51 1.51 0 01.296-.035h.018c.68-.071 1.151-.622 1.116-1.333a1.307 1.307 0 00-.227-.693 2.515 2.515 0 01-.366-1.403 2.39 2.39 0 01.366-1.208c.14-.195.21-.444.227-.693.018-.71-.506-1.261-1.186-1.332l-.07-.018a1.43 1.43 0 01-.299-.07l-.05-.019a1.7 1.7 0 01-1.047-2.114 1.68 1.68 0 012.094-1.101zm-5.575 10.11c.26-.264.639-.367.994-.27.355.096.633.379.728.74.095.362-.007.748-.267 1.013-.402.41-1.053.41-1.455 0a1.062 1.062 0 010-1.482zm14.845-.294c.359-.09.738.024.992.297.254.274.344.665.237 1.025-.107.36-.396.634-.756.718-.551.128-1.1-.22-1.23-.781a1.05 1.05 0 01.757-1.26zm-.064-4.39c.314.32.49.753.49 1.206 0 .452-.176.886-.49 1.206-.315.32-.74.5-1.185.5-.444 0-.87-.18-1.184-.5a1.727 1.727 0 010-2.412 1.654 1.654 0 012.369 0zm-11.243.163c.364.484.447 1.128.218 1.691a1.665 1.665 0 01-2.188.923c-.855-.36-1.26-1.358-.907-2.228a1.68 1.68 0 011.33-1.038c.593-.08 1.183.169 1.547.652zm11.545-4.221c.368 0 .708.2.892.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.892.524c-.568 0-1.03-.47-1.03-1.048 0-.579.462-1.048 1.03-1.048zm-14.358 0c.368 0 .707.2.891.524.184.324.184.724 0 1.048a1.026 1.026 0 01-.891.524c-.569 0-1.03-.47-1.03-1.048 0-.579.461-1.048 1.03-1.048zm10.031-1.475c.925 0 1.675.764 1.675 1.706s-.75 1.705-1.675 1.705-1.674-.763-1.674-1.705c0-.942.75-1.706 1.674-1.706zm-2.626-.684c.362-.082.653-.356.761-.718a1.062 1.062 0 00-.238-1.028 1.017 1.017 0 00-.996-.294c-.547.14-.881.7-.752 1.257.13.558.675.907 1.225.783zm0 16.876c.359-.087.644-.36.75-.72a1.062 1.062 0 00-.237-1.019 1.018 1.018 0 00-.985-.301 1.037 1.037 0 00-.762.717c-.108.361-.017.754.239 1.028.245.263.606.377.953.305l.043-.01zM17.19 3.5a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64a.631.631 0 00-.628.64c0 .355.28.64.628.64zm-10.38 0a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64a.631.631 0 00-.628.64c0 .355.279.64.628.64zm-5.182 7.852a.631.631 0 00-.628.64c0 .354.28.639.628.639a.63.63 0 00.627-.606l.001-.034a.62.62 0 00-.628-.64zm5.182 9.13a.631.631 0 00-.628.64c0 .355.279.64.628.64a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm10.38.018a.631.631 0 00-.628.64c0 .355.28.64.628.64a.631.631 0 00.628-.64c0-.355-.279-.64-.628-.64zm5.182-9.148a.631.631 0 00-.628.64c0 .354.279.639.628.639a.631.631 0 00.628-.64c0-.355-.28-.64-.628-.64zm-.384-4.992a.24.24 0 00.244-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249c0 .142.122.249.244.249zM11.991.497a.24.24 0 00.245-.248A.24.24 0 0011.99 0a.24.24 0 00-.244.249c0 .133.108.236.223.247l.021.001zM2.011 6.36a.24.24 0 00.245-.249.24.24 0 00-.244-.249.24.24 0 00-.244.249.24.24 0 00.244.249zm0 11.263a.24.24 0 00-.243.248.24.24 0 00.244.249.24.24 0 00.244-.249.252.252 0 00-.244-.248zm19.995-.018a.24.24 0 00-.245.248.24.24 0 00.245.25.24.24 0 00.244-.25.252.252 0 00-.244-.248z\" fill=\"#3859FF\" fill-rule=\"nonzero\"></path></svg>",
      kimi: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Kimi</title><path d=\"M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z\" fill=\"#1783FF\"></path><path d=\"M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z\" fill=\"currentColor\"></path></svg>",
      minimax: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Minimax</title><defs><linearGradient id=\"lobe-icons-minimax-_R_0_\" x1=\"0%\" x2=\"100.182%\" y1=\"50.057%\" y2=\"50.057%\"><stop offset=\"0%\" stop-color=\"#E2167E\"></stop><stop offset=\"100%\" stop-color=\"#FE603C\"></stop></linearGradient></defs><path d=\"M16.278 2c1.156 0 2.093.927 2.093 2.07v12.501a.74.74 0 00.744.709.74.74 0 00.743-.709V9.099a2.06 2.06 0 012.071-2.049A2.06 2.06 0 0124 9.1v6.561a.649.649 0 01-.652.645.649.649 0 01-.653-.645V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v7.472a2.037 2.037 0 01-2.048 2.026 2.037 2.037 0 01-2.048-2.026v-12.5a.785.785 0 00-.788-.753.785.785 0 00-.789.752l-.001 15.904A2.037 2.037 0 0113.441 22a2.037 2.037 0 01-2.048-2.026V18.04c0-.356.292-.645.652-.645.36 0 .652.289.652.645v1.934c0 .263.142.506.372.638.23.131.514.131.744 0a.734.734 0 00.372-.638V4.07c0-1.143.937-2.07 2.093-2.07zm-5.674 0c1.156 0 2.093.927 2.093 2.07v11.523a.648.648 0 01-.652.645.648.648 0 01-.652-.645V4.07a.785.785 0 00-.789-.78.785.785 0 00-.789.78v14.013a2.06 2.06 0 01-2.07 2.048 2.06 2.06 0 01-2.071-2.048V9.1a.762.762 0 00-.766-.758.762.762 0 00-.766.758v3.8a2.06 2.06 0 01-2.071 2.049A2.06 2.06 0 010 12.9v-1.378c0-.357.292-.646.652-.646.36 0 .653.29.653.646V12.9c0 .418.343.757.766.757s.766-.339.766-.757V9.099a2.06 2.06 0 012.07-2.048 2.06 2.06 0 012.071 2.048v8.984c0 .419.343.758.767.758.423 0 .766-.339.766-.758V4.07c0-1.143.937-2.07 2.093-2.07z\" fill=\"url(#lobe-icons-minimax-_R_0_)\" fill-rule=\"nonzero\"></path></svg>",
      grok: "<svg fill=\"currentColor\" fill-rule=\"evenodd\" height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Grok</title><path d=\"M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815\"></path></svg>",
      doubao: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Doubao</title><path d=\"M5.31 15.756c.172-3.75 1.883-5.999 2.549-6.739-3.26 2.058-5.425 5.658-6.358 8.308v1.12C1.501 21.513 4.226 24 7.59 24a6.59 6.59 0 002.2-.375c.353-.12.7-.248 1.039-.378.913-.899 1.65-1.91 2.243-2.992-4.877 2.431-7.974.072-7.763-4.5l.002.001z\" fill=\"#1E37FC\"></path><path d=\"M22.57 10.283c-1.212-.901-4.109-2.404-7.397-2.8.295 3.792.093 8.766-2.1 12.773a12.782 12.782 0 01-2.244 2.992c3.764-1.448 6.746-3.457 8.596-5.219 2.82-2.683 3.353-5.178 3.361-6.66a2.737 2.737 0 00-.216-1.084v-.002z\" fill=\"#37E1BE\"></path><path d=\"M14.303 1.867C12.955.7 11.248 0 9.39 0 7.532 0 5.883.677 4.545 1.807 2.791 3.29 1.627 5.557 1.5 8.125v9.201c.932-2.65 3.097-6.25 6.357-8.307.5-.318 1.025-.595 1.569-.829 1.883-.801 3.878-.932 5.746-.706-.222-2.83-.718-5.002-.87-5.617h.001z\" fill=\"#A569FF\"></path><path d=\"M17.305 4.961a199.47 199.47 0 01-1.08-1.094c-.202-.213-.398-.419-.586-.622l-1.333-1.378c.151.615.648 2.786.869 5.617 3.288.395 6.185 1.898 7.396 2.8-1.306-1.275-3.475-3.487-5.266-5.323z\" fill=\"#1E37FC\"></path></svg>",
      seed: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>ByteDance</title><path d=\"M14.944 18.587l-1.704-.445V10.01l1.824-.462c1-.254 1.84-.461 1.88-.453.032 0 .056 2.235.056 4.972v4.973l-.176-.008c-.104 0-.952-.207-1.88-.446z\" fill=\"#00C8D2\" fill-rule=\"nonzero\"></path><path d=\"M7 16.542c0-2.736.024-4.98.064-4.98.032-.008.872.2 1.88.454l1.816.461-.016 4.05-.024 4.049-1.632.422c-.896.23-1.736.445-1.856.469L7 21.523v-4.98z\" fill=\"#3C8CFF\" fill-rule=\"nonzero\"></path><path d=\"M19.24 12.477c0-9.03.008-9.515.144-9.475.072.024.784.207 1.576.406.792.207 1.576.405 1.744.445l.296.08-.016 8.56-.024 8.568-1.624.414c-.888.23-1.728.437-1.856.47l-.24.055v-9.523z\" fill=\"#78E6DC\" fill-rule=\"nonzero\"></path><path d=\"M1 12.509c0-4.678.024-8.505.064-8.505.032 0 .872.207 1.872.454l1.824.461v7.582c0 4.16-.016 7.574-.032 7.574-.024 0-.872.215-1.88.47L1 21.013v-8.505z\" fill=\"#325AB4\"></path></svg>",
      llama: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Meta</title><path d=\"M6.897 4h-.024l-.031 2.615h.022c1.715 0 3.046 1.357 5.94 6.246l.175.297.012.02 1.62-2.438-.012-.019a48.763 48.763 0 00-1.098-1.716 28.01 28.01 0 00-1.175-1.629C10.413 4.932 8.812 4 6.896 4z\" fill=\"url(#lobe-icons-meta-0-_R_0_)\"></path><path d=\"M6.873 4C4.95 4.01 3.247 5.258 2.02 7.17a4.352 4.352 0 00-.01.017l2.254 1.231.011-.017c.718-1.083 1.61-1.774 2.568-1.785h.021L6.896 4h-.023z\" fill=\"url(#lobe-icons-meta-1-_R_0_)\"></path><path d=\"M2.019 7.17l-.011.017C1.2 8.447.598 9.995.274 11.664l-.005.022 2.534.6.004-.022c.27-1.467.786-2.828 1.456-3.845l.011-.017L2.02 7.17z\" fill=\"url(#lobe-icons-meta-2-_R_0_)\"></path><path d=\"M2.807 12.264l-2.533-.6-.005.022c-.177.918-.267 1.851-.269 2.786v.023l2.598.233v-.023a12.591 12.591 0 01.21-2.44z\" fill=\"url(#lobe-icons-meta-3-_R_0_)\"></path><path d=\"M2.677 15.537a5.462 5.462 0 01-.079-.813v-.022L0 14.468v.024a8.89 8.89 0 00.146 1.652l2.535-.585a4.106 4.106 0 01-.004-.022z\" fill=\"url(#lobe-icons-meta-4-_R_0_)\"></path><path d=\"M3.27 16.89c-.284-.31-.484-.756-.589-1.328l-.004-.021-2.535.585.004.021c.192 1.01.568 1.85 1.106 2.487l.014.017 2.018-1.745a2.106 2.106 0 01-.015-.016z\" fill=\"url(#lobe-icons-meta-5-_R_0_)\"></path><path d=\"M10.78 9.654c-1.528 2.35-2.454 3.825-2.454 3.825-2.035 3.2-2.739 3.917-3.871 3.917a1.545 1.545 0 01-1.186-.508l-2.017 1.744.014.017C2.01 19.518 3.058 20 4.356 20c1.963 0 3.374-.928 5.884-5.33l1.766-3.13a41.283 41.283 0 00-1.227-1.886z\" fill=\"#0082FB\"></path><path d=\"M13.502 5.946l-.016.016c-.4.43-.786.908-1.16 1.416.378.483.768 1.024 1.175 1.63.48-.743.928-1.345 1.367-1.807l.016-.016-1.382-1.24z\" fill=\"url(#lobe-icons-meta-6-_R_0_)\"></path><path d=\"M20.918 5.713C19.853 4.633 18.583 4 17.225 4c-1.432 0-2.637.787-3.723 1.944l-.016.016 1.382 1.24.016-.017c.715-.747 1.408-1.12 2.176-1.12.826 0 1.6.39 2.27 1.075l.015.016 1.589-1.425-.016-.016z\" fill=\"#0082FB\"></path><path d=\"M23.998 14.125c-.06-3.467-1.27-6.566-3.064-8.396l-.016-.016-1.588 1.424.015.016c1.35 1.392 2.277 3.98 2.361 6.971v.023h2.292v-.022z\" fill=\"url(#lobe-icons-meta-7-_R_0_)\"></path><path d=\"M23.998 14.15v-.023h-2.292v.022c.004.14.006.282.006.424 0 .815-.121 1.474-.368 1.95l-.011.022 1.708 1.782.013-.02c.62-.96.946-2.293.946-3.91 0-.083 0-.165-.002-.247z\" fill=\"url(#lobe-icons-meta-8-_R_0_)\"></path><path d=\"M21.344 16.52l-.011.02c-.214.402-.519.67-.917.787l.778 2.462a3.493 3.493 0 00.438-.182 3.558 3.558 0 001.366-1.218l.044-.065.012-.02-1.71-1.784z\" fill=\"url(#lobe-icons-meta-9-_R_0_)\"></path><path d=\"M19.92 17.393c-.262 0-.492-.039-.718-.14l-.798 2.522c.449.153.927.222 1.46.222.492 0 .943-.073 1.352-.215l-.78-2.462c-.167.05-.341.075-.517.073z\" fill=\"url(#lobe-icons-meta-10-_R_0_)\"></path><path d=\"M18.323 16.534l-.014-.017-1.836 1.914.016.017c.637.682 1.246 1.105 1.937 1.337l.797-2.52c-.291-.125-.573-.353-.9-.731z\" fill=\"url(#lobe-icons-meta-11-_R_0_)\"></path><path d=\"M18.309 16.515c-.55-.642-1.232-1.712-2.303-3.44l-1.396-2.336-.011-.02-1.62 2.438.012.02.989 1.668c.959 1.61 1.74 2.774 2.493 3.585l.016.016 1.834-1.914a2.353 2.353 0 01-.014-.017z\" fill=\"url(#lobe-icons-meta-12-_R_0_)\"></path><defs><linearGradient id=\"lobe-icons-meta-0-_R_0_\" x1=\"75.897%\" x2=\"26.312%\" y1=\"89.199%\" y2=\"12.194%\"><stop offset=\".06%\" stop-color=\"#0867DF\"></stop><stop offset=\"45.39%\" stop-color=\"#0668E1\"></stop><stop offset=\"85.91%\" stop-color=\"#0064E0\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-1-_R_0_\" x1=\"21.67%\" x2=\"97.068%\" y1=\"75.874%\" y2=\"23.985%\"><stop offset=\"13.23%\" stop-color=\"#0064DF\"></stop><stop offset=\"99.88%\" stop-color=\"#0064E0\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-2-_R_0_\" x1=\"38.263%\" x2=\"60.895%\" y1=\"89.127%\" y2=\"16.131%\"><stop offset=\"1.47%\" stop-color=\"#0072EC\"></stop><stop offset=\"68.81%\" stop-color=\"#0064DF\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-3-_R_0_\" x1=\"47.032%\" x2=\"52.15%\" y1=\"90.19%\" y2=\"15.745%\"><stop offset=\"7.31%\" stop-color=\"#007CF6\"></stop><stop offset=\"99.43%\" stop-color=\"#0072EC\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-4-_R_0_\" x1=\"52.155%\" x2=\"47.591%\" y1=\"58.301%\" y2=\"37.004%\"><stop offset=\"7.31%\" stop-color=\"#007FF9\"></stop><stop offset=\"100%\" stop-color=\"#007CF6\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-5-_R_0_\" x1=\"37.689%\" x2=\"61.961%\" y1=\"12.502%\" y2=\"63.624%\"><stop offset=\"7.31%\" stop-color=\"#007FF9\"></stop><stop offset=\"100%\" stop-color=\"#0082FB\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-6-_R_0_\" x1=\"34.808%\" x2=\"62.313%\" y1=\"68.859%\" y2=\"23.174%\"><stop offset=\"27.99%\" stop-color=\"#007FF8\"></stop><stop offset=\"91.41%\" stop-color=\"#0082FB\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-7-_R_0_\" x1=\"43.762%\" x2=\"57.602%\" y1=\"6.235%\" y2=\"98.514%\"><stop offset=\"0%\" stop-color=\"#0082FB\"></stop><stop offset=\"99.95%\" stop-color=\"#0081FA\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-8-_R_0_\" x1=\"60.055%\" x2=\"39.88%\" y1=\"4.661%\" y2=\"69.077%\"><stop offset=\"6.19%\" stop-color=\"#0081FA\"></stop><stop offset=\"100%\" stop-color=\"#0080F9\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-9-_R_0_\" x1=\"30.282%\" x2=\"61.081%\" y1=\"59.32%\" y2=\"33.244%\"><stop offset=\"0%\" stop-color=\"#027AF3\"></stop><stop offset=\"100%\" stop-color=\"#0080F9\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-10-_R_0_\" x1=\"20.433%\" x2=\"82.112%\" y1=\"50.001%\" y2=\"50.001%\"><stop offset=\"0%\" stop-color=\"#0377EF\"></stop><stop offset=\"99.94%\" stop-color=\"#0279F1\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-11-_R_0_\" x1=\"40.303%\" x2=\"72.394%\" y1=\"35.298%\" y2=\"57.811%\"><stop offset=\".19%\" stop-color=\"#0471E9\"></stop><stop offset=\"100%\" stop-color=\"#0377EF\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-12-_R_0_\" x1=\"32.254%\" x2=\"68.003%\" y1=\"19.719%\" y2=\"84.908%\"><stop offset=\"27.65%\" stop-color=\"#0867DF\"></stop><stop offset=\"100%\" stop-color=\"#0471E9\"></stop></linearGradient></defs></svg>",
      mistral: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Mistral</title><path d=\"M3.428 3.4h3.429v3.428H3.428V3.4zm13.714 0h3.43v3.428h-3.43V3.4z\" fill=\"gold\"></path><path d=\"M3.428 6.828h6.857v3.429H3.429V6.828zm10.286 0h6.857v3.429h-6.857V6.828z\" fill=\"#FFAF00\"></path><path d=\"M3.428 10.258h17.144v3.428H3.428v-3.428z\" fill=\"#FF8205\"></path><path d=\"M3.428 13.686h3.429v3.428H3.428v-3.428zm6.858 0h3.429v3.428h-3.429v-3.428zm6.856 0h3.43v3.428h-3.43v-3.428z\" fill=\"#FA500F\"></path><path d=\"M0 17.114h10.286v3.429H0v-3.429zm13.714 0H24v3.429H13.714v-3.429z\" fill=\"#E10500\"></path></svg>",
      hunyuan: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Hunyuan</title><circle cx=\"12\" cy=\"12\" fill=\"#0055E9\" r=\"12\"></circle><path d=\"M12 0c.518 0 1.028.033 1.528.096A6.188 6.188 0 0112.12 12.28l-.12.001c-2.99 0-5.242 2.179-5.554 5.11-.223 2.086.353 4.412 2.242 6.146C3.672 22.1 0 17.479 0 12 0 5.373 5.373 0 12 0z\" fill=\"#A8DFF5\"></path><path d=\"M5.286 5a2.438 2.438 0 01.682 3.38c-3.962 5.966-3.215 10.743 2.648 15.136C3.636 22.056 0 17.452 0 12c0-1.787.39-3.482 1.09-5.006.253-.435.525-.872.817-1.311A2.438 2.438 0 015.286 5z\" fill=\"#0055E9\"></path><path d=\"M12.98.04c.272.021.543.053.81.093.583.106 1.117.254 1.538.44 6.638 2.927 8.07 10.052 1.748 15.642a4.125 4.125 0 01-5.822-.358c-1.51-1.706-1.3-4.184.357-5.822.858-.848 3.108-1.223 4.045-2.441 1.257-1.634 2.122-6.009-2.523-7.506L12.98.039z\" fill=\"#00BCFF\"></path><path d=\"M13.528.096A6.187 6.187 0 0112 12.281a5.75 5.75 0 00-1.71.255c.147-.905.595-1.784 1.321-2.501.858-.848 3.108-1.223 4.045-2.441 1.27-1.651 2.14-6.104-2.676-7.554.184.014.367.033.548.056z\" fill=\"#ECECEE\"></path></svg>",
      step: "<svg height=\"1em\" style=\"flex:none;line-height:1\" viewBox=\"0 0 24 24\" width=\"1em\" xmlns=\"http://www.w3.org/2000/svg\"><title>Stepfun</title><path d=\"M22.012 0h1.032v.927H24v.968h-.956V3.78h-1.032V1.896h-1.878v-.97h1.878V0zM2.6 12.371V1.87h.969v10.502h-.97zm10.423.66h10.95v.918h-6.208v9.579h-4.742V13.03zM5.629 3.333v12.356H0v4.51h10.386V8L20.859 8l-.003-4.668-15.227.001z\" fill=\"url(#lobe-icons-stepfun-_R_0_)\" fill-rule=\"evenodd\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-stepfun-_R_0_\" x1=\"1.646\" x2=\"18.342\" y1=\"1.916\" y2=\"22.091\"><stop stop-color=\"#01A9FF\"></stop><stop offset=\"1\" stop-color=\"#0160FF\"></stop></linearGradient></defs></svg>",
    })

    const MODEL_BRAND_IMAGES = new Map(Object.entries(MODEL_BRAND_ARTWORK).map(([id, svg]) => (
      [id, `data:image/svg+xml,${encodeURIComponent(svg)}`]
    )))

    function detectModelBrand(modelId, name) {
      const modelTitle = name.split(/\s+[·・•∙]\s+/u, 1)[0]
      const id = modelId.split('/').at(-1)
      for (const value of [modelTitle, id]) {
        const normalized = value.replace(/_/g, '-')
        const text = normalized.replace(/([a-z])(\d)/gi, '$1 $2')
        if (/\bgemma\b/i.test(text)) return 'gemma'
        if (/\bseed(?:ance|ream)?\b/i.test(text)) return 'seed'
        if (/\b(o1|o3|o4|openai)\b/i.test(normalized)) return 'openai'
        const family = FAMILY_RULES.find((rule) => rule.re.test(text))
        if (family) return family.id
      }
      return null
    }

    function ModelBrandIcon({ brand }) {
      const src = MODEL_BRAND_IMAGES.get(brand)
      if (!src) return null
      return h('img', { className: 'cmp_modelIcon', src, width: 22, height: 22, alt: '', 'aria-hidden': true })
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

    // The composer can sit over artwork, so both controls need an opaque
    // surface. Resolve the current theme colours through the browser, then
    // check text against that actual surface rather than the image behind it.
    function compositeColor(foreground, background) {
      const alpha = foreground[3] / 255
      return [0, 1, 2].map((i) => Math.round(foreground[i] * alpha + background[i] * (1 - alpha)))
    }

    function colorLuminance(rgb) {
      const linear = rgb.map((value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
    }

    function contrastRatio(a, b) {
      const first = colorLuminance(a)
      const second = colorLuminance(b)
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
    }

    function colorDistance(a, b) {
      return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]))
    }

    function readableColor(candidates, background) {
      for (const candidate of candidates) {
        if (!candidate) continue
        const color = compositeColor(candidate, background)
        if (contrastRatio(color, background) >= 4.5) return color
      }
      return contrastRatio([0, 0, 0], background) >= contrastRatio([255, 255, 255], background)
        ? [0, 0, 0] : [255, 255, 255]
    }

    function computeControlPalette({ primary, secondary, base, layer1, layer2, hoverSolid, border, backdropHint }) {
      const fallbackBackdrop = primary && colorLuminance(primary.slice(0, 3)) > 0.5 ? [20, 25, 35] : [255, 255, 255]
      const backdrop = backdropHint && backdropHint[3] > 0
        ? compositeColor(backdropHint, fallbackBackdrop)
        : fallbackBackdrop
      const baseSurface = base && base[3] > 0 ? compositeColor(base, backdrop) : backdrop
      // Prefer layer-2 for a subtly tinted, solid-looking pill surface that still
      // matches the active theme (e.g. misty blue in Maid Atelier light, deep navy in dark).
      const background = layer2 && layer2[3] > 0
        ? compositeColor(layer2, baseSurface)
        : layer1 && layer1[3] > 0
          ? compositeColor(layer1, baseSurface)
          : baseSurface
      const hoverCandidate = hoverSolid && hoverSolid[3] > 0 ? compositeColor(hoverSolid, baseSurface) : null
      const hoverTarget = colorLuminance(background) > 0.35 ? [0, 0, 0] : [255, 255, 255]
      const hover = hoverCandidate && colorDistance(hoverCandidate, background) >= 18
        ? hoverCandidate
        : background.map((value, i) => Math.round(value * 0.91 + hoverTarget[i] * 0.09))
      const borderColor = border && border[3] > 0
        ? compositeColor(border, background)
        : background.map((value, i) => Math.round(value * 0.84 + hoverTarget[i] * 0.16))
      return {
        bg: background,
        hoverBg: hover,
        border: borderColor,
        primary: readableColor([primary, secondary], background),
        secondary: readableColor([secondary, primary], background),
        hoverPrimary: readableColor([primary, secondary], hover),
        hoverSecondary: readableColor([secondary, primary], hover),
      }
    }

    let colorCanvasCtx = null
    function getColorCanvasContext() {
      if (colorCanvasCtx) return colorCanvasCtx
      if (typeof document === 'undefined') return null
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      colorCanvasCtx = canvas.getContext('2d', { willReadFrequently: true })
      return colorCanvasCtx
    }

    function parseCssColor(context, cssColor) {
      if (!cssColor) return [0, 0, 0, 0]
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = 'rgba(0, 0, 0, 0)'
      context.fillStyle = cssColor
      context.fillRect(0, 0, 1, 1)
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }

    function resolveAncestorBackdrop(root, context) {
      const layers = []
      let node = root.parentElement
      while (node) {
        const rgba = parseCssColor(context, getComputedStyle(node).backgroundColor)
        if (rgba[3] > 0) {
          layers.push(rgba)
          if (rgba[3] >= 255) break
        }
        node = node.parentElement
      }
      if (layers.length === 0) return null
      let acc = null
      for (let i = layers.length - 1; i >= 0; i -= 1) {
        const layer = layers[i]
        if (!acc) {
          acc = layer.slice()
        } else {
          const rgb = compositeColor(layer, acc.slice(0, 3))
          const alpha = Math.min(255, Math.round(layer[3] + acc[3] * (1 - layer[3] / 255)))
          acc = [rgb[0], rgb[1], rgb[2], alpha]
        }
      }
      return acc
    }

    function updateControlColors(root) {
      if (!root) return
      const context = getColorCanvasContext()
      if (!context) return
      const probe = document.createElement('span')
      probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;color:transparent'
      root.appendChild(probe)
      const resolve = (token) => {
        probe.style.color = `var(${token}, transparent)`
        return parseCssColor(context, getComputedStyle(probe).color)
      }
      try {
        const borderL2 = resolve('--dsw-alias-border-l2')
        const border = borderL2[3] > 0 ? borderL2 : resolve('--dsw-alias-border-l1')
        const palette = computeControlPalette({
          primary: resolve('--dsw-alias-label-primary'),
          secondary: resolve('--dsw-alias-label-secondary'),
          base: resolve('--dsw-alias-bg-base'),
          layer1: resolve('--dsw-alias-bg-layer-1'),
          layer2: resolve('--dsw-alias-bg-layer-2'),
          hoverSolid: resolve('--dsw-alias-interactive-bg-hover-solid'),
          border,
          backdropHint: resolveAncestorBackdrop(root, context),
        })
        const css = (rgb) => `rgb(${rgb.join(' ')})`
        root.style.setProperty('--cmp-control-bg', css(palette.bg))
        root.style.setProperty('--cmp-control-hover-bg', css(palette.hoverBg))
        root.style.setProperty('--cmp-control-border', css(palette.border))
        root.style.setProperty('--cmp-control-primary', css(palette.primary))
        root.style.setProperty('--cmp-control-secondary', css(palette.secondary))
        root.style.setProperty('--cmp-control-hover-primary', css(palette.hoverPrimary))
        root.style.setProperty('--cmp-control-hover-secondary', css(palette.hoverSecondary))
      } finally {
        probe.remove()
      }
    }

    const NOOP_THEME_HOOK = () => 0

    // ---- Styles ------------------------------------------------------------
    const CSS = `
.cmp_root{min-width:0;max-width:100%;position:relative;display:inline-flex;align-items:center;gap:4px}
.cmp_controls{min-width:0;max-width:100%;display:inline-flex;align-items:center;gap:4px}
.cmp_modelBtn{box-sizing:border-box;border-radius:8px;min-width:0;max-width:min(360px,45cqw);height:28px;color:var(--cmp-control-primary,#203657);cursor:pointer;background:var(--cmp-control-bg,#e8edf6);border:1px solid var(--cmp-control-border,rgba(32,54,87,.16));align-items:center;gap:5px;padding:0 6px 0 8px;font-size:13px;font-weight:500;line-height:20px;display:inline-flex;font-family:inherit;transition:background-color .14s,color .14s,border-color .14s}
.cmp_modelBtn:hover:not(:disabled),.cmp_modelBtn[aria-expanded="true"]{background:var(--cmp-control-hover-bg,#d9e3f2);color:var(--cmp-control-hover-primary,#203657)}
.cmp_modelBtn:disabled{cursor:default;border-style:dashed}
.cmp_modelBtn:focus-visible,.cmp_effortBtn:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.cmp_triggerDot{display:inline-block;width:7px;height:7px;border-radius:50%;flex:none}
.cmp_triggerLabel{display:inline;text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}
.cmp_chevron{color:inherit;flex:none;transition:transform .14s}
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
.cmp_modeRow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
.cmp_modes{display:inline-flex;flex-wrap:wrap;gap:2px;background:var(--dsw-alias-bg-layer-2);padding:2px;border-radius:7px}
.cmp_modeBtn{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:3px 9px;border-radius:5px;cursor:pointer}
.cmp_modeBtn[data-active="true"]{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.cmp_favToggle{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:3px 7px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
.cmp_favToggle:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.cmp_favToggle[data-active="true"]{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 15%,transparent);font-weight:600}
.cmp_modeActions{display:inline-flex;align-items:center;gap:2px;flex:none;margin-left:auto}
.cmp_sortToggle{border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;padding:3px 7px;border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;gap:3px;white-space:nowrap}
.cmp_sortToggle:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_sortToggle:disabled{opacity:.42;cursor:default}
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
.cmp_modelIcon{box-sizing:border-box;flex:none;display:block;background:#fff;border:1px solid var(--dsw-alias-border-l2);border-radius:50%;padding:3px;object-fit:contain}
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
.cmp_input{width:100%;box-sizing:border-box;height:28px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;padding:0 8px;outline:none}
.cmp_input:focus{border-color:var(--dsw-alias-brand-primary)}
.cmp_primaryBtn{height:26px;padding:0 12px;border-radius:6px;border:1px solid var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.cmp_primaryBtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--dsw-alias-bg-layer-2))}
.cmp_primaryBtn:disabled{opacity:.45;cursor:default}
.cmp_secondaryBtn{height:26px;padding:0 10px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}
.cmp_secondaryBtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cmp_secondaryBtn:disabled{opacity:.42;cursor:default}
.cmp_secondaryBtn[data-danger="true"]{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);font-weight:600}
.cmp_cgCard{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cmp_cgInfo{min-width:0;flex:1}
.cmp_cgName{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cmp_cgRules{font-size:11px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_cgActions{display:inline-flex;align-items:center;gap:2px;flex:none}
.cmp_editBtn{border:none;background:transparent;color:var(--dsw-alias-brand-primary);cursor:pointer;font:inherit;font-size:11.5px;padding:3px 6px;border-radius:4px}
.cmp_editBtn:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.cmp_delBtn{border:none;background:transparent;color:var(--dsw-alias-state-error-primary);cursor:pointer;font:inherit;font-size:11.5px;padding:3px 6px;border-radius:4px}
.cmp_delBtn:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}
.cmp_sortHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.cmp_sortHeadTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_sortHint{margin:0;font-size:11.5px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cmp_sortList{display:flex;flex-direction:column;gap:4px;user-select:none}
.cmp_sortItem{position:relative;display:flex;align-items:center;gap:7px;padding:6px 8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);min-width:0}
.cmp_sortItem[data-dragging="true"]{opacity:.55;border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1))}
.cmp_sortItem[data-drop="before"]::before,.cmp_sortItem[data-drop="after"]::after{content:"";position:absolute;left:6px;right:6px;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary);pointer-events:none}
.cmp_sortItem[data-drop="before"]::before{top:-4px}
.cmp_sortItem[data-drop="after"]::after{bottom:-4px}
.cmp_dragHandle{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:grab;padding:2px 3px;font-size:13px;line-height:1;letter-spacing:-1px;flex:none;touch-action:none;border-radius:4px}
.cmp_dragHandle:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.cmp_dragHandle:active{cursor:grabbing}
.cmp_sortTitle{flex:1;min-width:0;font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmp_sortBtns{display:inline-flex;align-items:center;gap:2px;flex:none}
.cmp_sortBtn{border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:11.5px;line-height:1;min-width:22px;height:22px;padding:0 5px;border-radius:5px;display:inline-flex;align-items:center;justify-content:center}
.cmp_sortBtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1)}
.cmp_sortBtn:disabled{opacity:.3;cursor:default}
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
.cmp_effortBtn{box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 7px;border-radius:8px;border:1px solid var(--cmp-control-border,rgba(32,54,87,.16));background:var(--cmp-control-bg,#e8edf6);color:var(--cmp-control-secondary,#465a78);font-size:13px;line-height:20px;cursor:pointer;font-family:inherit;white-space:nowrap;transition:background-color .14s,color .14s,border-color .14s}
.cmp_effortBtn:hover:not(:disabled),.cmp_effortBtn[aria-expanded="true"]{background:var(--cmp-control-hover-bg,#d9e3f2);color:var(--cmp-control-hover-secondary,#465a78)}
.cmp_effortBtn:disabled{cursor:default;border-style:dashed}
.cmp_effortMenu{position:fixed;min-width:120px;max-width:calc(100vw - 24px);background-color:var(--dsw-alias-bg-base);background-image:linear-gradient(var(--dsw-alias-bg-overlay),var(--dsw-alias-bg-overlay));-webkit-backdrop-filter:blur(20px) saturate(120%);backdrop-filter:blur(20px) saturate(120%);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.22));padding:4px;z-index:1200;display:flex;flex-direction:column;gap:1px}
.cmp_effortItem{border:none;background:transparent;color:var(--dsw-alias-label-primary);text-align:left;padding:5px 8px;border-radius:5px;cursor:pointer;font-size:12px;line-height:16px;font-family:inherit;white-space:nowrap;display:flex;align-items:center;justify-content:space-between;gap:8px}
.cmp_effortItem:hover,.cmp_effortItem[data-highlight="true"]{background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cmp_effortCheck{color:var(--dsw-alias-brand-primary);font-size:11px}
.cmp_toast{position:fixed;z-index:1250;max-width:min(360px,calc(100vw - 24px));padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-state-error-primary);background-color:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base));background-image:linear-gradient(var(--dsw-alias-bg-overlay),var(--dsw-alias-bg-overlay));-webkit-backdrop-filter:blur(18px) saturate(120%);backdrop-filter:blur(18px) saturate(120%);color:var(--dsw-alias-state-error-primary);box-shadow:var(--dsw-elevation-prominent,0 8px 24px rgba(0,0,0,.22));font-size:12px;display:flex;align-items:center;gap:8px}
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
.cmp_switchKnob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.22);display:block;transition:transform .14s}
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
    function CherryModelSelect({ locked, available, directory, catalog, load, select, setTeamEnabled, t, useProjection, useSession, useSessions, useTheme, sessionId }) {
      const themeHook = typeof useTheme === 'function' ? useTheme : NOOP_THEME_HOOK
      const themeRevision = themeHook((snapshot) => snapshot?.revision ?? 0)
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
      const [sorting, setSorting] = useState(false)
      const [sortDrag, setSortDrag] = useState(null) // { fromIndex, overIndex, pointerId }
      const [confirmResetSort, setConfirmResetSort] = useState(false)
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
      const sortPaneRef = useRef(null)
      const sortListRef = useRef(null)
      const sortDragRef = useRef(null)

      useLayoutEffect(() => {
        const root = rootRef.current
        updateControlColors(root)
        // Theme styles may be applied by a sibling effect after this commit.
        let frame = requestAnimationFrame(() => { frame = 0; updateControlColors(root) })
        const schedule = () => {
          if (frame) return
          frame = requestAnimationFrame(() => { frame = 0; updateControlColors(root) })
        }
        // Skin plugins may swap themes via root/body attributes or injected styles
        // without emitting theme/change.
        let observer = null
        if (typeof MutationObserver !== 'undefined') {
          observer = new MutationObserver(schedule)
          if (document.documentElement) observer.observe(document.documentElement, { attributes: true })
          if (document.body) observer.observe(document.body, { attributes: true })
          if (document.head) observer.observe(document.head, { childList: true })
        }
        return () => {
          if (frame) cancelAnimationFrame(frame)
          observer?.disconnect()
        }
      }, [themeRevision, available])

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
            const nameSource = model.name == null ? null : splitModelSource(stripVendorPath(rawName))
            const family = detectFamily(model.id, rawName)
            const brand = detectModelBrand(model.id, nameSource?.name ?? cleanName)
            const caps = detectCapabilities(group.id, model)
            const reasoningEffort = defaultEffortFor(model.reasoning)
            list.push({
              key: `${group.id}/${model.id}`,
              group,
              model,
              rawName,
              cleanName: cleanName || rawName,
              decoration,
              nameSource,
              family,
              brand,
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

      const buildSectionsFrom = useCallback((items, includeFavorites) => {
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

        if (includeFavorites && !favOnly && query.trim() === '' && activeCaps.size === 0 && prefs.favorites.length > 0) {
          for (const item of items) {
            if (favSet.has(item.key)) {
              addTo('__favorites__', translate('picker.favoritesGroup'), '#f59e0b', -100, item)
            }
          }
        }

        if (prefs.mode === 'source') {
          for (const item of items) {
            const match = item.nameSource
            if (match) {
              const { source, order } = match
              addTo(`source:${source.id}`, source.suffix, source.color, order, item)
            } else {
              addTo('source:other', translate('picker.sourceOther'), '#6B7280', MODEL_SOURCES.length + 1, item)
            }
          }
        } else if (prefs.mode === 'provider') {
          const providerIndex = new Map(providerGroups.map((g, idx) => [g.id, idx]))
          for (const item of items) {
            const pId = `prov:${item.group.id}`
            addTo(pId, item.group.provider.name, '#4F6BF6', providerIndex.get(item.group.id) ?? 999, item)
          }
        } else if (prefs.mode === 'custom') {
          for (const item of items) {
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
          for (const item of items) {
            const ord = FAMILY_ORDER.has(item.family.id) ? FAMILY_ORDER.get(item.family.id) : (item.family.id === 'other' ? 999 : 500)
            addTo(`fam:${item.family.id}`, item.family.label, item.family.color, ord, item)
          }
        }

        const orderIds = prefs.mode === 'custom' ? null : prefs.groupOrder?.[prefs.mode]
        return sortSectionsWithOrder([...map.values()], orderIds)
      }, [isCustomEmpty, prefs.mode, prefs.customGroups, prefs.favorites.length, prefs.groupOrder, favOnly, favSet, query, activeCaps.size, providerGroups, translate])

      const sections = useMemo(() => {
        const result = buildSectionsFrom(filteredItems, true)
        for (const sec of result) {
          sec.items.sort(compareModelsDescending)
        }
        return result
      }, [buildSectionsFrom, filteredItems])

      // Full unfiltered group list for the sort panel (ignores search/cap/fav filters)
      const sortableSections = useMemo(() => {
        const allSecs = buildSectionsFrom(allItems, false)
        if (prefs.mode === 'custom') {
          const counts = new Map(allSecs.map((sec) => [sec.id, sec.items.length]))
          return prefs.customGroups.map((cg) => ({
            id: `custom:${cg.id}`,
            title: cg.name,
            color: '#6366f1',
            count: counts.get(`custom:${cg.id}`) ?? 0,
          }))
        }
        return allSecs.map((sec) => ({
          id: sec.id,
          title: sec.title,
          color: sec.color,
          count: sec.items.length,
        }))
      }, [buildSectionsFrom, allItems, prefs.mode, prefs.customGroups])

      const hasCustomOrder = prefs.mode !== 'custom' && Array.isArray(prefs.groupOrder?.[prefs.mode]) && prefs.groupOrder[prefs.mode].length > 0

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
      }, [query, activeCaps, favOnly, prefs.mode, managing, sorting, open])

      useEffect(() => {
        if (!open || managing || sorting || visibleItems.length === 0) return
        const host = listRef.current
        if (!host) return
        const el = host.querySelector('[data-highlight="true"]')
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ block: 'nearest' })
        }
      }, [activeIndex, open, managing, sorting, visibleItems.length])

      // When the menu opens, center the currently selected model in the list
      // so models above and below stay visible and easy to pick.
      useLayoutEffect(() => {
        if (!open || managing || sorting || teamView) return undefined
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
        setSorting(false)
        setConfirmResetSort(false)
        sortDragRef.current = null
        setSortDrag(null)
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
          setSorting(false)
          setConfirmResetSort(false)
          sortDragRef.current = null
          setSortDrag(null)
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
            } else if (sorting) {
              setSorting(false)
              setConfirmResetSort(false)
              sortDragRef.current = null
              setSortDrag(null)
            } else {
              closeMenu(true)
            }
            return
          }
          if (managing || sorting || teamView || visibleItems.length === 0) return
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
      }, [open, managing, sorting, teamView, closeMenu, visibleItems, activeIndex, commit])

      useEffect(() => {
        if (!open || managing || teamView) return undefined
        if (sorting) {
          const timer = setTimeout(() => { try { sortPaneRef.current?.focus({ preventScroll: true }) } catch {} }, 0)
          return () => clearTimeout(timer)
        }
        const timer = setTimeout(() => { try { searchRef.current?.focus() } catch {} }, 0)
        return () => clearTimeout(timer)
      }, [open, managing, sorting, teamView])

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

      const moveSortGroup = useCallback((fromIndex, toIndex) => {
        if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return
        if (prefs.mode === 'custom') {
          updatePrefs((prev) => {
            if (toIndex >= prev.customGroups.length || fromIndex >= prev.customGroups.length) return prev
            return { ...prev, customGroups: moveArrayItem(prev.customGroups, fromIndex, toIndex) }
          })
          return
        }
        const snapshotIds = sortableSections.map((sec) => sec.id)
        if (fromIndex >= snapshotIds.length || toIndex >= snapshotIds.length) return
        const reordered = moveArrayItem(snapshotIds, fromIndex, toIndex)
        const mode = prefs.mode
        updatePrefs((prev) => {
          const existing = Array.isArray(prev.groupOrder?.[mode]) ? prev.groupOrder[mode] : []
          const seen = new Set(reordered)
          const merged = [...reordered, ...existing.filter((id) => !seen.has(id))]
          return {
            ...prev,
            groupOrder: { ...(prev.groupOrder ?? {}), [mode]: merged },
          }
        })
      }, [prefs.mode, sortableSections, updatePrefs])

      const handleResetSortOrder = useCallback(() => {
        if (prefs.mode === 'custom') return
        if (!confirmResetSort) {
          setConfirmResetSort(true)
          return
        }
        const mode = prefs.mode
        updatePrefs((prev) => {
          const nextOrder = { ...(prev.groupOrder ?? {}) }
          delete nextOrder[mode]
          return { ...prev, groupOrder: nextOrder }
        })
        setConfirmResetSort(false)
      }, [prefs.mode, confirmResetSort, updatePrefs])

      const handleSortPointerDown = useCallback((event, fromIndex) => {
        if (event.button !== 0 && event.pointerType === 'mouse') return
        if (sortableSections.length < 2) return
        event.preventDefault()
        event.stopPropagation()
        const handle = event.currentTarget
        try { handle.setPointerCapture?.(event.pointerId) } catch {}
        const dragState = { fromIndex, overIndex: fromIndex, pointerId: event.pointerId, handle }
        sortDragRef.current = dragState
        setSortDrag(dragState)
      }, [sortableSections.length])

      const cancelSortDrag = useCallback((event) => {
        const current = sortDragRef.current
        if (!current) return
        if (event && event.pointerId !== undefined && event.pointerId !== current.pointerId) return
        try { current.handle?.releasePointerCapture?.(current.pointerId) } catch {}
        sortDragRef.current = null
        setSortDrag(null)
      }, [])

      useEffect(() => {
        if (!sorting || !sortDrag) return undefined
        const computeOverIndex = (clientY, fallback) => {
          const host = sortListRef.current
          if (!host) return fallback
          const rows = [...host.querySelectorAll('[data-sort-idx]')]
          if (rows.length === 0) return fallback
          for (let i = 0; i < rows.length; i += 1) {
            const rect = rows[i].getBoundingClientRect()
            if (clientY < rect.top + rect.height / 2) return i
          }
          return rows.length - 1
        }
        const onMove = (event) => {
          const current = sortDragRef.current
          if (!current || event.pointerId !== current.pointerId) return
          const scroller = sortPaneRef.current
          if (scroller && scroller.scrollHeight > scroller.clientHeight) {
            const box = scroller.getBoundingClientRect()
            const edge = 32
            if (event.clientY < box.top + edge) {
              scroller.scrollTop -= Math.max(4, Math.round((box.top + edge - event.clientY) / 3))
            } else if (event.clientY > box.bottom - edge) {
              scroller.scrollTop += Math.max(4, Math.round((event.clientY - (box.bottom - edge)) / 3))
            }
          }
          const overIndex = computeOverIndex(event.clientY, current.overIndex)
          if (overIndex !== current.overIndex) {
            const next = { ...current, overIndex }
            sortDragRef.current = next
            setSortDrag(next)
          }
        }
        const finish = (event, commitDrop) => {
          const current = sortDragRef.current
          if (!current || (event && event.pointerId !== current.pointerId)) return
          try { current.handle?.releasePointerCapture?.(current.pointerId) } catch {}
          sortDragRef.current = null
          setSortDrag(null)
          if (commitDrop && current.fromIndex !== current.overIndex) {
            moveSortGroup(current.fromIndex, current.overIndex)
          }
        }
        const onUp = (event) => finish(event, true)
        const onCancel = (event) => finish(event, false)
        const onBlur = () => {
          const current = sortDragRef.current
          if (current) {
            try { current.handle?.releasePointerCapture?.(current.pointerId) } catch {}
          }
          sortDragRef.current = null
          setSortDrag(null)
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp)
        window.addEventListener('pointercancel', onCancel)
        window.addEventListener('blur', onBlur)
        return () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
          window.removeEventListener('pointercancel', onCancel)
          window.removeEventListener('blur', onBlur)
        }
      }, [sorting, sortDrag !== null, moveSortGroup])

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
        updatePrefs({ mode: DEFAULT_MODE, wide: false, collapsed: {}, favorites: [], customGroups: [], groupOrder: {} })
        setEditingGroupId(null)
        setNewGroupName('')
        setNewGroupRules('')
        setConfirmReset(false)
      }, [confirmReset, updatePrefs])

      if (!available) {
        return h('div', { className: 'cmp_root', ref: rootRef },
          h('button', { type: 'button', className: 'cmp_modelBtn', disabled: true, title: translate('picker.unavailable') },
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
      const showChrome = !managing && !sorting && !teamView
      const modeLabels = {
        source: translate('picker.modeSource'),
        family: translate('picker.modeFamily'),
        provider: translate('picker.modeProvider'),
        custom: translate('picker.modeCustom'),
      }

      const sortPaneTitle = translate('picker.sortTitle', { mode: modeLabels[prefs.mode] ?? prefs.mode })
      const sortPane = h('div', { className: 'cmp_manager', ref: sortPaneRef, tabIndex: -1, style: { outline: 'none' } },
        h('div', { className: 'cmp_sortHead' },
          h('div', { className: 'cmp_sortHeadTitle' }, sortPaneTitle),
          prefs.mode !== 'custom' ? h('button', {
            type: 'button',
            className: 'cmp_secondaryBtn',
            'data-danger': confirmResetSort ? 'true' : undefined,
            disabled: !hasCustomOrder,
            onClick: handleResetSortOrder,
          }, confirmResetSort ? translate('picker.sortConfirmReset') : translate('picker.sortReset')) : null,
        ),
        h('p', { className: 'cmp_sortHint' },
          prefs.mode === 'custom' ? translate('picker.sortCustomHint') : translate('picker.sortHint'),
        ),
        sortableSections.length === 0
          ? h('div', { className: 'cmp_strip' }, translate('picker.sortEmpty'))
          : h('div', { className: 'cmp_sortList', ref: sortListRef, role: 'list', 'aria-label': sortPaneTitle },
              sortableSections.map((sec, idx) => {
                const isDragging = sortDrag !== null && sortDrag.fromIndex === idx
                const dropPos = sortDrag !== null && sortDrag.fromIndex !== sortDrag.overIndex && sortDrag.overIndex === idx
                  ? (sortDrag.overIndex < sortDrag.fromIndex ? 'before' : 'after')
                  : undefined
                return h('div', {
                  key: sec.id,
                  className: 'cmp_sortItem',
                  role: 'listitem',
                  'data-sort-idx': idx,
                  'data-dragging': isDragging ? 'true' : undefined,
                  'data-drop': dropPos,
                },
                  h('button', {
                    type: 'button',
                    className: 'cmp_dragHandle',
                    title: translate('picker.sortDrag'),
                    'aria-label': translate('picker.sortDrag'),
                    onPointerDown: (e) => handleSortPointerDown(e, idx),
                    onLostPointerCapture: cancelSortDrag,
                  }, '⋮⋮'),
                  h('span', { className: 'cmp_groupDot', style: { background: sec.color } }),
                  h('span', { className: 'cmp_sortTitle', title: sec.title }, sec.title),
                  h('span', { className: 'cmp_groupCount' }, String(sec.count)),
                  h('div', { className: 'cmp_sortBtns' },
                    h('button', {
                      type: 'button',
                      className: 'cmp_sortBtn',
                      title: translate('picker.sortTop'),
                      'aria-label': `${translate('picker.sortTop')} ${sec.title}`,
                      disabled: idx === 0,
                      onClick: () => moveSortGroup(idx, 0),
                    }, '⤒'),
                    h('button', {
                      type: 'button',
                      className: 'cmp_sortBtn',
                      title: translate('picker.sortUp'),
                      'aria-label': `${translate('picker.sortUp')} ${sec.title}`,
                      disabled: idx === 0,
                      onClick: () => moveSortGroup(idx, idx - 1),
                    }, '↑'),
                    h('button', {
                      type: 'button',
                      className: 'cmp_sortBtn',
                      title: translate('picker.sortDown'),
                      'aria-label': `${translate('picker.sortDown')} ${sec.title}`,
                      disabled: idx === sortableSections.length - 1,
                      onClick: () => moveSortGroup(idx, idx + 1),
                    }, '↓'),
                  ),
                )
              }),
            ),
      )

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
                { id: 'source', label: translate('picker.modeSource') },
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
            h('div', { className: 'cmp_modeActions' },
              h('button', {
                type: 'button',
                className: 'cmp_sortToggle',
                title: translate('picker.sortGroupsTip'),
                disabled: sortableSections.length < 2,
                onClick: () => {
                  setSorting(true)
                  setConfirmResetSort(false)
                  setManaging(false)
                  setTeamView(false)
                },
              }, '↕ ', translate('picker.sortGroups')),
              h('button', {
                type: 'button',
                className: 'cmp_favToggle',
                'data-active': favOnly ? 'true' : undefined,
                onClick: () => setFavOnly((v) => !v),
              }, favOnly ? '★' : '☆', ' ', translate('picker.favoriteOnly')),
            ),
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
          : sorting
            ? sortPane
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
                          h('span', { className: 'cmp_groupTitle', title: sec.title }, sec.title),
                          h('span', { className: 'cmp_groupCount' }, String(sec.items.length)),
                        ),
                        !isCollapsed ? sec.items.map((item) => {
                          const rowKey = `${sec.id}::${item.key}`
                          const flatIdx = visibleIndexByRowKey.get(rowKey)
                          const isHighlighted = flatIdx !== undefined && flatIdx === activeIndex
                          const isCurrent = currentItem !== undefined && currentItem.key === item.key
                          const pendingHere = busy && state.pending?.provider === item.group.id && state.pending?.model === item.model.id
                          const isFav = favSet.has(item.key)
                          const source = item.nameSource?.source
                          const inSourceGroup = source && sec.id === `source:${source.id}`
                          const rowParts = inSourceGroup ? splitDecoration(item.nameSource.name) : null
                          const rowName = rowParts ? rowParts.name || item.nameSource.name : item.cleanName
                          const rowDecoration = rowParts ? rowParts.decoration : item.decoration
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
                              item.brand ? h(ModelBrandIcon, { brand: item.brand }) : null,
                              h('span', { className: 'cmp_itemName' }, rowName),
                              prefs.mode !== 'provider' ? h('span', { className: 'cmp_providerTag' }, item.group.provider.name) : null,
                              rowDecoration ? h('span', { className: 'cmp_decTag' }, rowDecoration) : null,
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

        teamEligible && !managing && !sorting && !teamView ? h('button', {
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
              if (sorting) {
                setSorting(false)
                setConfirmResetSort(false)
                sortDragRef.current = null
                setSortDrag(null)
                return
              }
              setManaging((v) => !v)
              setEditingGroupId(null)
              setConfirmReset(false)
            },
          },
            sorting
              ? h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.7', strokeLinecap: 'round', strokeLinejoin: 'round' },
                  h('path', { d: 'M3.2 8.4L6.5 11.7L12.8 4.6' }),
                )
              : h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: '1.4', strokeLinecap: 'round' },
                  h('path', { d: 'M2.5 4.5h11M2.5 11.5h11' }),
                  h('circle', { cx: '5.5', cy: '4.5', r: '1.5', fill: 'var(--dsw-alias-bg-base)' }),
                  h('circle', { cx: '10.5', cy: '11.5', r: '1.5', fill: 'var(--dsw-alias-bg-base)' }),
                ),
            h('span', null, sorting ? translate('picker.sortDone') : (managing ? translate('picker.backToList') : translate('picker.manageGroups'))),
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
            className: 'cmp_modelBtn',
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
              setSorting(false)
              setConfirmResetSort(false)
              sortDragRef.current = null
              setSortDrag(null)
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
