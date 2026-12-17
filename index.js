import { getContext, extension_settings } from '../../../extensions.js';
import { saveSettingsDebounced, getRequestHeaders } from '../../../../script.js';

const CFG_KEY = 'qrpick_custom_api';
const LANG_KEY = 'qrpick_lang';
const SKIN_KEY = 'qrpick_skin';

const SKINS = [
    { id: 'violet', swatch: 'linear-gradient(135deg,#9d7bff,#7fd6ff)' },
    { id: 'nightcat', swatch: 'linear-gradient(135deg,#2B5B84,#FFE4B5)' },
    { id: 'sakura', swatch: 'linear-gradient(135deg,#f7dce4,#d16388)' },
    { id: 'claude', swatch: 'linear-gradient(135deg,#35332e,#d97757)' },
    { id: 'jade', swatch: 'linear-gradient(135deg,#18332e,#45b097)' },
    { id: 'frost', swatch: 'linear-gradient(135deg,#38bdf8,#a5f3fc)' },
];

/* ── i18n ─────────────────────────────────────── */
const I18N = {
    zh: {
        title: '重生狀態欄',
        subtitle: '正則 · 世界書',
        cardRegex: '這張卡的正則',
        worldbook: '世界書',
        notFound: '未找到',
        empty: '沒有項目',
        previewHint: '點左邊項目預覽原文',
        settings: '設定',
        apiSection: '自訂 API（修復用）',
        baseUrl: 'Base URL 例: https://api.example.com/v1',
        model: 'Model',
        apiKey: 'API Key',
        test: '測試連線',
        fetchModels: '抓取模型',
        fetching: '抓取中…',
        modelsOk: n => `取得 ${n} 個模型`,
        modelsFail: '模型列表抓取失敗：',
        regen: '重生',
        language: '語言',
        skinLabel: '外觀主題',
        skin_violet: '星夜紫',
        skin_nightcat: '夜貓星海',
        skin_sakura: '櫻霧奶霜',
        skin_claude: '暖墨琥珀',
        skin_jade: '青玉竹影',
        skin_frost: '極光玻璃',
        apply: '套用',
        close: '關閉',
        testing: '測試中…',
        generating: '生成中…',
        ok: 'OK: ',
        fail: '失敗: ',
        connOk: '連線成功',
        connFail: '連線失敗：',
        regenOk: '重生完成（自訂 API）',
        regenFail: '重生失敗：',
        wroteBack: '已寫回樓層',
        applied: (r, w) => `已套用：正則 ${r}、世界書 ${w}`,
        noContent: '沒有可用的對話內容',
        needCfg: '請填 Base URL 和 Model',
        noResp: '回應沒有內容',
        regex: '正則',
        wb: '世界書',
        openFail: '重生狀態欄錯誤：',
        search: '搜尋世界書…',
        memLabel: '記憶條目名稱',
        memPh: '輸入條目名稱或前綴',
        memPick: '記憶',
        memDbBtn: '數據庫',
        memHide: '遮蔽記憶條目',
        capTitle: 'Capture 測試',
        capRun: '測試正則',
        capNoMatch: '沒有匹配',
        capEmpty: '先選一條正則',
        capBadRef: 'replace 引用了不存在的群組',
        capSrcLast: '最後一條',
        capSrcAll: '全部訊息',
        capScanned: '條掃描',
        capMissed: '條漏掉',
        capSample: '命中樣本',
        regenSb: '重繪',
        regenSbOk: n => `已重繪 ${n} 條訊息`,
        capRegenHint: '漏掉的條目按「重生狀態欄」重繪',
        scopeLabel: '樓層範圍（預設只看當前層）',
        scopePh: '留空 = 當前層；例 3 或 0-10 或 all',
        deformStat: (n, bad, ok) => `候選 ${n} 段，變形 ${bad} 段，正常 ${ok} 段`,
        deformNone: '這個範圍內沒有變形',
        capDeform: '變形偵測',
        noAnchor: '找不到錨點也無法定位',
        mark: '標記',
        marked: n => `已框起 ${n} 處`,
        markNone: '沒有可標記的變形段落',
        lock: '鎖定',
        unlock: '解除鎖定',
        lockedOn: '已鎖定',
        lockNone: '先選一條正則',
        lockBlocked: '正則已鎖定，請先解除鎖定',
        hintCorr: '掃不到變形。若確定有壞掉的段落，請在訊息裡用 [correction] … [/correction] 包起來，再按「修復變形」。',
        scanNone: '沒有候選段落',
        foundCorr: n => `找到 ${n} 段 [correction]`, 
        wrap: '包 correction',
        fix: '修復變形',
        wrapDone: n => `已包起 ${n} 段`,
        fixDone: n => `已修復 ${n} 段`,
        corrNone: '沒有 [correction] 段落',
        fixing: '修復中…',
        fixProg: (cur, all, floor, chars, think) => `修復中 ${cur}/${all} (#${floor}${chars ? ` · ${chars}字` : think ? ` · 思考中 ${think}字` : ''})`,
        retrying: (n, max) => `網路波動，重試中 (${n}/${max})…`,
        stopFix: '停止修復',
        stoppedFix: '已停止修復',
        floatRunning: (cur, all, floor, chars, think) => `修復中 ${cur}/${all} · #${floor}${chars ? ` (${chars}字)` : think ? ' (思考中…)' : ''}`,
        floatDone: (ok, all) => `修復完成 (${ok}/${all} 段可套用) · 點此查看`,
        floatFail: '修復失敗 · 點此查看',
        fixFailed: n => `${n} 段修復失敗`,
        pendingStat: (ok, all) => `預覽：${ok}/${all} 段可修復（確認後才寫入）`,
        useThis: '採用',
        applyFix: '確認套用',
        ctxOrig: '帶上這層完整原文作參考',
        ctxWbNone: '不帶世界書',
        ctxWb: '帶上世界書作參考',
        ctxWbSome: '帶上選取的世界書條目',
        ctxWbAll: '改為帶上當前卡全部世界書（僅啟用條目）',
        ctxRefTitle: '參考資料',
        refOrig: '【這一層的完整原文（參考）】',
        refWb: '【世界書設定（參考）】',
        dropFix: '取消',
        fixPrompt: (find, repl, bad, extra) => [
            '你是格式修復器。下面是一段從角色扮演輸出中截取出來、結構損壞的狀態欄。',
            '',
            '【正確格式必須符合這個正則】',
            find,
            '',
            '【修復後會套用的替換模板（$1 $2 … 是捕獲組）】',
            repl || '(無)',
            '',
            '【損壞的原文】',
            bad,
            '',
            '要求：',
            '1. 只輸出修復後的完整狀態欄本體，不要包含任何說明文字',
            '2. 保留原文已有的資料，缺少的欄位依上下文合理補齊；無法判斷就留空位',
            '3. 不要加 markdown 代碼塊、不要加 ``` 符號',
            '4. 若原文完全無法辨識，只輸出 EMPTY',
        ].join(String.fromCharCode(10)) + (extra || ''),
    },
    zhcn: {
        title: '重生状态栏',
        subtitle: '正则 · 世界书',
        cardRegex: '这张卡的正则',
        worldbook: '世界书',
        notFound: '未找到',
        empty: '没有项目',
        previewHint: '点左边项目预览原文',
        settings: '设置',
        apiSection: '自定义 API（修复用）',
        baseUrl: 'Base URL 例: https://api.example.com/v1',
        model: 'Model',
        apiKey: 'API Key',
        test: '测试连接',
        fetchModels: '抓取模型',
        fetching: '抓取中…',
        modelsOk: n => `取得 ${n} 个模型`,
        modelsFail: '模型列表抓取失败：',
        regen: '重生',
        language: '语言',
        skinLabel: '外观主题',
        skin_violet: '星夜紫',
        skin_nightcat: '夜猫星海',
        skin_sakura: '樱雾奶霜',
        skin_claude: '暖墨琥珀',
        skin_jade: '青玉竹影',
        skin_frost: '极光玻璃',
        apply: '应用',
        close: '关闭',
        testing: '测试中…',
        generating: '生成中…',
        ok: 'OK: ',
        fail: '失败: ',
        connOk: '连接成功',
        connFail: '连接失败：',
        regenOk: '重生完成（自定义 API）',
        regenFail: '重生失败：',
        wroteBack: '已写回楼层',
        applied: (r, w) => `已应用：正则 ${r}、世界书 ${w}`,
        noContent: '没有可用的对话内容',
        needCfg: '请填 Base URL 和 Model',
        noResp: '回应没有内容',
        regex: '正则',
        wb: '世界书',
        openFail: '重生状态栏错误：',
        search: '搜索世界书…',
        memLabel: '记忆条目名称',
        memPh: '输入条目名称或前缀',
        memPick: '记忆',
        memDbBtn: '数据库',
        memHide: '遮蔽记忆条目',
        capTitle: 'Capture 测试',
        capRun: '测试正则',
        capNoMatch: '没有匹配',
        capEmpty: '先选一条正则',
        capBadRef: 'replace 引用了不存在的群组',
        capSrcLast: '最后一条',
        capSrcAll: '全部消息',
        capScanned: '条扫描',
        capMissed: '条漏掉',
        capSample: '命中样本',
        regenSb: '重绘',
        regenSbOk: n => `已重绘 ${n} 条消息`,
        capRegenHint: '漏掉的条目按「重生状态栏」重绘',
        scopeLabel: '楼层范围（预设只看当前层）',
        scopePh: '留空 = 当前层；例 3 或 0-10 或 all',
        deformStat: (n, bad, ok) => `候选 ${n} 段，变形 ${bad} 段，正常 ${ok} 段`,
        deformNone: '这个范围内没有变形',
        capDeform: '变形检测',
        noAnchor: '找不到锚点也无法定位',
        mark: '标记',
        marked: n => `已框起 ${n} 处`,
        markNone: '没有可标记的变形段落',
        lock: '锁定',
        unlock: '解除锁定',
        lockedOn: '已锁定',
        lockNone: '先选一条正则',
        lockBlocked: '正则已锁定，请先解除锁定',
        hintCorr: '扫不到变形。若确定有坏掉的段落，请在消息里用 [correction] … [/correction] 包起来，再按“修复变形”。',
        scanNone: '没有候选段落',
        foundCorr: n => `找到 ${n} 段 [correction]`, 
        wrap: '包 correction',
        fix: '修复变形',
        wrapDone: n => `已包起 ${n} 段`,
        fixDone: n => `已修复 ${n} 段`,
        corrNone: '没有 [correction] 段落',
        fixing: '修复中…',
        fixProg: (cur, all, floor, chars, think) => `修复中 ${cur}/${all} (#${floor}${chars ? ` · ${chars}字` : think ? ` · 思考中 ${think}字` : ''})`,
        retrying: (n, max) => `网络波动，重试中 (${n}/${max})…`,
        stopFix: '停止修复',
        stoppedFix: '已停止修复',
        floatRunning: (cur, all, floor, chars, think) => `修复中 ${cur}/${all} · #${floor}${chars ? ` (${chars}字)` : think ? ' (思考中…)' : ''}`,
        floatDone: (ok, all) => `修复完成 (${ok}/${all} 段可套用) · 点此查看`,
        floatFail: '修复失败 · 点此查看',
        fixFailed: n => `${n} 段修复失败`,
        pendingStat: (ok, all) => `预览：${ok}/${all} 段可修复（确认后才写入）`,
        useThis: '采用',
        applyFix: '确认套用',
        ctxOrig: '带上这层完整原文作参考',
        ctxWbNone: '不带世界书',
        ctxWb: '带上世界书作参考',
        ctxWbSome: '带上选取的世界书条目',
        ctxWbAll: '改为带上当前卡全部世界书（仅启用条目）',
        ctxRefTitle: '参考资料',
        refOrig: '【这一层的完整原文（参考）】',
        refWb: '【世界书设定（参考）】',
        dropFix: '取消',
        fixPrompt: (find, repl, bad, extra) => [
            '你是格式修复器。下面是一段从角色扮演输出中截取出来、结构损坏的状态栏。',
            '',
            '【正确格式必须符合这个正则】',
            find,
            '',
            '【修复后会套用的替换模板（$1 $2 … 是捕获组）】',
            repl || '(無)',
            '',
            '【损坏的原文】',
            bad,
            '',
            '要求：',
            '1. 只输出修复后的完整状态栏本体，不要包含任何说明文字',
            '2. 保留原文已有的数据，缺少的字段依上下文合理补齐；无法判断就留空位',
            '3. 不要加 markdown 代码块、不要加 ``` 符号',
            '4. 若原文完全无法辨识，只输出 EMPTY',
        ].join(String.fromCharCode(10)) + (extra || ''),
    },
    en: {
        title: 'Regen Panel',
        subtitle: 'Regex · World Info',
        cardRegex: 'Card regex',
        worldbook: 'World Info',
        notFound: 'not found',
        empty: 'no entries',
        previewHint: 'Click an item to preview',
        settings: 'Settings',
        apiSection: 'Custom API (for repair)',
        baseUrl: 'Base URL e.g. https://api.example.com/v1',
        model: 'Model',
        apiKey: 'API Key',
        test: 'Test',
        fetchModels: 'Models',
        fetching: 'Fetching…',
        modelsOk: n => `${n} models`,
        modelsFail: 'Model list failed: ',
        regen: 'Regen',
        language: 'Language',
        skinLabel: 'Theme Skin',
        skin_violet: 'Starlight',
        skin_nightcat: 'Night Cat',
        skin_sakura: 'Sakura Milk',
        skin_claude: 'Terracotta',
        skin_jade: 'Celadon Jade',
        skin_frost: 'Aurora Frost',
        apply: 'Apply',
        close: 'Close',
        testing: 'Testing…',
        generating: 'Generating…',
        ok: 'OK: ',
        fail: 'Failed: ',
        connOk: 'Connection OK',
        connFail: 'Connection failed: ',
        regenOk: 'Regenerated (custom API)',
        regenFail: 'Regen failed: ',
        wroteBack: 'Written back',
        applied: (r, w) => `Applied: ${r} regex, ${w} world info`,
        noContent: 'No conversation content',
        needCfg: 'Base URL and Model required',
        noResp: 'Empty response',
        regex: 'Regex',
        wb: 'World Info',
        openFail: 'Regen panel error: ',
        search: 'Search world info…',
        memLabel: 'Memory entry',
        memPh: 'Entry name or prefix',
        memPick: 'Memory',
        memDbBtn: 'Database',
        memHide: 'Mask memory entries',
        capTitle: 'Check',
        capRun: 'Test',
        capNoMatch: 'No match',
        capEmpty: 'Pick a regex first',
        capBadRef: 'replace references a missing group',
        capSrcLast: 'Last message',
        capSrcAll: 'All messages',
        capScanned: 'scanned',
        capMissed: 'missed',
        capSample: 'Sample hit',
        regenSb: 'Redraw',
        regenSbOk: n => `Redrawn ${n} messages`,
        capRegenHint: 'Press Rebuild status to redraw missed ones',
        scopeLabel: 'Floor range',
        scopePh: 'empty = current; e.g. 3 or 0-10 or all',
        deformStat: (n, bad, ok) => `${n} candidates, ${bad} deformed, ${ok} ok`,
        deformNone: 'No deformation in this range',
        capDeform: 'Deform check',
        noAnchor: 'No anchor found',
        mark: 'Mark',
        marked: n => `Marked ${n}`,
        markNone: 'Nothing to mark',
        lock: 'Lock',
        unlock: 'Unlock',
        lockedOn: 'Locked',
        lockNone: 'Pick a regex first',
        lockBlocked: 'Regex is locked, unlock first',
        hintCorr: 'No deformation detected. If you know a block is broken, wrap it in [correction] … [/correction] then press Fix.',
        scanNone: 'No candidates',
        foundCorr: n => `${n} [correction] block(s)`, 
        wrap: 'Wrap correction',
        fix: 'Fix',
        wrapDone: n => `Wrapped ${n}`,
        fixDone: n => `Fixed ${n}`,
        corrNone: 'No [correction] blocks',
        fixing: 'Fixing…',
        fixProg: (cur, all, floor, chars, think) => `Fixing ${cur}/${all} (#${floor}${chars ? ` · ${chars}c` : think ? ` · thinking` : ''})`,
        retrying: (n, max) => `Retrying (${n}/${max})…`,
        stopFix: 'Stop',
        stoppedFix: 'Stopped',
        floatRunning: (cur, all, floor, chars, think) => `Fixing ${cur}/${all} · #${floor}${chars ? ` (${chars}c)` : think ? ' (thinking…)' : ''}`,
        floatDone: (ok, all) => `Repair done (${ok}/${all} ready) · View`,
        floatFail: 'Repair failed · View',
        fixFailed: n => `${n} failed`,
        pendingStat: (ok, all) => `Preview: ${ok}/${all} fixable (nothing written yet)`,
        useThis: 'Use',
        applyFix: 'Apply',
        ctxOrig: 'Full message',
        ctxWbNone: 'No world info',
        ctxWb: 'Include world info as reference',
        ctxWbSome: 'Selected entries',
        ctxWbAll: 'All active entries in current card World Info',
        ctxRefTitle: 'Reference',
        refOrig: '[Full message for reference]',
        refWb: '[World info for reference]',
        dropFix: 'Cancel',
        fixPrompt: (find, repl, bad, extra) => [
            'You are a format repairer. Below is a structurally broken status block extracted from a roleplay output.',
            '',
            '[The correct format must match this regex]',
            find,
            '',
            '[Replacement template used after repair ($1 $2 ... are capture groups)]',
            repl || '(none)',
            '',
            '[Broken original]',
            bad,
            '',
            'Requirements:',
            '1. Output only the repaired status block itself, no commentary',
            '2. Keep existing data; fill missing fields plausibly, leave blank if unsure',
            '3. No markdown code fences, no ```',
            '4. If unreadable, output only EMPTY',
        ].join(String.fromCharCode(10)) + (extra || ''),
    },
};

function ensureExtStore() {
    if (!extension_settings) return null;
    if (!extension_settings.qrpick || typeof extension_settings.qrpick !== 'object') {
        extension_settings.qrpick = {};
    }
    if (!extension_settings.qrpick.kv || typeof extension_settings.qrpick.kv !== 'object') {
        extension_settings.qrpick.kv = {};
    }
    return extension_settings.qrpick.kv;
}

function storeGet(key) {
    const kv = ensureExtStore();
    if (kv && Object.prototype.hasOwnProperty.call(kv, key) && kv[key] !== undefined && kv[key] !== null) {
        return String(kv[key]);
    }
    let localVal = null;
    try {
        localVal = localStorage.getItem(key);
    } catch { /* ignore */ }
    if (localVal !== null && localVal !== undefined && kv) {
        kv[key] = String(localVal);
        try { saveSettingsDebounced?.(); } catch { /* ignore */ }
    }
    return localVal;
}

function storeSet(key, val) {
    const str = String(val ?? '');
    try {
        localStorage.setItem(key, str);
    } catch { /* ignore */ }
    const kv = ensureExtStore();
    if (kv && kv[key] !== str) {
        kv[key] = str;
        try { saveSettingsDebounced?.(); } catch { /* ignore */ }
    }
}

function storeDel(key) {
    try {
        localStorage.removeItem(key);
    } catch { /* ignore */ }
    const kv = ensureExtStore();
    if (kv && Object.prototype.hasOwnProperty.call(kv, key)) {
        delete kv[key];
        try { saveSettingsDebounced?.(); } catch { /* ignore */ }
    }
}

let lang = storeGet(LANG_KEY) || 'zh';
const t = key => I18N[lang]?.[key] ?? I18N.zh[key] ?? key;

/* ── config ───────────────────────────────────── */
function cfgLoad() {
    let local = {};
    try {
        local = JSON.parse(localStorage.getItem(CFG_KEY) || '{}') || {};
    } catch {
        local = {};
    }
    const remote = extension_settings?.qrpick?.api || {};
    const merged = {
        base: remote.base || local.base || '',
        key: remote.key || local.key || '',
        model: remote.model || local.model || '',
    };
    if ((merged.base || merged.key || merged.model) && (!remote.base && !remote.key && !remote.model)) {
        cfgSave(merged);
    }
    return merged;
}

function cfgSave(cfg) {
    const clean = {
        base: normalizeBaseUrl(cfg?.base ?? ''),
        model: String(cfg?.model ?? '').trim(),
        key: String(cfg?.key ?? '').trim(),
    };
    try {
        localStorage.setItem(CFG_KEY, JSON.stringify(clean));
    } catch { /* ignore */ }
    try {
        if (extension_settings) {
            if (!extension_settings.qrpick || typeof extension_settings.qrpick !== 'object') {
                extension_settings.qrpick = {};
            }
            extension_settings.qrpick.api = clean;
            saveSettingsDebounced?.();
        }
    } catch { /* ignore */ }
}

function normalizeBaseUrl(raw) {
    return String(raw ?? '')
        .trim()
        .replace(/\/+$/, '')
        .replace(/\/chat\/completions$/i, '')
        .replace(/\/models$/i, '')
        .replace(/\/+$/, '');
}

function stHeaders() {
    try {
        const h = getRequestHeaders?.() || getContext()?.getRequestHeaders?.();
        if (h && typeof h === 'object') return { ...h, 'Content-Type': 'application/json' };
    } catch { /* ignore */ }
    return { 'Content-Type': 'application/json' };
}

function isRetryableError(err) {
    if (!err) return false;
    if (err.name === 'AbortError') return false;
    const msg = String(err.message || err);
    return /failed to fetch|networkerror|load failed|network request failed|fetch failed|econnreset|etimedout|socket hang up|HTTP (429|502|503|504)\b/i.test(msg);
}

const sleepMs = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
});

function cleanModelOutput(raw) {
    let txt = String(raw || '').trim();
    const fence = txt.match(/^```[\w-]*\r?\n([\s\S]*?)\r?\n```$/);
    if (fence) txt = fence[1].trim();
    return txt;
}

async function readSseOrJson(res, onChunk) {
    const ctype = (res.headers.get('content-type') || '').toLowerCase();
    if (!ctype.includes('text/event-stream') && !res.body) {
        const j = await res.json();
        if (j?.error) throw new Error(j.error?.message || JSON.stringify(j.error));
        return j?.choices?.[0]?.message?.content ?? '';
    }

    const reader = res.body?.getReader?.();
    if (!reader) {
        const raw = await res.text();
        const j = JSON.parse(raw);
        if (j?.error) throw new Error(j.error?.message || JSON.stringify(j.error));
        return j?.choices?.[0]?.message?.content ?? '';
    }

    const decoder = new TextDecoder('utf-8');
    let rawAll = '';
    let buffer = '';
    let accContent = '';
    let accThinking = 0;
    let sawSseData = false;

    while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        rawAll += chunk;
        buffer += chunk;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith(':')) continue;
            if (!trimmed.startsWith('data:')) continue;
            sawSseData = true;
            const payload = trimmed.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            try {
                const parsed = JSON.parse(payload);
                if (parsed?.error) {
                    throw new Error(parsed.error?.message || JSON.stringify(parsed.error));
                }
                const choice = parsed?.choices?.[0];
                const delta = choice?.delta || choice?.message || {};
                const piece = delta?.content ?? '';
                const reasonPiece = delta?.reasoning_content ?? delta?.reasoning ?? '';
                if (piece) accContent += piece;
                if (reasonPiece) accThinking += String(reasonPiece).length;
                if (onChunk && (piece || reasonPiece)) {
                    onChunk(accContent, accThinking);
                }
            } catch (e) {
                if (e instanceof SyntaxError) continue;
                throw e;
            }
        }
    }

    if (sawSseData) {
        return accContent;
    }

    const trimmedAll = rawAll.trim();
    if (!trimmedAll) return '';
    let j;
    try {
        j = JSON.parse(trimmedAll);
    } catch {
        throw new Error(trimmedAll.slice(0, 200));
    }
    if (j?.error) throw new Error(j.error?.message || JSON.stringify(j.error));
    const direct = j?.choices?.[0]?.message?.content ?? '';
    if (direct && onChunk) onChunk(direct, 0);
    return direct;
}

async function apiFetchModels(cfg) {
    const base = normalizeBaseUrl(cfg?.base);
    const key = String(cfg?.key || '').trim();
    if (!base) throw new Error(t('needCfg'));

    const parseModels = j => (Array.isArray(j) ? j : (j?.data || j?.models || []))
        .map(x => (typeof x === 'string' ? x : (x?.id || x?.name || x?.model)))
        .filter(Boolean);

    const maxTries = 3;
    let lastErr = null;
    for (let attempt = 1; attempt <= maxTries; attempt++) {
        try {
            /* 1) 優先走酒館後端代理：徹底避開瀏覽器 CORS、手機跨網域與 Mixed Content 造成的 Failed to fetch */
            const proxyRes = await fetch('/api/backends/chat-completions/status', {
                method: 'POST',
                headers: stHeaders(),
                body: JSON.stringify({
                    chat_completion_source: 'custom',
                    custom_url: base,
                    custom_include_headers: key ? JSON.stringify({ Authorization: 'Bearer ' + key }) : '',
                }),
            });
            if (proxyRes.ok) {
                const j = await proxyRes.json();
                if (!j?.error) return parseModels(j);
            }

            /* 2) 後備：直接向 Base URL 請求 */
            const directRes = await fetch(base + '/models', {
                headers: key ? { Authorization: 'Bearer ' + key } : {},
            });
            if (!directRes.ok) throw new Error(`HTTP ${directRes.status}`);
            const dj = await directRes.json();
            return parseModels(dj);
        } catch (e) {
            lastErr = e;
            if (attempt < maxTries && isRetryableError(e)) {
                await sleepMs(900 * attempt);
                continue;
            }
            throw e;
        }
    }
    throw lastErr || new Error('Unknown error');
}

async function apiChatCompletion(cfg, messages, opts = {}) {
    const base = normalizeBaseUrl(cfg?.base);
    const model = String(cfg?.model || '').trim();
    const key = String(cfg?.key || '').trim();
    const { signal, onChunk, onRetry } = opts;
    if (!base || !model) throw new Error(t('needCfg'));

    const callViaBackend = async (useStream) => {
        const res = await fetch('/api/backends/chat-completions/generate', {
            method: 'POST',
            headers: stHeaders(),
            signal,
            body: JSON.stringify({
                chat_completion_source: 'custom',
                custom_url: base,
                custom_include_headers: key ? JSON.stringify({ Authorization: 'Bearer ' + key }) : '',
                model,
                messages,
                stream: useStream,
            }),
        });
        if (!res.ok) {
            const errTxt = (await res.text().catch(() => '')).slice(0, 220);
            throw new Error(`HTTP ${res.status}${errTxt ? ' ' + errTxt : ''}`);
        }
        return await readSseOrJson(res, onChunk);
    };

    const callDirect = async () => {
        const res = await fetch(base + '/chat/completions', {
            method: 'POST',
            signal,
            headers: {
                'Content-Type': 'application/json',
                ...(key ? { Authorization: 'Bearer ' + key } : {}),
            },
            body: JSON.stringify({ model, messages, stream: false }),
        });
        if (!res.ok) {
            const errTxt = (await res.text().catch(() => '')).slice(0, 220);
            throw new Error(`HTTP ${res.status}${errTxt ? ' ' + errTxt : ''}`);
        }
        const j = await res.json();
        if (j?.error) throw new Error(j.error?.message || JSON.stringify(j.error));
        return j?.choices?.[0]?.message?.content ?? '';
    };

    const maxTries = 3;
    let lastErr = null;
    for (let attempt = 1; attempt <= maxTries; attempt++) {
        try {
            let txt = '';
            try {
                /* 優先串流代理：持續有封包保活，不會被 Cloudflare / Nginx / 手機 5G 閒置 60 秒斷線 */
                txt = await callViaBackend(true);
            } catch (streamErr) {
                if (streamErr?.name === 'AbortError') throw streamErr;
                /* 若上游不支援 stream，自動退回非串流後端代理，再不行退回瀏覽器直連 */
                try {
                    txt = await callViaBackend(false);
                } catch (nonStreamErr) {
                    if (nonStreamErr?.name === 'AbortError') throw nonStreamErr;
                    if (!isRetryableError(nonStreamErr)) throw nonStreamErr;
                    txt = await callDirect();
                }
            }
            txt = cleanModelOutput(txt);
            if (!txt) throw new Error(t('noResp'));
            return txt;
        } catch (e) {
            if (e?.name === 'AbortError') throw e;
            lastErr = e;
            if (attempt < maxTries && (isRetryableError(e) || e?.message === t('noResp'))) {
                onRetry?.(attempt, maxTries - 1, e);
                await sleepMs(1200 * attempt, signal);
                continue;
            }
            throw e;
        }
    }
    throw lastErr || new Error('Failed to fetch');
}

/* ── 背景修復任務單例（關掉視窗也能持續執行、懸浮顯示進度、重開視窗無縫接續） ── */
const repairJob = {
    running: false,
    done: 0,
    total: 0,
    currentFloor: null,
    streamChars: 0,
    thinkingChars: 0,
    statusText: '',
    pending: [],
    chatId: null,
    abortCtrl: null,
    dismissedFloat: false,
    listeners: new Set(),
};

function notifyRepairJob() {
    updateFloatingBadge();
    repairJob.listeners.forEach(fn => {
        try { fn(); } catch (e) { console.error('[qrpick] listener error', e); }
    });
}

function updateFloatingBadge() {
    const mainBtn = document.getElementById('qrpick-btn');
    if (mainBtn) {
        mainBtn.classList.toggle('qrpick-btn-busy', repairJob.running);
    }

    const dlgOpen = !!document.getElementById('qrpick-dialog');
    let pill = document.getElementById('qrpick-float');

    const curChatId = getContext()?.chatId ?? null;
    if (!repairJob.running && repairJob.pending.length && repairJob.chatId && curChatId && repairJob.chatId !== curChatId) {
        repairJob.pending = [];
    }

    const shouldShow = !dlgOpen && (
        repairJob.running ||
        (repairJob.pending.length > 0 && !repairJob.dismissedFloat)
    );

    if (!shouldShow) {
        if (pill) pill.style.display = 'none';
        return;
    }

    if (!pill) {
        pill = document.createElement('div');
        pill.id = 'qrpick-float';
        pill.innerHTML = '<div class="qrpick-float-row">'
            + '<span class="qrpick-float-dot"></span>'
            + '<span class="qrpick-float-txt"></span>'
            + '<span class="qrpick-float-x" title="✕">✕</span>'
            + '</div>'
            + '<div class="qrpick-float-bar"><div class="qrpick-float-fill"></div></div>';
        pill.addEventListener('click', ev => {
            if (ev.target.closest('.qrpick-float-x')) {
                ev.stopPropagation();
                repairJob.dismissedFloat = true;
                pill.style.display = 'none';
                return;
            }
            openPanel().catch(e => {
                console.error('[qrpick] openPanel from float failed', e);
                window.toastr?.error?.(t('openFail') + e.message);
            });
        });
        document.body.appendChild(pill);
    }

    let skin = storeGet(SKIN_KEY) || 'violet';
    if (!SKINS.some(s => s.id === skin)) skin = 'violet';
    pill.dataset.skin = skin;
    pill.classList.toggle('is-running', repairJob.running);

    const txtEl = pill.querySelector('.qrpick-float-txt');
    const xEl = pill.querySelector('.qrpick-float-x');
    const barEl = pill.querySelector('.qrpick-float-bar');
    const fillEl = pill.querySelector('.qrpick-float-fill');

    if (repairJob.running) {
        const cur = Math.min(repairJob.done + 1, Math.max(1, repairJob.total));
        if (txtEl) {
            txtEl.textContent = repairJob.statusText || t('floatRunning')(
                cur,
                repairJob.total,
                repairJob.currentFloor ?? '?',
                repairJob.streamChars,
                repairJob.thinkingChars,
            );
        }
        if (xEl) xEl.style.display = 'none';
        if (barEl) barEl.style.display = '';
        const pct = repairJob.total > 0
            ? Math.min(98, Math.round(((repairJob.done + (repairJob.streamChars > 0 ? 0.45 : 0.12)) / repairJob.total) * 100))
            : 20;
        if (fillEl) fillEl.style.width = pct + '%';
    } else {
        const okCount = repairJob.pending.filter(x => x.good).length;
        pill.classList.toggle('is-fail', okCount === 0);
        if (txtEl) {
            txtEl.textContent = okCount > 0
                ? t('floatDone')(okCount, repairJob.pending.length)
                : t('floatFail');
        }
        if (xEl) xEl.style.display = '';
        if (barEl) barEl.style.display = 'none';
    }

    pill.style.display = 'flex';
}

const lockKey = () => {
    const ctx = getContext();
    const chid = ctx.characterId;
    const ch = chid !== undefined && chid !== null ? ctx.characters?.[chid] : null;
    const uniq = ch?.avatar || ch?.name || 'nochar';
    return 'qrpick_locked_regex::' + uniq;
};

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ── data ─────────────────────────────────────── */
function getCharacterRegexes() {
    const ctx = getContext();
    const chid = ctx.characterId;
    if (chid === undefined || chid === null || !ctx.characters?.[chid]) return [];
    const ext = ctx.characters[chid].data?.extensions;
    if (!ext) return [];
    if (!Array.isArray(ext.regex_scripts)) ext.regex_scripts = [];
    return ext.regex_scripts;
}

function getCurrentWorld() {
    const ctx = getContext();
    const chid = ctx.characterId;
    if (chid !== undefined && chid !== null && ctx.characters?.[chid]) {
        const w = ctx.characters[chid].data?.extensions?.world;
        if (w) return w;
    }
    if (ctx.chatMetadata?.world_info) return ctx.chatMetadata.world_info;
    const names = ctx.getWorldInfoNames?.() || [];
    return names[0] || null;
}

/* ── panel ────────────────────────────────────── */
async function openPanel(openSettings = false) {
    lang = storeGet(LANG_KEY) || lang || 'zh';
    let curSkin = storeGet(SKIN_KEY) || 'violet';
    if (!SKINS.some(s => s.id === curSkin)) curSkin = 'violet';
    const ctx = getContext();
    const toast = window.toastr;

    const charRegexes = getCharacterRegexes();
    const wbName = getCurrentWorld();
    const wbNames = ctx.getWorldInfoNames?.() || [];

    let wbEntries = [];
    if (wbName) {
        try {
            const data = await ctx.loadWorldInfo(wbName);
            const entries = data?.entries || {};
            wbEntries = Object.values(entries).sort((a, b) => (a.uid ?? 0) - (b.uid ?? 0));
        } catch (e) {
            console.error('[qrpick] loadWorldInfo failed', e);
        }
    }

    const groups = [
        { id: 'cregex', label: t('cardRegex'), items: charRegexes, on: r => !r.disabled, set: (r, v) => { r.disabled = !v; }, kind: 'regex' },
        { id: 'wb', label: `${t('worldbook')} (${wbName || t('notFound')})`, items: wbEntries, on: e => !e.disable, set: (e, v) => { e.disable = !v; }, kind: 'wb' },
    ];

    const sel = {};
    for (const g of groups) sel[g.id] = g.items.findIndex(i => g.on(i));

    /* 世界書鎖定 */
    const lockedWb = storeGet(lockKey() + '::wb') || '';
    if (lockedWb) {
        const wi = wbEntries.findIndex(e => String(e.uid) === lockedWb);
        if (wi >= 0) sel.wb = wi;
    }

    /* 有鎖定的正則就優先用它 */
    const lockedRegex = storeGet(lockKey()) || '';
    if (lockedRegex) {
        const li = groups[0].items.findIndex(it => (it.id || it.scriptName || '') === lockedRegex);
        if (li >= 0) sel.cregex = li;
    }

    /* 舊版 hide_db 無痛遷移至記憶數據庫模式 */
    if (storeGet('qrpick_hide_db') === '1') {
        if (!storeGet('qrpick_mem_name')) {
            storeSet('qrpick_mem_name', 'TavernDB-');
            storeSet('qrpick_mem_is_db', '1');
        }
        storeSet('qrpick_hide_mem', '1');
        storeDel('qrpick_hide_db');
    }

    const isDbPattern = s => /^tavern\s*db-?$/i.test(String(s || '').trim());
    const initMemVal = storeGet('qrpick_mem_name') || '';
    const initMemIsDb = storeGet('qrpick_mem_is_db') === '1' || isDbPattern(initMemVal);
    /* 世界書參考選項互斥（避免兩個同時亮） */
    if (storeGet('qrpick_ctx_wbsome') === '1' && storeGet('qrpick_ctx_wball') === '1') {
        storeDel('qrpick_ctx_wbsome');
    }

    const cfg = cfgLoad();

    let html = '<div class="qrpick-header">';
    html += `<span class="qrpick-title">${esc(t('title'))}</span>`;
    html += `<span class="qrpick-sub">${esc(t('subtitle'))}</span>`;
    html += `<span class="qrpick-spacer"></span>`;
    html += `<span class="qrpick-gear" id="qrpick-gear" title="${esc(t('settings'))}">⚙</span>`;
    html += `<span class="qrpick-x" id="qrpick-x" title="${esc(t('close'))}">✕</span>`;
    html += '</div>';

    html += '<div class="qrpick-cols">';
    html += '<div class="qrpick-left">';
    if (wbNames.length > 1) {
        html += '<select id="qrpick-wbsel">';
        wbNames.forEach(n => { html += `<option${n === wbName ? ' selected' : ''}>${esc(n)}</option>`; });
        html += '</select>';
    }
    html += '<div class="qrpick-list">';
    /* 正則（靜態） */
    html += '<div class="qrpick-group" id="qrpick-group-regex">';
    {
        const g = groups[0];
        const lockedId = storeGet(lockKey()) || '';
        const curId = sel.cregex >= 0 ? (g.items[sel.cregex]?.id || g.items[sel.cregex]?.scriptName || '') : '';
        const isLocked = lockedId && lockedId === curId;
        html += `<div class="qrpick-sec qrpick-sec-row">${esc(g.label)} (${g.items.length})`
            + `<button id="qrpick-lock" class="${isLocked ? 'active' : ''}" title="${esc(isLocked ? t('unlock') : t('lock'))}">`
            + (isLocked ? '🔒 ' + esc(t('lockedOn')) : '🔓 ' + esc(t('lock'))) + '</button></div>';
        if (!g.items.length) html += `<div style="opacity:.5">${esc(t('empty'))}</div>`;
        g.items.forEach((it, i) => {
            const on = sel[g.id] === i;
            const label = it.scriptName || it.id || `#${i}`;
            const lockId = storeGet(lockKey()) || '';
            const thisId = it.id || it.scriptName || '';
            const dim = lockId && !on && thisId !== lockId;
            html += `<div class="qrpick-item ${on ? 'on-regex' : ''}${dim ? ' qrpick-locked-dim' : ''}" data-g="${g.id}" data-i="${i}">${on ? '●' : '○'} ${esc(label)}</div>`;
        });
    }
    html += '</div>';
    /* 世界書（可搜尋 + 可隱藏 TavernDB-） */
    html += '<div class="qrpick-group" id="qrpick-group-wb">';
    {
        const g = groups[1];
        const wbLocked = storeGet(lockKey() + '::wb') || '';
        const curWbUid = sel.wb >= 0 && wbEntries[sel.wb] ? String(wbEntries[sel.wb].uid) : '';
        const wbIsLocked = wbLocked && wbLocked === curWbUid;
        html += `<div class="qrpick-sec qrpick-sec-row"><span>${esc(g.label)} <span class="qrpick-wbcount" id="qrpick-wbcount"></span></span>`
            + `<button id="qrpick-wblock" class="${wbIsLocked ? 'active' : ''}" title="${esc(wbIsLocked ? t('unlock') : t('lock'))}">`
            + (wbIsLocked ? '🔒 ' + esc(t('lockedOn')) : '🔓 ' + esc(t('lock'))) + '</button></div>';
        html += '<div class="qrpick-wbtools">';
        html += `<input id="qrpick-wbsearch" placeholder="${esc(t('search'))}">`;
        html += '</div>';
        html += '<div id="qrpick-wblist"></div>';
    }
    html += '</div>';
    html += '</div></div>';

    html += '<div class="qrpick-right">';
    html += `<div class="qrpick-preview" id="qrpick-preview">${esc(t('previewHint'))}</div>`;
    html += '<div class="qrpick-cap">';
    html += `<div class="qrpick-cap-head"><span>${esc(t('capTitle'))}</span><span class="qrpick-status" id="qrpick-status"></span><span class="qrpick-cap-btns"><button id="qrpick-mark">${esc(t('mark'))}</button><button id="qrpick-fix">${esc(t('fix'))}</button></span></div>`;
    html += '<div class="qrpick-capout" id="qrpick-capout"></div>';
    html += '</div>';
    html += '</div></div>';

    /* 設定抽屜（預設隱藏）：API + 外觀 + 語言 */
    html += `<div class="qrpick-settings" id="qrpick-settings" style="display:${openSettings ? 'flex' : 'none'}">`;
    html += `<div class="qrpick-settings-head"><span>${esc(t('settings'))}</span><span class="qrpick-settings-close" id="qrpick-settings-close">✕</span></div>`;
    html += `<div class="qrpick-set-title">${esc(t('apiSection'))}</div>`;
    html += `<input id="qrpick-base" placeholder="${esc(t('baseUrl'))}" value="${esc(cfg.base)}">`;
    let cachedModels = [];
    try {
        const rawModels = storeGet('qrpick_models_list');
        if (rawModels) {
            const parsed = JSON.parse(rawModels);
            if (Array.isArray(parsed)) cachedModels = parsed.filter(Boolean);
        }
    } catch { /* ignore */ }

    html += '<div class="qrpick-modelrow">';
    html += `<input id="qrpick-model" placeholder="${esc(t('model'))}" value="${esc(cfg.model)}" autocomplete="off">`;
    html += `<button id="qrpick-model-toggle" type="button" title="${esc(t('model'))}" style="display:${cachedModels.length ? '' : 'none'}">▾</button>`;
    html += `<button id="qrpick-fetchmodels" type="button">${esc(t('fetchModels'))}</button>`;
    html += '</div>';
    html += `<div class="qrpick-modellist" id="qrpick-modellist" style="display:none">${cachedModels.map(m => `<div class="qrpick-modelopt${m === cfg.model ? ' active' : ''}" data-m="${esc(m)}">${esc(m)}</div>`).join('')}</div>`;
    html += `<input id="qrpick-key" type="password" placeholder="${esc(t('apiKey'))}" value="${esc(cfg.key)}">`;
    html += `<div class="qrpick-row"><button id="qrpick-test">${esc(t('test'))}</button></div>`;
    html += `<div class="qrpick-set-title" style="margin-top:10px">${esc(t('scopeLabel'))}</div>`;
    html += `<input id="qrpick-scope" placeholder="${esc(t('scopePh'))}" value="${esc(storeGet('qrpick_scope') || '')}">`;
    html += `<div class="qrpick-set-title" style="margin-top:10px">${esc(t('memLabel'))}</div>`;
    html += '<div class="qrpick-modelrow">';
    html += `<input id="qrpick-mem" placeholder="${esc(t('memPh'))}" value="${esc(initMemIsDb && !initMemVal ? 'TavernDB-' : initMemVal)}">`;
    html += `<button id="qrpick-mem-db" type="button" class="${initMemIsDb ? 'active' : ''}">${esc(t('memDbBtn'))}</button>`;
    html += '</div>';
    html += `<label class="qrpick-check"><input type="checkbox" id="qrpick-mem-mask"${storeGet('qrpick_hide_mem') === '1' ? ' checked' : ''}> ${esc(t('memHide'))}</label>`;
    html += `<div class="qrpick-set-title" style="margin-top:10px">${esc(t('ctxRefTitle'))}</div>`;
    html += `<label class="qrpick-check"><input type="checkbox" id="qrpick-ctx-orig"${storeGet('qrpick_ctx_orig') === '1' ? ' checked' : ''}> ${esc(t('ctxOrig'))}</label>`;
    const wbref = storeGet('qrpick_wbref') || 'none';
    html += `<label class="qrpick-check"><input type="checkbox" id="qrpick-ctx-wbsome"${wbref === 'some' ? ' checked' : ''}> ${esc(t('ctxWbSome'))}</label>`;
    html += `<label class="qrpick-check"><input type="checkbox" id="qrpick-ctx-wball"${wbref === 'all' ? ' checked' : ''}> ${esc(t('ctxWbAll'))}</label>`;
    html += `<div class="qrpick-set-title" style="margin-top:10px">${esc(t('skinLabel'))}</div>`;
    html += '<div class="qrpick-skins">';
    SKINS.forEach(s => {
        html += `<button type="button" class="qrpick-skinbtn ${curSkin === s.id ? 'active' : ''}" data-skin="${s.id}">`
            + `<span class="qrpick-swatch" style="background:${s.swatch}"></span>`
            + `<span>${esc(t('skin_' + s.id))}</span></button>`;
    });
    html += '</div>';
    html += `<div class="qrpick-set-title" style="margin-top:10px">${esc(t('language'))}</div>`;
    html += '<div class="qrpick-lang">';
    html += `<button class="qrpick-langbtn ${lang === 'zh' ? 'active' : ''}" data-lang="zh">繁體</button>`;
    html += `<button class="qrpick-langbtn ${lang === 'zhcn' ? 'active' : ''}" data-lang="zhcn">简体</button>`;
    html += `<button class="qrpick-langbtn ${lang === 'en' ? 'active' : ''}" data-lang="en">English</button>`;
    html += '</div></div>';



    const dlg = document.createElement('dialog');
    dlg.id = 'qrpick-dialog';
    dlg.dataset.skin = curSkin;
    const panel = document.createElement('div');
    panel.className = 'qrpick-panel';
    panel.dataset.skin = curSkin;
    panel.innerHTML = html;
    dlg.appendChild(panel);
    document.querySelectorAll('#qrpick-dialog').forEach(old => old.remove());
    document.body.appendChild(dlg);
    dlg.showModal();
    updateFloatingBadge();

    const $ = id => panel.querySelector('#' + id);
    const previewEl = $('qrpick-preview');
    const statusEl = $('qrpick-status');
    const settingsEl = $('qrpick-settings');
    if (openSettings) $('qrpick-gear')?.classList.add('active');

    $('qrpick-gear').addEventListener('click', () => {
        const open = settingsEl.style.display !== 'none';
        if (open) saveCfg();
        settingsEl.style.display = open ? 'none' : 'flex';
        $('qrpick-gear').classList.toggle('active', !open);
    });

    $('qrpick-settings-close')?.addEventListener('click', () => {
        saveCfg();
        settingsEl.style.display = 'none';
        $('qrpick-gear').classList.remove('active');
    });

    panel.querySelectorAll('.qrpick-skinbtn').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextSkin = btn.dataset.skin;
            if (!nextSkin) return;
            curSkin = nextSkin;
            storeSet(SKIN_KEY, curSkin);
            dlg.dataset.skin = curSkin;
            panel.dataset.skin = curSkin;
            panel.querySelectorAll('.qrpick-skinbtn').forEach(b => b.classList.toggle('active', b.dataset.skin === curSkin));
            updateFloatingBadge();
        });
    });

    let detachJobListener = null;

    panel.querySelectorAll('.qrpick-langbtn').forEach(btn => {
        btn.addEventListener('click', () => {
            saveCfg();
            lang = btn.dataset.lang;
            storeSet(LANG_KEY, lang);
            detachJobListener?.();
            dlg.remove();
            openPanel(true);
        });
    });

    /* ── 世界書搜尋 / 記憶遮蔽（含數據庫 TavernDB- 模式） ── */
    let wbQuery = '';
    const wbListEl = $('qrpick-wblist');
    const wbCountEl = $('qrpick-wbcount');
    const wbSearchEl = $('qrpick-wbsearch');

    let hideMem = storeGet('qrpick_hide_mem') === '1';
    let memIsDb = initMemIsDb;
    const wbPickedKey = () => 'qrpick_wbpicked::' + (wbName || lockKey());
    const wbPicked = new Set();
    try {
        const savedUids = new Set(JSON.parse(storeGet(wbPickedKey()) || '[]').map(String));
        wbEntries.forEach((e, idx) => {
            if (e && savedUids.has(String(e.uid))) wbPicked.add(idx);
        });
    } catch { /* ignore */ }
    const saveWbPicked = () => {
        const uids = [...wbPicked].map(idx => wbEntries[idx] ? String(wbEntries[idx].uid) : '').filter(Boolean);
        storeSet(wbPickedKey(), JSON.stringify(uids));
    };

    const isDbEntry = e => {
        const name = String(e.comment || e.key?.[0] || '');
        return /^tavern\s*db/i.test(name) || /^taverndb/i.test(name);
    };

    const memName = () => (storeGet('qrpick_mem_name') || '').trim().toLowerCase();

    const isMemEntry = e => {
        if (memIsDb || isDbPattern(storeGet('qrpick_mem_name'))) {
            return isDbEntry(e);
        }
        const q = memName();
        if (!q) return false;
        const name = String(e.comment || e.key?.[0] || '').toLowerCase();
        return name.includes(q);
    };

    const renderWb = () => {
        if (!wbListEl) return;
        const g = groups[1];
        const q = wbQuery.trim().toLowerCase();
        const shown = [];
        g.items.forEach((it, i) => {
            const name = String(it.comment || it.key?.[0] || `#${it.uid}`);
            if (hideMem && isMemEntry(it)) return;
            if (q && !name.toLowerCase().includes(q) && !String(it.content || '').toLowerCase().includes(q)) return;
            shown.push({ it, i, name });
        });
        if (wbCountEl) wbCountEl.textContent = `(${shown.length}/${g.items.length})`;
        if (!shown.length) {
            wbListEl.innerHTML = `<div style="opacity:.5">${esc(t('empty'))}</div>`;
            return;
        }
        wbListEl.innerHTML = shown.map(({ it, i, name }) => {
            const on = sel.wb === i;
            const star = isMemEntry(it) ? '<span class="qrpick-star">★</span> ' : '';
            const picked = wbPicked.has(i) ? ' checked' : '';
            const multi = storeGet('qrpick_wbref') === 'some';
            const ck = multi ? `<input type="checkbox" class="qrpick-wbck" data-i="${i}"${picked} title="${esc(t('ctxWbSome'))}"> ` : '';
            return `<div class="qrpick-item ${on ? 'on-wb' : ''}" data-g="wb" data-i="${i}">`
                + ck + `${on ? '●' : '○'} ${star}${esc(name)}</div>`;
        }).join('');
    };

    if (wbSearchEl) {
        wbSearchEl.addEventListener('input', () => { wbQuery = wbSearchEl.value; renderWb(); });
        wbSearchEl.addEventListener('keydown', e => e.stopPropagation());
    }

    const setHideMem = val => {
        hideMem = !!val;
        storeSet('qrpick_hide_mem', hideMem ? '1' : '');
        const memCk = $('qrpick-mem-mask');
        if (memCk) memCk.checked = hideMem;
        renderWb();
    };

    $('qrpick-mem-mask')?.addEventListener('change', ev => setHideMem(ev.currentTarget.checked));
    $('qrpick-mem-db')?.addEventListener('click', () => {
        const memEl = $('qrpick-mem');
        const dbBtn = $('qrpick-mem-db');
        if (!memIsDb) {
            const curVal = (memEl?.value || '').trim();
            if (curVal && !isDbPattern(curVal)) {
                storeSet('qrpick_mem_custom_bak', curVal);
            }
            memIsDb = true;
            storeSet('qrpick_mem_is_db', '1');
            storeSet('qrpick_mem_name', 'TavernDB-');
            if (memEl) memEl.value = 'TavernDB-';
            dbBtn?.classList.add('active');
        } else {
            memIsDb = false;
            storeSet('qrpick_mem_is_db', '');
            const bak = storeGet('qrpick_mem_custom_bak') || '';
            storeSet('qrpick_mem_name', bak);
            if (memEl) memEl.value = bak;
            dbBtn?.classList.remove('active');
        }
        renderWb();
    });
    renderWb();

    const ctxOrigEl = $('qrpick-ctx-orig');
    if (ctxOrigEl) ctxOrigEl.addEventListener('change', () => storeSet('qrpick_ctx_orig', ctxOrigEl.checked ? '1' : ''));

    const setWbref = v => {
        storeSet('qrpick_wbref', v);
        const a = $('qrpick-ctx-wbsome'), b = $('qrpick-ctx-wball');
        if (a) a.checked = v === 'some';
        if (b) b.checked = v === 'all';
        renderWb();
    };
    $('qrpick-ctx-wbsome')?.addEventListener('change', () => setWbref($('qrpick-ctx-wbsome').checked ? 'some' : 'none'));
    $('qrpick-ctx-wball')?.addEventListener('change', () => setWbref($('qrpick-ctx-wball').checked ? 'all' : 'none'));

    const scopeInput = $('qrpick-scope');
    if (scopeInput) {
        const onScope = () => storeSet('qrpick_scope', scopeInput.value.trim());
        scopeInput.addEventListener('input', onScope);
        scopeInput.addEventListener('change', onScope);
        scopeInput.addEventListener('keydown', e => e.stopPropagation());
    }

    const memInput = $('qrpick-mem');
    if (memInput) {
        const onMem = () => {
            const val = memInput.value;
            storeSet('qrpick_mem_name', val);
            memIsDb = isDbPattern(val);
            storeSet('qrpick_mem_is_db', memIsDb ? '1' : '');
            $('qrpick-mem-db')?.classList.toggle('active', memIsDb);
            renderWb();
        };
        memInput.addEventListener('input', onMem);
        memInput.addEventListener('change', onMem);
        memInput.addEventListener('keydown', e => e.stopPropagation());
    }

    const show = (gid, idx) => {
        const g = groups.find(x => x.id === gid);
        if (!g || idx < 0) { if (previewEl) previewEl.textContent = ''; return; }
        const it = g.items?.[idx];
        if (!it || !previewEl) { if (previewEl) previewEl.textContent = ''; return; }
        if (g.kind === 'regex') {
            previewEl.textContent = `【${t('regex')}】${it.scriptName || it.id}\n\n${it.findRegex || ''}`;
        } else {
            previewEl.textContent = `【${t('wb')}】${it.comment || it.key?.[0] || '#' + it.uid}\n\n${it.content || ''}`;
        }
    };

    /* ── Capture 測試 ── */
    const parseRegex = raw => {
        const txt = String(raw || '').trim();
        const m = txt.match(/^\/(.*)\/([a-z]*)$/s);
        if (m) return { pattern: m[1], flags: m[2] };
        return { pattern: txt, flags: '' };
    };

    const scanAll = () => {
        const it = sel.cregex >= 0 ? groups[0].items[sel.cregex] : null;
        if (!it) return { err: t('capEmpty') };
        const { pattern, flags } = parseRegex(it.findRegex);
        if (!pattern) return { err: t('capEmpty') };
        let re;
        try {
            re = new RegExp(pattern, flags.replace('g', '') + 'g');
        } catch (e) {
            return { err: 'Regex error: ' + e.message };
        }
        const c = getContext();
        const chat = c.chat || [];
        const rows = [];
        const scope = (storeGet('qrpick_scope') || '').trim().toLowerCase();
        let idxs = [];
        if (!scope) {
            idxs = chat.length ? [chat.length - 1] : [];
        } else if (scope === 'all') {
            idxs = chat.map((_, i) => i);
        } else if (/^-?\d+$/.test(scope)) {
            let n = Number(scope);
            if (n < 0) n = chat.length + n;
            if (n >= 0 && n < chat.length) idxs = [n];
        } else if (/^-?\d+\s*-\s*-?\d+$/.test(scope)) {
            const [a, b] = scope.split('-').map(x => Number(x.trim()));
            const from = a < 0 ? chat.length + a : a;
            const to = b < 0 ? chat.length + b : b;
            for (let i = Math.max(0, from); i <= Math.min(chat.length - 1, to); i++) idxs.push(i);
        }
        if (!idxs.length) idxs = chat.length ? [chat.length - 1] : [];
        idxs.forEach(i => {
            const m = chat[i];
            if (!m || !m.mes) return;
            const hits = [...m.mes.matchAll(re)];
            rows.push({
                i,
                isUser: !!m.is_user,
                isSystem: !!m.is_system,
                n: hits.length,
                groups: hits[0] ? hits[0].length - 1 : 0,
                snippet: m.mes.replace(/\s+/g, ' ').slice(0, 64),
            });
        });
        return { rows, regex: it };
    };

    /* ── 通用變形偵測：不依賴 <> 標籤 ──
       策略：
       1) 從「正確正則」抽出字面量錨點（開頭/結尾），框出候選區塊
       2) 用嚴格正則驗證
       3) 對候選做「結構指紋」比對（以正常樣本為模板）：
          分隔符數、欄位名集合、行數
    ── */
    const literalAnchors = pattern => {
        const lits = (String(pattern).match(/[^\\.^$*+?()[\]{}|]+/g) || [])
            .map(x => x.trim())
            .filter(x => x.length >= 2);
        if (!lits.length) return null;
        const first = lits[0];
        const last = lits[lits.length - 1];
        return { first, last, only: lits.length === 1 || first === last };
    };

    const extractFields = txt => {
        const set = new Set();
        const re = /([\u4e00-\u9fa5A-Za-z_]{1,10})\s*[:：]/g;
        let m;
        while ((m = re.exec(txt))) set.add(m[1]);
        return set;
    };

    const fingerprint = txt => ({
        pipes: (txt.match(/[|｜]/g) || []).length,
        lines: txt.split(/\n+/).filter(x => x.trim()).length,
        fields: extractFields(txt),
    });

    const compareFP = (a, b) => {
        const issues = [];
        if (a.pipes !== b.pipes) issues.push(`分隔符 ${b.pipes}≠${a.pipes}`);
        if (Math.abs(a.lines - b.lines) > 1) issues.push(`行數 ${b.lines}≠${a.lines}`);
        const missing = [...a.fields].filter(k => !b.fields.has(k));
        if (missing.length) issues.push('缺欄位: ' + missing.join('/'));
        return issues;
    };

    /* ── 共用：依範圍取樓層索引 ── */
    const scopedIdxs = () => {
        const chat = (getContext().chat) || [];
        const scope = (storeGet('qrpick_scope') || '').trim().toLowerCase();
        let idxs = [];
        if (!scope) idxs = chat.length ? [chat.length - 1] : [];
        else if (scope === 'all') idxs = chat.map((_, i) => i);
        else if (/^-?\d+$/.test(scope)) {
            let n = Number(scope);
            if (n < 0) n = chat.length + n;
            if (n >= 0 && n < chat.length) idxs = [n];
        } else if (/^-?\d+\s*-\s*-?\d+$/.test(scope)) {
            const [a, b] = scope.split('-').map(x => Number(x.trim()));
            const from = a < 0 ? chat.length + a : a;
            const to = b < 0 ? chat.length + b : b;
            for (let i = Math.max(0, from); i <= Math.min(chat.length - 1, to); i++) idxs.push(i);
        }
        if (!idxs.length) idxs = chat.length ? [chat.length - 1] : [];
        return idxs;
    };

    /* ── 在聊天 DOM 上把變形段落框起來（只改顯示，不動存檔）── */
    const clearMarks = () => {
        document.querySelectorAll('mark.qrpick-mark').forEach(mk => {
            const parent = mk.parentNode;
            if (!parent) return;
            while (mk.firstChild) parent.insertBefore(mk.firstChild, mk);
            parent.removeChild(mk);
            parent.normalize?.();
        });
    };

    const markInElement = (root, needle) => {
        if (!needle) return 0;
        let count = 0;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const targets = [];
        let node;
        while ((node = walker.nextNode())) {
            if (node.nodeValue && node.nodeValue.includes(needle)) targets.push(node);
        }
        targets.forEach(tn => {
            const parts = tn.nodeValue.split(needle);
            if (parts.length < 2) return;
            const frag = document.createDocumentFragment();
            parts.forEach((part, i) => {
                if (i > 0) {
                    const mk = document.createElement('mark');
                    mk.className = 'qrpick-mark';
                    mk.textContent = needle;
                    frag.appendChild(mk);
                    count++;
                }
                if (part) frag.appendChild(document.createTextNode(part));
            });
            tn.parentNode.replaceChild(frag, tn);
        });
        return count;
    };

    let lastBad = [];

    const markDeformed = () => {
        clearMarks();
        if (!lastBad.length) { window.toastr?.info?.(t('markNone')); return; }
        let total = 0;
        lastBad.forEach(({ i, seg }) => {
            const el = document.querySelector(`.mes[mesid="${i}"] .mes_text`);
            if (!el || !seg) return;
            total += markInElement(el, seg);
        });
        window.toastr?.[total ? 'success' : 'info']?.(total ? t('marked')(total) : t('markNone'));
    };

    /* ── 第三層：[correction] 包裝 + AI 修復 ── */
    const CORR_RE = /\[correction\]([\s\S]*?)\[\/correction\]/g;

    const buildExtra = async (msgIdx) => {
        const wantOrig = storeGet('qrpick_ctx_orig') === '1';
        const wbref = storeGet('qrpick_wbref') || 'none';
        const wantSome = wbref === 'some';
        const wantAll = wbref === 'all';
        if (!wantOrig && !wantSome && !wantAll && !wbEntries.length) return '';

        const NL = String.fromCharCode(10);
        let out = '';

        if (wantOrig) {
            const m = (getContext().chat || [])[msgIdx];
            const full = String(m?.mes || '');
            if (full) out += NL + NL + t('refOrig') + NL + full;
        }

        const dumpEntry = e => '■ ' + (e.comment || e.key?.[0] || ('#' + e.uid)) + NL + String(e.content || '');

        if (wantAll) {
            /* ③ 只帶「當前這張卡（當前選中世界書）」裡啟用中的條目，絕不掃描酒館裡其他 100+ 本無關世界書！ */
            const activeEntries = wbEntries.filter(e => e && !e.disable);
            if (activeEntries.length) out += NL + NL + t('refWb') + NL + activeEntries.map(dumpEntry).join(NL + NL);
        } else if (wantSome && wbPicked.size) {
            /* ② 帶勾選的部分條目 */
            const picked = [...wbPicked].sort((a, b) => a - b).map(i => wbEntries[i]).filter(Boolean);
            if (picked.length) out += NL + NL + t('refWb') + NL + picked.map(dumpEntry).join(NL + NL);
        } else if (sel.wb >= 0 && wbEntries[sel.wb]) {
            /* ① 預設：帶前一頁選中的那一條（可選可不選） */
            out += NL + NL + t('refWb') + NL + dumpEntry(wbEntries[sel.wb]);
        }

        return out;
    };

    const renderJobProgress = () => {
        const fixBtn = $('qrpick-fix');
        if (fixBtn) {
            fixBtn.textContent = repairJob.running ? t('stopFix') : t('fix');
            fixBtn.classList.toggle('is-stopping', repairJob.running);
        }
        if (statusEl) {
            statusEl.textContent = repairJob.running ? (repairJob.statusText || t('fixing')) : '';
        }
        const out = $('qrpick-capout');
        if (!out) return;

        if (repairJob.running) {
            const cur = Math.min(repairJob.done + 1, Math.max(1, repairJob.total));
            const pct = repairJob.total > 0
                ? Math.min(98, Math.round(((repairJob.done + (repairJob.streamChars > 0 ? 0.45 : 0.12)) / repairJob.total) * 100))
                : 20;
            const headTxt = repairJob.statusText || t('fixProg')(
                cur,
                repairJob.total,
                repairJob.currentFloor ?? '?',
                repairJob.streamChars,
                repairJob.thinkingChars,
            );
            let html = `<div class="qrpick-progbox">`
                + `<div class="qrpick-prog-top"><span class="qrpick-prog-spin"></span><span>${esc(headTxt)}</span></div>`
                + `<div class="qrpick-prog-track"><div class="qrpick-prog-fill" style="width:${pct}%"></div></div>`
                + `</div>`;
            if (repairJob.pending.length) {
                html += '<div class="qrpick-caplist" style="max-height:180px;margin-top:6px">';
                repairJob.pending.forEach(x => {
                    if (x.good) {
                        html += `<div class="qrpick-caprow"><span class="qrpick-capidx">#${x.i}</span><span class="qrpick-ok">✓</span><span class="qrpick-capsnip">${esc(x.good.slice(0, 90))}</span></div>`;
                    } else {
                        html += `<div class="qrpick-caprow bad"><span class="qrpick-capidx">#${x.i}</span><span class="qrpick-capwhy">${esc(x.err || 'fail')}</span><span class="qrpick-capsnip">${esc(x.seg.slice(0, 70))}</span></div>`;
                    }
                });
                html += '</div>';
            }
            out.innerHTML = html;
            return;
        }

        if (repairJob.pending.length) {
            renderPending();
        } else {
            runCapture();
        }
    };

    const syncListener = () => {
        if (!document.body.contains(dlg)) return;
        renderJobProgress();
    };
    repairJob.listeners.add(syncListener);
    detachJobListener = () => repairJob.listeners.delete(syncListener);

    const fixCorrection = async () => {
        if (repairJob.running) {
            repairJob.abortCtrl?.abort();
            return;
        }
        let targets = lastBad.filter(x => x.seg);
        if (!targets.length) {
            targets = collectCorrection();
            if (!targets.length) { window.toastr?.info?.(t('hintCorr')); return; }
        }
        const it = sel.cregex >= 0 ? groups[0].items[sel.cregex] : null;
        if (!it) { window.toastr?.warning?.(t('capEmpty')); return; }

        const cfg = readCfg();
        if (!cfg.base || !cfg.model) {
            window.toastr?.warning?.(t('needCfg'));
            settingsEl.style.display = 'flex';
            $('qrpick-gear').classList.add('active');
            return;
        }
        saveCfg();

        /* 去重待修目標並快照參考上下文設定，即使中途關閉視窗也能在背景完整跑完 */
        const dedup = [];
        for (const { i, seg } of targets) {
            if (!seg || dedup.some(x => x.i === i && x.seg === seg)) continue;
            dedup.push({ i, seg });
        }
        if (!dedup.length) { window.toastr?.info?.(t('hintCorr')); return; }

        const findRegexSnap = it.findRegex;
        const replaceSnap = it.replaceString || '';
        const abortCtrl = new AbortController();

        repairJob.running = true;
        repairJob.done = 0;
        repairJob.total = dedup.length;
        repairJob.currentFloor = dedup[0].i;
        repairJob.streamChars = 0;
        repairJob.thinkingChars = 0;
        repairJob.pending = [];
        repairJob.chatId = getContext()?.chatId ?? null;
        repairJob.abortCtrl = abortCtrl;
        repairJob.dismissedFloat = false;
        repairJob.statusText = t('fixProg')(1, dedup.length, dedup[0].i, 0, 0);
        notifyRepairJob();

        let aborted = false;
        try {
            for (let idx = 0; idx < dedup.length; idx++) {
                const { i, seg } = dedup[idx];
                repairJob.currentFloor = i;
                repairJob.streamChars = 0;
                repairJob.thinkingChars = 0;
                repairJob.statusText = t('fixProg')(idx + 1, dedup.length, i, 0, 0);
                notifyRepairJob();

                let good = '';
                try {
                    const extra = await buildExtra(i);
                    const prompt = t('fixPrompt')(findRegexSnap, replaceSnap, seg, extra);
                    good = String(await apiChatCompletion(cfg, [{ role: 'user', content: prompt }], {
                        signal: abortCtrl.signal,
                        onChunk: (contentAcc, thinkLen) => {
                            repairJob.streamChars = contentAcc.length;
                            repairJob.thinkingChars = thinkLen;
                            repairJob.statusText = t('fixProg')(idx + 1, dedup.length, i, contentAcc.length, thinkLen);
                            notifyRepairJob();
                        },
                        onRetry: (attempt, maxRetry) => {
                            repairJob.statusText = t('retrying')(attempt, maxRetry);
                            notifyRepairJob();
                        },
                    })).trim();
                } catch (e) {
                    if (e?.name === 'AbortError') {
                        aborted = true;
                        break;
                    }
                    repairJob.pending.push({ i, seg, good: '', err: e.message });
                    repairJob.done = idx + 1;
                    notifyRepairJob();
                    continue;
                }

                if (!good) {
                    repairJob.pending.push({ i, seg, good: '', err: t('noResp') });
                } else if (good === 'EMPTY') {
                    repairJob.pending.push({ i, seg, good: '', err: 'EMPTY' });
                } else {
                    repairJob.pending.push({ i, seg, good, err: '' });
                }
                repairJob.done = idx + 1;
                notifyRepairJob();
            }
        } finally {
            repairJob.running = false;
            repairJob.abortCtrl = null;
            repairJob.statusText = '';
            notifyRepairJob();

            if (aborted) {
                window.toastr?.info?.(t('stoppedFix'));
                if (!repairJob.pending.length && document.body.contains(dlg)) {
                    runCapture();
                }
            } else if (!document.getElementById('qrpick-dialog') && repairJob.pending.length) {
                const okCount = repairJob.pending.filter(x => x.good).length;
                if (okCount > 0) {
                    window.toastr?.success?.(t('floatDone')(okCount, repairJob.pending.length));
                } else {
                    window.toastr?.warning?.(t('floatFail'));
                }
            }
        }
    };

    const renderPending = () => {
        const out = $('qrpick-capout');
        if (!out) return;
        const list = repairJob.pending;
        if (!list.length) { out.innerHTML = `<span class="qrpick-dim">${esc(t('markNone'))}</span>`; return; }

        const okCount = list.filter(x => x.good).length;
        let html = `<div class="qrpick-capstat">${esc(t('pendingStat')(okCount, list.length))}</div>`;
        html += '<div class="qrpick-caplist" style="max-height:240px">';
        list.forEach((x, k) => {
            if (x.good) {
                html += `<div class="qrpick-diff" data-k="${k}">`
                    + `<div class="qrpick-capidx">#${x.i}</div>`
                    + `<div class="qrpick-diff-old">${esc(x.seg.slice(0, 220))}</div>`
                    + `<div class="qrpick-diff-arrow">↓</div>`
                    + `<div class="qrpick-diff-new">${esc(x.good.slice(0, 220))}</div>`
                    + `<label class="qrpick-diff-pick"><input type="checkbox" class="qrpick-pick" data-k="${k}" checked> ${esc(t('useThis'))}</label>`
                    + '</div>';
            } else {
                html += `<div class="qrpick-caprow bad"><span class="qrpick-capidx">#${x.i}</span><span class="qrpick-capwhy">${esc(x.err || 'fail')}</span><span class="qrpick-capsnip">${esc(x.seg.slice(0, 80))}</span></div>`;
            }
        });
        html += '</div>';
        html += `<div class="qrpick-row"><button id="qrpick-applyfix">${esc(t('applyFix'))}</button><button id="qrpick-dropfix">${esc(t('dropFix'))}</button></div>`;
        out.innerHTML = html;
    };

    const applyFix = async () => {
        const out = $('qrpick-capout');
        const picked = new Set([...out.querySelectorAll('.qrpick-pick:checked')].map(el => Number(el.dataset.k)));
        const c = getContext();
        const chat = c.chat || [];
        const byMsg = new Map();
        repairJob.pending.forEach((x, k) => {
            if (!x.good || !picked.has(k)) return;
            if (!byMsg.has(x.i)) byMsg.set(x.i, []);
            byMsg.get(x.i).push(x);
        });

        let fixed = 0;
        for (const [i, items] of byMsg) {
            const m = chat[i];
            if (!m || !m.mes) continue;
            let txt = m.mes;
            for (const it2 of items) {
                if (!txt.includes(it2.seg)) continue;
                txt = txt.replace(it2.seg, it2.good);
                fixed++;
            }
            if (txt !== m.mes) {
                m.mes = txt;
                try { c.updateMessageBlock(i, m); } catch (e) { /* ignore */ }
            }
        }
        await c.saveChat?.();
        repairJob.pending = [];
        repairJob.dismissedFloat = true;
        updateFloatingBadge();
        window.toastr?.[fixed ? 'success' : 'info']?.(fixed ? t('fixDone')(fixed) : t('markNone'));
        runCapture();
    };


    const collectCorrection = () => {
        const chat = getContext().chat || [];
        const out = [];
        scopedIdxs().forEach(i => {
            const m = chat[i];
            if (!m || !m.mes) return;
            [...m.mes.matchAll(CORR_RE)].forEach(b => {
                const inner = String(b[1] || '').trim();
                if (inner) out.push({ i, seg: inner });
            });
        });
        return out;
    };

    const runCapture = () => {
        const out = $('qrpick-capout');
        if (!out) return;
        /* 保險：sel 無效時，若該卡有鎖定的正則就用它 */
        if (sel.cregex < 0) {
            const lk = storeGet(lockKey()) || '';
            if (lk) {
                const li = groups[0].items.findIndex(x => (x.id || x.scriptName || '') === lk);
                if (li >= 0) sel.cregex = li;
            }
        }
        const it = sel.cregex >= 0 ? groups[0].items[sel.cregex] : null;
        if (!it) { out.innerHTML = `<span class="qrpick-bad">${esc(t('capEmpty'))}</span>`; return; }

        const { pattern, flags } = parseRegex(it.findRegex);
        if (!pattern) { out.innerHTML = `<span class="qrpick-bad">${esc(t('capEmpty'))}</span>`; return; }

        let strict;
        try {
            strict = new RegExp(pattern, flags.replace('g', '') + 'g');
        } catch (e) {
            out.innerHTML = `<span class="qrpick-bad">Regex error: ${esc(e.message)}</span>`;
            return;
        }

        /* 建立寬鬆候選抓取器 */
        const anchors = literalAnchors(pattern);
        let looseRe = null;
        let mode = '';
        if (anchors && !anchors.only) {
            const escA = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            looseRe = new RegExp(escA(anchors.first) + '[\\s\\S]*?' + escA(anchors.last), 'g');
            mode = 'anchor';
        } else if (anchors && anchors.only) {
            const escA = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            looseRe = new RegExp(escA(anchors.first) + '[\\s\\S]{0,2000}', 'g');
            mode = 'anchor-single';
        } else {
            const tagMatch = String(it.findRegex || pattern).match(/<\s*([A-Za-z][\w:-]*)/);
            if (tagMatch) {
                looseRe = new RegExp('<' + tagMatch[1] + '[^>]*>[\\s\\S]*?<\\/' + tagMatch[1] + '>', 'g');
                mode = 'tag';
            }
        }

        const c = getContext();
        const chat = c.chat || [];
        const scope = (storeGet('qrpick_scope') || '').trim().toLowerCase();
        let idxs = [];
        if (!scope) idxs = chat.length ? [chat.length - 1] : [];
        else if (scope === 'all') idxs = chat.map((_, i) => i);
        else if (/^-?\d+$/.test(scope)) {
            let n = Number(scope);
            if (n < 0) n = chat.length + n;
            if (n >= 0 && n < chat.length) idxs = [n];
        } else if (/^-?\d+\s*-\s*-?\d+$/.test(scope)) {
            const [a, b] = scope.split('-').map(x => Number(x.trim()));
            const from = a < 0 ? chat.length + a : a;
            const to = b < 0 ? chat.length + b : b;
            for (let i = Math.max(0, from); i <= Math.min(chat.length - 1, to); i++) idxs.push(i);
        }
        if (!idxs.length) idxs = chat.length ? [chat.length - 1] : [];

        const good = [];
        const bad = [];
        let cand = 0;

        idxs.forEach(i => {
            const m = chat[i];
            if (!m || !m.mes) return;
            const text = m.mes;

            if (looseRe) {
                [...text.matchAll(looseRe)].forEach(x => {
                    const seg = x[0];
                    cand++;
                    let ok = false;
                    try { ok = new RegExp('^(?:' + pattern + ')$', flags.replace('g', '')).test(seg); } catch { ok = false; }
                    (ok ? good : bad).push({ i, seg });
                });
            } else {
                const hits = [...text.matchAll(strict)];
                if (hits.length) hits.forEach(h => { cand++; good.push({ i, seg: h[0] }); });
                else bad.push({ i, seg: '', note: t('noAnchor') });
            }
        });

        /* 用正常樣本當模板，對變形候選做結構比對 */
        const tpl = good.length ? fingerprint(good[0].seg) : null;

        let html = '';
        html += `<div class="qrpick-capstat">`
            + `${esc(t('deformStat')(cand, bad.length, good.length))}`
            + `<span class="qrpick-mode">${mode || 'strict'}</span></div>`;

        if (bad.length) {
            html += `<div class="qrpick-caplist">`;
            bad.slice(0, 20).forEach(({ i, seg, note }) => {
                let issues = [];
                if (tpl && seg) issues = compareFP(tpl, fingerprint(seg));
                const why = note || issues.join('、') || '不符';
                html += `<div class="qrpick-caprow bad">`
                    + `<span class="qrpick-capidx">#${i}</span>`
                    + `<span class="qrpick-capwhy">${esc(why)}</span>`
                    + `<span class="qrpick-capsnip">${esc(seg.slice(0, 100))}</span></div>`;
            });
            html += '</div>';
            if (bad.length > 20) html += `<div class="qrpick-dim">… +${bad.length - 20}</div>`;
        } else if (good.length) {
            html += `<div class="qrpick-ok">✓ ${esc(t('deformNone'))}</div>`;
        } else {
            const corr = collectCorrection();
            if (corr.length) {
                html += `<div class="qrpick-ok">✓ ${esc(t('foundCorr')(corr.length))}</div>`;
                html += `<div class="qrpick-hint">${esc(t('hintCorr'))}</div>`;
            } else {
                html += `<div class="qrpick-dim">${esc(t('capNoMatch'))}</div>`;
                html += `<div class="qrpick-hint">${esc(t('hintCorr'))}</div>`;
            }
        }

        lastBad = bad;

        if (good.length) {
            const g0 = good[0];
            html += `<div class="qrpick-capsample"><div class="qrpick-caphit">#${g0.i} ${esc(t('capSample'))}</div>`
                + `<pre class="qrpick-capm0">${esc(g0.seg.slice(0, 400))}</pre></div>`;
        }

        out.innerHTML = html;
    };

    const curChatNow = getContext()?.chatId ?? null;
    if (!repairJob.running && repairJob.pending.length && repairJob.chatId && curChatNow && repairJob.chatId !== curChatNow) {
        repairJob.pending = [];
    }

    if (groups[0].items.length) {
        if (sel.cregex < 0) sel.cregex = 0;
        show('cregex', sel.cregex);
        runCapture();
    }
    if (repairJob.running || repairJob.pending.length) {
        renderJobProgress();
    }



    $('qrpick-lock')?.addEventListener('click', ev => {
        ev.preventDefault();
        const g = groups[0];
        if (sel.cregex < 0 || !g.items[sel.cregex]) { window.toastr?.warning?.(t('lockNone')); return; }
        const it = g.items[sel.cregex];
        const id = it.id || it.scriptName || '';
        const cur = storeGet(lockKey()) || '';
        const btn = ev.currentTarget;
        if (cur === id) {
            storeDel(lockKey());
            btn.classList.remove('active');
            btn.textContent = '🔓 ' + t('lock');
            window.toastr?.info?.(t('unlock'));
        } else {
            storeSet(lockKey(), id);
            btn.classList.add('active');
            btn.textContent = '🔒 ' + t('lockedOn');
            window.toastr?.success?.(t('lockedOn') + ': ' + (it.scriptName || it.id));
        }
    });

    $('qrpick-wblock')?.addEventListener('click', ev => {
        ev.preventDefault();
        if (sel.wb < 0 || !wbEntries[sel.wb]) { window.toastr?.warning?.(t('lockNone')); return; }
        const uid = String(wbEntries[sel.wb].uid);
        const k = lockKey() + '::wb';
        const cur = storeGet(k) || '';
        const btn = ev.currentTarget;
        if (cur === uid) {
            storeDel(k);
            btn.classList.remove('active');
            btn.textContent = '🔓 ' + t('lock');
            window.toastr?.info?.(t('unlock'));
        } else {
            storeSet(k, uid);
            btn.classList.add('active');
            btn.textContent = '🔒 ' + t('lockedOn');
            window.toastr?.success?.(t('lockedOn') + ': ' + (wbEntries[sel.wb].comment || wbEntries[sel.wb].key?.[0] || uid));
        }
    });

    $('qrpick-mark')?.addEventListener('click', markDeformed);
    $('qrpick-fix')?.addEventListener('click', fixCorrection);
    $('qrpick-capout')?.addEventListener('click', ev => {
        const t2 = ev.target;
        if (t2 && t2.id === 'qrpick-applyfix') applyFix();
        if (t2 && t2.id === 'qrpick-dropfix') {
            repairJob.pending = [];
            repairJob.dismissedFloat = true;
            updateFloatingBadge();
            runCapture();
        }
    });

    panel.querySelector('.qrpick-list').addEventListener('click', ev => {
        const ck = ev.target.closest('.qrpick-wbck');
        if (ck && storeGet('qrpick_wbref') === 'some') {
            ev.stopPropagation();
            const i = Number(ck.dataset.i);
            if (ck.checked) wbPicked.add(i); else wbPicked.delete(i);
            saveWbPicked();
            return;
        }
        const el = ev.target.closest('.qrpick-item');
        if (!el) return;
        const gid = el.dataset.g;
        const idx = Number(el.dataset.i);
        const g = groups.find(x => x.id === gid);

        const curRegexLock = storeGet(lockKey()) || '';
        if (gid === 'cregex' && curRegexLock) {
            const curId = g.items[sel.cregex] ? (g.items[sel.cregex].id || g.items[sel.cregex].scriptName || '') : '';
            if (curId === curRegexLock) {
                const targetId = g.items[idx] ? (g.items[idx].id || g.items[idx].scriptName || '') : '';
                if (targetId !== curRegexLock) {
                    window.toastr?.warning?.(t('lockBlocked'));
                }
                return;   /* 鎖定中：既不切換也不取消 */
            }
        }

        sel[gid] = sel[gid] === idx ? -1 : idx;
        if (gid === 'wb') {
            const wbLocked = storeGet(lockKey() + '::wb') || '';
            if (wbLocked) {
                const cur = wbEntries[sel.wb] ? String(wbEntries[sel.wb].uid) : '';
                const target = wbEntries[idx] ? String(wbEntries[idx].uid) : '';
                if (cur === wbLocked && target !== wbLocked) {
                    window.toastr?.warning?.(t('lockBlocked'));
                    return;
                }
            }
            renderWb();
        } else {
            panel.querySelectorAll(`.qrpick-item[data-g="${gid}"]`).forEach(node => {
                const i = Number(node.dataset.i);
                const on = sel[gid] === i;
                node.classList.toggle('on-regex', on);
                const label = g.items[i].scriptName || g.items[i].id;
                node.textContent = `${on ? '●' : '○'} ${label}`;
            });
        }
        if (sel[gid] >= 0) show(gid, sel[gid]);
        if (gid === 'cregex' && !repairJob.running && !repairJob.pending.length) runCapture();
    });

    if (groups[0].items.length === 0 && groups[1].items.length) show('wb', sel.wb);

    const readCfg = () => ({
        base: normalizeBaseUrl($('qrpick-base')?.value || ''),
        model: ($('qrpick-model')?.value || '').trim(),
        key: ($('qrpick-key')?.value || '').trim(),
    });
    const saveCfg = () => {
        cfgSave(readCfg());
        if ($('qrpick-mem')) {
            const val = $('qrpick-mem').value;
            storeSet('qrpick_mem_name', val);
            storeSet('qrpick_mem_is_db', isDbPattern(val) || memIsDb ? '1' : '');
        }
        if ($('qrpick-mem-mask')) storeSet('qrpick_hide_mem', $('qrpick-mem-mask').checked ? '1' : '');
        if ($('qrpick-scope')) storeSet('qrpick_scope', $('qrpick-scope').value.trim());
        if ($('qrpick-ctx-orig')) storeSet('qrpick_ctx_orig', $('qrpick-ctx-orig').checked ? '1' : '');
    };
    const say = msg => { if (statusEl) statusEl.textContent = msg; };

    ['qrpick-base', 'qrpick-model', 'qrpick-key'].forEach(id => {
        const el = $(id);
        if (!el) return;
        el.addEventListener('input', saveCfg);
        el.addEventListener('change', saveCfg);
        el.addEventListener('keydown', e => e.stopPropagation());
    });

    const callApi = async messages => {
        const c = readCfg();
        return await apiChatCompletion(c, messages, {
            onRetry: (attempt, maxRetry) => say(t('retrying')(attempt, maxRetry)),
        });
    };

    const openModelList = (filterText = '') => {
        const dl = $('qrpick-modellist');
        if (!dl || !dl.children.length) return;
        const cur = ($('qrpick-model')?.value || '').trim();
        const q = filterText.trim().toLowerCase();
        let vis = 0;
        let activeEl = null;
        [...dl.children].forEach(el => {
            const m = el.dataset.m || '';
            const show = !q || m.toLowerCase().includes(q);
            el.style.display = show ? '' : 'none';
            const isCur = m === cur;
            el.classList.toggle('active', isCur);
            if (isCur && show) activeEl = el;
            if (show) vis++;
        });
        dl.style.display = vis ? 'block' : 'none';
        if (vis) {
            requestAnimationFrame(() => {
                if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
                dl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            });
        }
    };

    $('qrpick-fetchmodels')?.addEventListener('click', async () => {
        const c = readCfg();
        if (!c.base) { window.toastr?.warning?.(t('needCfg')); return; }
        say(t('fetching'));
        try {
            const arr = await apiFetchModels(c);
            storeSet('qrpick_models_list', JSON.stringify(arr));
            const toggleBtn = $('qrpick-model-toggle');
            if (toggleBtn) toggleBtn.style.display = arr.length ? '' : 'none';
            if (arr.length && !readCfg().model) {
                $('qrpick-model').value = arr[0];
            }
            const dl = $('qrpick-modellist');
            if (dl) {
                const cur = ($('qrpick-model')?.value || '').trim();
                dl.innerHTML = arr.map(m => `<div class="qrpick-modelopt${m === cur ? ' active' : ''}" data-m="${esc(m)}">${esc(m)}</div>`).join('');
            }
            saveCfg();
            if (arr.length) openModelList('');
            else if (dl) dl.style.display = 'none';
            say(t('modelsOk')(arr.length));
            window.toastr?.success?.(t('modelsOk')(arr.length));
        } catch (e) {
            say(t('modelsFail') + e.message);
            window.toastr?.error?.(t('modelsFail') + e.message);
        }
    });

    $('qrpick-model-toggle')?.addEventListener('click', ev => {
        ev.stopPropagation();
        const dl = $('qrpick-modellist');
        if (!dl || !dl.children.length) return;
        if (dl.style.display === 'block') dl.style.display = 'none';
        else openModelList('');
    });

    $('qrpick-model')?.addEventListener('focus', () => {
        openModelList('');
    });
    $('qrpick-model')?.addEventListener('click', () => {
        openModelList('');
    });
    $('qrpick-model')?.addEventListener('input', () => {
        openModelList($('qrpick-model')?.value || '');
    });

    $('qrpick-modellist')?.addEventListener('click', ev => {
        const opt = ev.target.closest('.qrpick-modelopt');
        if (!opt) return;
        const inp = $('qrpick-model');
        if (inp) inp.value = opt.dataset.m;
        $('qrpick-modellist').style.display = 'none';
        saveCfg();
    });

    settingsEl?.addEventListener('click', ev => {
        const dl = $('qrpick-modellist');
        if (!dl || dl.style.display === 'none') return;
        if (ev.target.closest('#qrpick-model, #qrpick-model-toggle, #qrpick-fetchmodels, #qrpick-modellist')) return;
        dl.style.display = 'none';
    });

    $('qrpick-test').addEventListener('click', async () => {
        cfgSave(readCfg());
        say(t('testing'));
        try {
            const r = await callApi([{ role: 'user', content: 'ping' }]);
            say(t('ok') + r.slice(0, 40));
            toast?.success?.(t('connOk'));
        } catch (e) {
            say(t('fail') + e.message);
            toast?.error?.(t('connFail') + e.message);
        }
    });


    const close = async () => {
        saveCfg();
        detachJobListener?.();
        try { dlg.close(); } catch { /* ignore */ }
        dlg.remove();
        updateFloatingBadge();
    };

    $('qrpick-x').addEventListener('click', () => close(false));
    dlg.addEventListener('click', ev => { if (ev.target === dlg) close(false); });
    dlg.addEventListener('cancel', ev => { ev.preventDefault(); close(false); });
}

/* ── button ───────────────────────────────────── */
function addButton() {
    if (document.getElementById('qrpick-btn')) return;
    const btn = document.createElement('div');
    btn.id = 'qrpick-btn';
    btn.className = 'mes_button interactable';
    btn.title = I18N[lang]?.title || '重生狀態欄';
    btn.textContent = '✨';
    btn.addEventListener('click', ev => {
        ev.preventDefault();
        ev.stopPropagation();
        openPanel().catch(e => {
            console.error('[qrpick] openPanel failed', e);
            window.toastr?.error?.(t('openFail') + e.message);
        });
    });

    const anchor = document.getElementById('rightSendForm') || document.getElementById('leftSendForm') || document.getElementById('send_form');
    if (anchor) anchor.prepend(btn);
    else setTimeout(addButton, 800);
}

jQuery(() => {
    addButton();
    console.log('[qrpick] extension loaded');
});
