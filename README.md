## Запуск в VS Code

### Требования
- Node.js 18+ (проверь: `node -v`)
- npm 9+ (проверь: `npm -v`)

### Шаги
```bash
# 1. Установи зависимости
npm install

# 2. Запусти дев-сервер
npm start

# Браузер откроется автоматически на http://localhost:3000
```

---

## Как подключить бэкенд (пайплайн анализа)

### Шаг 1 — Что должен уметь бэк

Фронтенд ожидает три эндпоинта:

#### POST /analyses
Запуск анализа сайта.
```
Тело запроса:  { "url": "https://example.com" }
Ответ:         { "analysis_id": "uuid", "status": "pending" }
```

#### GET /analyses/{analysis_id}
Получить результат анализа.
```
Ответ: {
  "status": "completed",
  "screenshot_url": "https://...",
  "report_items": [
    {
      "category": "typography",
      "severity": "critical",
      "description": "...",
      "recommendation": "...",
      "bounding_box": { "x": 100, "y": 200, "w": 300, "h": 50 }
    }
  ]
}
```

#### POST /chat
Ответ ИИ-ассистента потоком (chunked transfer / SSE).
```
Тело запроса: {
  "analysis_id": "uuid",
  "message": "Что значит критичная ошибка в типографике?",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
Ответ: text/plain; chunked — стрим текста по чанкам
```

### Шаг 2 — CORS на бэке (FastAPI пример)
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Описание ключевых функций

| Файл | Функция | Что делает |
|------|---------|------------|
| `analyzerApi.js` | `startAnalysis(url)` | POST /analyses — запускает конвейер анализа |
| `analyzerApi.js` | `sendChatMessage(...)` | POST /chat — отправляет сообщение, возвращает ReadableStream |
| `useChat.js` | `sendMessage(text)` | Добавляет сообщение в историю, читает поток ответа чанками |
| `useChat.js` | `updateMessage(id, chunk)` | Дописывает чанк к последнему сообщению ассистента |
| `ChatInput.jsx` | `handleSend()` | Отправляет текст из поля в `useChat.sendMessage` |
| `ChatInput.jsx` | `handleChange()` | Авторазмер textarea + определение URL |
| `App.jsx` | `handleSend(text)` | Создаёт запись в истории сессий при первом сообщении |
