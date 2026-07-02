import './style.css'

type Lang = 'zh' | 'en'
type MemoryKind = 'decision' | 'failure' | 'preference' | 'handoff'
type ReviewState = 'candidate' | 'saved' | 'ignored'

interface MemoryItem {
  id: string
  title: string
  body: string
  source: string
  kind: MemoryKind
  score: number
  tags: string[]
  state: ReviewState
  createdAt: string
}

interface AppState {
  lang: Lang
  transcript: string
  candidates: MemoryItem[]
  vault: MemoryItem[]
  selectedId: string | null
  query: string
  kindFilter: 'all' | MemoryKind
  minScore: number
  exportText: string
}

const storageKey = 'agent-memory-arena-day26'

const sampleTranscript = `User: The page keeps breaking after long repository paths.
Codex: I will add overflow handling and ignore node_modules by default.
Decision: Keep the workflow local-first. Do not require API keys for the core job.
Failure: Last time, a pretty dashboard shipped without the real export action working.
Preference: The user prefers dense workbench UI, bilingual docs, and frontend-design before UI implementation.
Handoff: Next agent should verify Vite Pages base path, run a browser smoke test, and update the daily ledger.`

const copy = {
  zh: {
    appName: 'Agent Memory Arena',
    subtitle: '把多轮 AI 编程会话压缩成可复用的决策、失败教训、偏好和交接记忆。',
    input: '会话输入',
    analyze: '抽取候选记忆',
    loadSample: '载入示例',
    importJson: '导入 JSON',
    exportJson: '导出 JSON',
    exportMd: '导出 Markdown',
    clear: '清空',
    candidates: '候选记忆审阅',
    vault: '记忆库',
    pack: '交接包',
    search: '搜索记忆',
    minScore: '最低分',
    all: '全部',
    save: '保存',
    ignore: '忽略',
    promote: '加入交接包',
    remove: '删除',
    emptyCandidates: '粘贴一段会话后点击抽取，候选会出现在这里。',
    emptyVault: '还没有保存的记忆。',
    workflow: '真实工作流',
    stats: '记忆信号',
    source: '来源',
    score: '分数',
    tags: '标签',
    copied: '已生成导出内容，可直接复制。',
  },
  en: {
    appName: 'Agent Memory Arena',
    subtitle: 'Compress multi-turn AI coding sessions into reusable decisions, lessons, preferences, and handoff memory.',
    input: 'Session Input',
    analyze: 'Extract Memory',
    loadSample: 'Load Sample',
    importJson: 'Import JSON',
    exportJson: 'Export JSON',
    exportMd: 'Export Markdown',
    clear: 'Clear',
    candidates: 'Candidate Review',
    vault: 'Memory Vault',
    pack: 'Handoff Pack',
    search: 'Search memory',
    minScore: 'Min score',
    all: 'All',
    save: 'Save',
    ignore: 'Ignore',
    promote: 'Add to pack',
    remove: 'Delete',
    emptyCandidates: 'Paste a session and extract memory to review candidates here.',
    emptyVault: 'No saved memories yet.',
    workflow: 'Real Workflow',
    stats: 'Memory Signals',
    source: 'Source',
    score: 'Score',
    tags: 'Tags',
    copied: 'Export text generated and ready to copy.',
  },
} satisfies Record<Lang, Record<string, string>>

const kindLabel: Record<Lang, Record<MemoryKind, string>> = {
  zh: {
    decision: '决策',
    failure: '失败教训',
    preference: '用户偏好',
    handoff: '交接',
  },
  en: {
    decision: 'Decision',
    failure: 'Lesson',
    preference: 'Preference',
    handoff: 'Handoff',
  },
}

const state: AppState = loadState()

function loadState(): AppState {
  const fallback: AppState = {
    lang: 'zh',
    transcript: sampleTranscript,
    candidates: [],
    vault: [],
    selectedId: null,
    query: '',
    kindFilter: 'all',
    minScore: 45,
    exportText: '',
  }

  try {
    const saved = localStorage.getItem(storageKey)
    if (!saved) return fallback
    return { ...fallback, ...JSON.parse(saved) }
  } catch {
    return fallback
  }
}

function persist() {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

function uid() {
  return `mem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function classify(line: string): MemoryKind {
  const lower = line.toLowerCase()
  if (/failure|lesson|bug|regression|mistake|失败|教训|错误|回归/.test(lower)) return 'failure'
  if (/preference|prefer|style|用户偏好|偏好|喜欢|要求/.test(lower)) return 'preference'
  if (/handoff|next agent|continue|交接|下一步|继续/.test(lower)) return 'handoff'
  return 'decision'
}

function scoreLine(line: string, kind: MemoryKind) {
  let score = 38
  if (line.length > 80) score += 12
  if (/must|should|never|avoid|required|verify|run|export|必须|不要|需要|验证|导出/.test(line.toLowerCase())) score += 18
  if (/decision|failure|preference|handoff|决策|失败|偏好|交接/.test(line.toLowerCase())) score += 16
  if (kind === 'failure' || kind === 'handoff') score += 8
  return Math.min(100, score)
}

function makeTags(line: string, kind: MemoryKind) {
  const tags = new Set<string>([kind])
  const patterns: Array<[RegExp, string]> = [
    [/vite|pages|github/i, 'deploy'],
    [/ui|frontend|design|layout|页面|前端/i, 'frontend'],
    [/export|json|markdown|zip|导出/i, 'export'],
    [/local|storage|本地/i, 'local-first'],
    [/test|smoke|verify|验证|测试/i, 'qa'],
    [/agent|codex|claude|ai/i, 'agent'],
  ]
  patterns.forEach(([pattern, tag]) => {
    if (pattern.test(line)) tags.add(tag)
  })
  return [...tags].slice(0, 5)
}

function extractMemories() {
  const lines = state.transcript
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[-*]\s*/, ''))
    .filter((line) => line.length > 18)

  const candidates = lines
    .filter((line) => /(decision|failure|preference|handoff|must|should|never|avoid|required|next|决策|失败|教训|偏好|必须|不要|下一步|交接)/i.test(line))
    .map((line) => {
      const kind = classify(line)
      const cleaned = line.replace(/^(User|Codex|Decision|Failure|Preference|Handoff)\s*:\s*/i, '')
      return {
        id: uid(),
        title: cleaned.slice(0, 72),
        body: cleaned,
        source: line.slice(0, 120),
        kind,
        score: scoreLine(line, kind),
        tags: makeTags(line, kind),
        state: 'candidate' as const,
        createdAt: new Date().toISOString(),
      }
    })
    .sort((a, b) => b.score - a.score)

  state.candidates = candidates
  state.selectedId = candidates[0]?.id ?? null
  state.exportText = ''
  persist()
  render()
}

function saveCandidate(id: string) {
  const item = state.candidates.find((candidate) => candidate.id === id)
  if (!item) return
  item.state = 'saved'
  if (!state.vault.some((saved) => saved.body === item.body)) {
    state.vault.unshift({ ...item, id: uid(), state: 'saved' })
  }
  persist()
  render()
}

function ignoreCandidate(id: string) {
  state.candidates = state.candidates.filter((candidate) => candidate.id !== id)
  if (state.selectedId === id) state.selectedId = state.candidates[0]?.id ?? null
  persist()
  render()
}

function removeVault(id: string) {
  state.vault = state.vault.filter((item) => item.id !== id)
  persist()
  render()
}

function promote(id: string) {
  const item = state.vault.find((memory) => memory.id === id)
  if (!item) return
  item.score = Math.min(100, item.score + 8)
  if (!item.tags.includes('handoff-pack')) item.tags.push('handoff-pack')
  persist()
  render()
}

function filteredVault() {
  const q = normalize(state.query)
  return state.vault.filter((item) => {
    const haystack = normalize(`${item.title} ${item.body} ${item.tags.join(' ')}`)
    return (
      item.score >= state.minScore &&
      (state.kindFilter === 'all' || item.kind === state.kindFilter) &&
      (!q || haystack.includes(q))
    )
  })
}

function normalize(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
}

function exportMarkdown() {
  const t = copy[state.lang]
  const items = filteredVault()
  state.exportText = [
    `# ${t.pack}`,
    '',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    ...items.map((item) => [
      `## ${kindLabel[state.lang][item.kind]} · ${item.title}`,
      '',
      `- ${t.score}: ${item.score}`,
      `- ${t.tags}: ${item.tags.join(', ')}`,
      `- ${t.source}: ${item.source}`,
      '',
      item.body,
      '',
    ].join('\n')),
  ].join('\n')
  persist()
  render()
}

function exportJson() {
  state.exportText = JSON.stringify({ exportedAt: new Date().toISOString(), memories: filteredVault() }, null, 2)
  persist()
  render()
}

function importJson(file: File) {
  file.text().then((text) => {
    try {
      const parsed = JSON.parse(text)
      const memories = Array.isArray(parsed) ? parsed : parsed.memories
      if (Array.isArray(memories)) {
        state.vault = memories.filter(isMemoryItem)
        persist()
        render()
      }
    } catch {
      state.exportText = 'Import failed: invalid JSON'
      render()
    }
  })
}

function isMemoryItem(value: unknown): value is MemoryItem {
  const item = value as Partial<MemoryItem>
  return Boolean(item?.id && item?.body && item?.kind && typeof item.score === 'number')
}

function kindOptions() {
  const t = copy[state.lang]
  return ['all', 'decision', 'failure', 'preference', 'handoff'].map((kind) => {
    const label = kind === 'all' ? t.all : kindLabel[state.lang][kind as MemoryKind]
    return `<button class="seg ${state.kindFilter === kind ? 'active' : ''}" data-filter="${kind}">${label}</button>`
  }).join('')
}

function renderMemoryRow(item: MemoryItem, mode: 'candidate' | 'vault') {
  const t = copy[state.lang]
  const actions = mode === 'candidate'
    ? `<button data-save="${item.id}">${t.save}</button><button class="ghost" data-ignore="${item.id}">${t.ignore}</button>`
    : `<button data-promote="${item.id}">${t.promote}</button><button class="ghost" data-remove="${item.id}">${t.remove}</button>`

  return `
    <article class="memory-row ${state.selectedId === item.id ? 'selected' : ''}" data-select="${item.id}">
      <div class="score-ring" style="--score:${item.score}">${item.score}</div>
      <div class="memory-main">
        <div class="row-top">
          <span class="kind ${item.kind}">${kindLabel[state.lang][item.kind]}</span>
          <strong>${escapeHtml(item.title)}</strong>
        </div>
        <p>${escapeHtml(item.body)}</p>
        <div class="tag-line">${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>
      </div>
      <div class="row-actions">${actions}</div>
    </article>
  `
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function render() {
  const t = copy[state.lang]
  const vault = filteredVault()
  const handoffCount = state.vault.filter((item) => item.tags.includes('handoff-pack')).length
  const averageScore = state.vault.length
    ? Math.round(state.vault.reduce((sum, item) => sum + item.score, 0) / state.vault.length)
    : 0

  document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
    <main class="shell">
      <header class="masthead">
        <div>
          <p class="eyebrow">DAY 26 · LOCAL-FIRST AI CODING MEMORY</p>
          <h1>${t.appName}</h1>
          <p class="subtitle">${t.subtitle}</p>
        </div>
        <div class="header-actions">
          <button class="lang" data-lang="${state.lang === 'zh' ? 'en' : 'zh'}">${state.lang === 'zh' ? 'EN' : '中文'}</button>
          <button data-load-sample>${t.loadSample}</button>
        </div>
      </header>

      <section class="signal-strip" aria-label="${t.stats}">
        <div><span>${state.candidates.length}</span><small>${t.candidates}</small></div>
        <div><span>${state.vault.length}</span><small>${t.vault}</small></div>
        <div><span>${averageScore}</span><small>${t.score}</small></div>
        <div><span>${handoffCount}</span><small>${t.pack}</small></div>
      </section>

      <section class="workbench">
        <aside class="input-pane">
          <div class="pane-title">
            <h2>${t.input}</h2>
            <button class="ghost" data-clear>${t.clear}</button>
          </div>
          <textarea id="transcript" spellcheck="false">${escapeHtml(state.transcript)}</textarea>
          <button class="primary" data-analyze>${t.analyze}</button>
          <div class="workflow-note">
            <strong>${t.workflow}</strong>
            <ol>
              <li>Paste AI coding session text.</li>
              <li>Review extracted memory candidates.</li>
              <li>Save durable items, filter the vault, export a handoff pack.</li>
            </ol>
          </div>
        </aside>

        <section class="review-pane">
          <div class="pane-title"><h2>${t.candidates}</h2></div>
          <div class="memory-list">
            ${state.candidates.length ? state.candidates.map((item) => renderMemoryRow(item, 'candidate')).join('') : `<p class="empty">${t.emptyCandidates}</p>`}
          </div>
        </section>

        <aside class="vault-pane">
          <div class="pane-title"><h2>${t.vault}</h2></div>
          <input id="search" class="search" placeholder="${t.search}" value="${escapeHtml(state.query)}" />
          <div class="segments">${kindOptions()}</div>
          <label class="range-label">${t.minScore}: <output>${state.minScore}</output></label>
          <input id="minScore" type="range" min="0" max="100" value="${state.minScore}" />
          <div class="memory-list vault-list">
            ${vault.length ? vault.map((item) => renderMemoryRow(item, 'vault')).join('') : `<p class="empty">${t.emptyVault}</p>`}
          </div>
          <div class="export-bar">
            <button data-export-md>${t.exportMd}</button>
            <button data-export-json>${t.exportJson}</button>
            <label class="file-button">${t.importJson}<input id="importJson" type="file" accept="application/json" /></label>
          </div>
          <textarea class="export-output" readonly placeholder="${t.pack}">${escapeHtml(state.exportText)}</textarea>
        </aside>
      </section>
    </main>
  `

  bindEvents()
}

function bindEvents() {
  document.querySelector<HTMLTextAreaElement>('#transcript')?.addEventListener('input', (event) => {
    state.transcript = (event.target as HTMLTextAreaElement).value
    persist()
  })
  document.querySelector('[data-analyze]')?.addEventListener('click', extractMemories)
  document.querySelector('[data-load-sample]')?.addEventListener('click', () => {
    state.transcript = sampleTranscript
    render()
  })
  document.querySelector('[data-clear]')?.addEventListener('click', () => {
    state.transcript = ''
    state.candidates = []
    state.exportText = ''
    persist()
    render()
  })
  document.querySelector('[data-lang]')?.addEventListener('click', (event) => {
    state.lang = (event.currentTarget as HTMLElement).dataset.lang as Lang
    persist()
    render()
  })
  document.querySelector<HTMLInputElement>('#search')?.addEventListener('input', (event) => {
    state.query = (event.target as HTMLInputElement).value
    persist()
    render()
  })
  document.querySelector<HTMLInputElement>('#minScore')?.addEventListener('input', (event) => {
    state.minScore = Number((event.target as HTMLInputElement).value)
    persist()
    render()
  })
  document.querySelectorAll<HTMLElement>('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      state.kindFilter = button.dataset.filter as AppState['kindFilter']
      persist()
      render()
    })
  })
  document.querySelectorAll<HTMLElement>('[data-save]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      saveCandidate(button.dataset.save!)
    })
  })
  document.querySelectorAll<HTMLElement>('[data-ignore]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      ignoreCandidate(button.dataset.ignore!)
    })
  })
  document.querySelectorAll<HTMLElement>('[data-remove]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      removeVault(button.dataset.remove!)
    })
  })
  document.querySelectorAll<HTMLElement>('[data-promote]').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation()
      promote(button.dataset.promote!)
    })
  })
  document.querySelector('[data-export-md]')?.addEventListener('click', exportMarkdown)
  document.querySelector('[data-export-json]')?.addEventListener('click', exportJson)
  document.querySelector<HTMLInputElement>('#importJson')?.addEventListener('change', (event) => {
    const file = (event.target as HTMLInputElement).files?.[0]
    if (file) importJson(file)
  })
}

render()
