// src/api/analyzerApi.js
//
// Слой связи фронтенда с бэкендом (server.py).

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const USE_MOCK  = process.env.REACT_APP_MOCK !== 'false';

// ── Утилита: добавить JWT-заголовок если он есть ────────────────────────────
function authHeaders(extra = {}) {
  const token = localStorage.getItem('ui_analyzer_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Ошибка сервера: ${res.status}`);
  }
  return res.json();
}


// ══════════════════════════════════════════════════════════════════════════════
// АУТЕНТИФИКАЦИЯ
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Регистрация.
 * Бэк: POST /auth/register { login, password }
 * Ответ: { access_token, user_id, login }
 */
export async function register(login, password) {
  if (USE_MOCK) {
    await delay(600);
    const token = 'mock_token_' + Date.now();
    localStorage.setItem('ui_analyzer_token', token);
    return { access_token: token, user_id: 'mock_user', login };
  }
  const data = await handleResponse(await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, password }),
  }));
  localStorage.setItem('ui_analyzer_token', data.access_token);
  return data;
}

/**
 * Вход.
 * Бэк: POST /auth/login { login, password }
 */
export async function login(loginStr, password) {
  if (USE_MOCK) {
    await delay(500);
    const token = 'mock_token_' + Date.now();
    localStorage.setItem('ui_analyzer_token', token);
    return { access_token: token, user_id: 'mock_user', login: loginStr };
  }
  const data = await handleResponse(await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: loginStr, password }),
  }));
  localStorage.setItem('ui_analyzer_token', data.access_token);
  return data;
}

/** Выход — просто удаляем токен. */
export function logout() {
  localStorage.removeItem('ui_analyzer_token');
}

/**
 * Профиль текущего пользователя.
 * Бэк: GET /users/me (Authorization: Bearer ...)
 */
export async function getMe() {
  if (USE_MOCK) return { user_id: 'mock', login: 'user@demo.ru', tokens: 200 };
  return handleResponse(await fetch(`${BASE_URL}/users/me`, { headers: authHeaders() }));
}


// ══════════════════════════════════════════════════════════════════════════════
// АНАЛИЗ
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Запустить анализ по URL.
 * Бэк: POST /analyses { url }
 * Ответ: { analysis_id, status }
 */
export async function startAnalysis(url) {
  if (USE_MOCK) {
    await delay(300);
    return { analysis_id: 'mock_analysis_' + Date.now(), status: 'processing' };
  }
  return handleResponse(await fetch(`${BASE_URL}/analyses`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ url }),
  }));
}

/**
 * Запустить анализ по загруженному скриншоту.
 * Бэк: POST /analyses/screenshot (multipart/form-data)
 */
export async function startAnalysisFromFile(file) {
  if (USE_MOCK) {
    await delay(300);
    return { analysis_id: 'mock_analysis_' + Date.now(), status: 'processing' };
  }
  const form = new FormData();
  form.append('file', file);
  const token = localStorage.getItem('ui_analyzer_token');
  return handleResponse(await fetch(`${BASE_URL}/analyses/screenshot`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  }));
}

/**
 * Получить результат анализа.
 * Бэк: GET /analyses/{id}
 * Ответ: { analysis_id, status, result, error }
 */
export async function getAnalysis(analysisId) {
  if (USE_MOCK) {
    // Симулируем задержку обработки (12 сек)
    await delay(12000);
    return { analysis_id: analysisId, status: 'completed', result: MOCK_REPORT };
  }
  return handleResponse(await fetch(`${BASE_URL}/analyses/${analysisId}`, {
    headers: authHeaders(),
  }));
}

/**
 * Polling: ждём пока analysis.status станет completed или failed.
 */
export async function waitForAnalysis(analysisId, onProgress) {
  const MAX_WAIT = 120_000;
  const INTERVAL = 2_000;
  const start = Date.now();

  while (Date.now() - start < MAX_WAIT) {
    const data = await handleResponse(
      await fetch(`${BASE_URL}/analyses/${analysisId}`, { headers: authHeaders() })
    );
    onProgress?.(data.status);

    if (data.status === 'completed') return data;
    if (data.status === 'failed')    throw new Error(data.error || 'Анализ завершился с ошибкой');

    await delay(INTERVAL);
  }
  throw new Error('Превышено время ожидания анализа (2 мин)');
}

/**
 * История анализов пользователя.
 * Бэк: GET /analyses
 */
export async function listAnalyses() {
  if (USE_MOCK) return [];
  return handleResponse(await fetch(`${BASE_URL}/analyses`, { headers: authHeaders() }));
}


export async function sendChatMessage(analysisId, message, history) {
  const res = await fetch(`${BASE_URL}/chat`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ analysis_id: analysisId, message, history }),
  });
  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.detail || `Ошибка чата: ${res.status}`);
  }
  return res.body.getReader();
}

/**
 * Мок-ответ ассистента (без бэка).
 * Используется когда REACT_APP_MOCK=true.
 */
export async function mockChatMessage(message) {
  const URL_REGEX = /^https?:\/\/.+\..+/i;
  const isUrl     = URL_REGEX.test(message.trim().split('\n')[0]);

  if (isUrl) {
    await delay(15000);  // имитируем 12 сек работы пайплайна
    return MOCK_REPORT_TEXT;
  }
  await delay(700);
  return MOCK_REPORT_TEXT;
}


// ══════════════════════════════════════════════════════════════════════════════
// Утилиты
// ══════════════════════════════════════════════════════════════════════════════

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }


// ══════════════════════════════════════════════════════════════════════════════
// Мок-данные (используются только при REACT_APP_MOCK=true)
// ══════════════════════════════════════════════════════════════════════════════

const MOCK_REPORT_TEXT = `🚨 **КРИТИЧЕСКИЕ ПРОБЛЕМЫ**

**1. Цветовой хаос (более 20 цветов)**
На странице обнаружено 23 уникальных цвета. Голубой фон, жёлтый логотип, разноцветные иконки и красные номера телефонов создают визуальный шум — у пользователя нет точки фокуса.

**2. Мелкие кликабельные элементы**
Иконки категорий имеют кликабельную зону 28×28px при минимально допустимом значении 44×44px по стандарту WCAG 2.5.5.

**3. Низкая контрастность (8 элементов)**
Серый текст адреса и подписей под иконками имеет контраст 2.8:1 — значительно ниже нормы 4.5:1 (WCAG AA). Особенно критично: контакты — контраст 2.8, подписи категорий — 3.1.

**4. Отсутствие визуальной иерархии**
Логотип, телефонные номера и навигация расположены в одной зоне без чёткого приоритета. Пользователь не понимает, на чём сфокусироваться первым.

---

📋 **ПРОБЛЕМЫ С ИЕРАРХИЕЙ**

Навигационное меню содержит 9 категорий в одну строку без группировки. Элементы не разделены на смысловые блоки: нет разделения на «основные услуги» и «дополнительные». Заголовок H1 отсутствует — поисковые системы и скринридеры не могут определить главную тему страницы.

---

✅ **РЕКОМЕНДАЦИИ**

• **Приоритет 1 (критично)**

Сократить палитру до 3–4 фирменных цветов. Увеличить кликабельные зоны иконок до 44×44px. Повысить контраст текста до минимум 4.5:1

• **Приоритет 2 (важно)**

Добавить заголовок H1 с главным ценностным предложением. Разбить 9 категорий на 2–3 смысловых группы с разделителями. Выделить блок контактов визуально — рамкой или фоном

• **Приоритет 3 (рекомендации)**

Выровнять логотип и контакты по единой сетке 8px. Добавить hover-состояния для иконок категорий

⏱ **Примерное время на исправление: 6–10 часов** (дизайнер + верстальщик)`;

const MOCK_REPORT = {
  url:            'https://example.com',
  status:         'completed',
  violations_count: { critical: 3, warning: 1, info: 1 },
  violations: [
    { type: 'missing_headings', severity: 'critical', description: 'Нет заголовков H1', recommendation: 'Добавьте H1' },
    { type: 'missing_cta',      severity: 'critical', description: 'Нет кнопок/ссылок', recommendation: 'Добавьте CTA-кнопку' },
    { type: 'low_contrast',     severity: 'critical', description: '75% текста — низкий контраст', recommendation: 'Повысьте контраст до 4.5:1' },
    { type: 'too_many_colors',  severity: 'warning',  description: '58 цветов в палитре', recommendation: 'Сократите до 5–7 цветов' },
  ],
  recommendations: {
    priority_1_critical:    ['Добавьте H1', 'Повысьте контрастность', 'Создайте CTA-кнопки'],
    priority_2_important:   ['Сократите палитру до 5–7 цветов'],
    priority_3_recommended: ['Выделите заголовки размером и цветом'],
  }
};
