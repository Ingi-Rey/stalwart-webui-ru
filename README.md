<p align="center">
    <a href="https://stalw.art">
    <img src="./img/logo-red.svg" height="150">
    </a>
</p>

<h3 align="center">
  Русская локализация WebUI для Stalwart 🛡️
</h3>

<p align="center">
  Форк <a href="https://github.com/stalwartlabs/webui">stalwartlabs/webui</a> · основан на версии <b>2.3.1</b> (Stalwart 1.3.x)
</p>

---

## Что это

Русский перевод веб-интерфейса администрирования [Stalwart Mail Server](https://stalw.art). Оригинальный WebUI — schema-driven SPA: после входа панель запрашивает JSON-схему у сервера (`/api/schema`) и по ней строит все формы, списки, меню и разделы. В оригинале перевод есть только для строк самого WebUI (`src/i18n/en.json`), а названия разделов меню, заголовки страниц и описания полей приходят с сервера на английском.

## Что переведено

- **Интерфейс WebUI** — все строки `src/i18n/en.json` (кнопки, подсказки, диалоги, ошибки, меню, страницы).
- **Схема сервера** (`/api/schema`) — названия разделов и пунктов левого меню, заголовки страниц, названия и описания полей форм, подписи перечислений, заголовки списков и колонок.
  - Добавлен словарь `src/i18n/schema.ru.json` (≈8200 строк) и слой локализации `src/i18n/schema.ts` (`localizeSchema()` / `trSchema()`).
  - Переводятся только отображаемые строки (`title`, `label`, `description`, `subtitle`, `placeholder`, `explanation`, `singularName`, `pluralName`) и названия пунктов меню в `layouts`. Идентификаторы (`viewName`, `type`, `layout.name`, имена полей) не изменяются — маршрутизация и логика работают как в оригинале.
- В `index.html` сняты `translate="no"` и `meta name="google" content="notranslate"` — браузерный перевод (если понадобится) теперь работает для оставшихся английских строк.

**Язык** берётся из настроек учётной записи: `Account → Locale → Russian (Russia)` (`ru-RU`). Отдельного переключателя в WebUI нет — так же, как в оригинале.

**Что остаётся на английском намеренно:**

- Страница входа (`/login`) — генерируется самим сервером Stalwart, а не WebUI.
- Технические значения, имена DNS-провайдеров, протоколов и алгоритмов (Sieve, CalDAV, DKIM, AES-256-GCM, IANA-часовые пояса и т.п.).

## Установка

### Вариант 1. Готовый архив из релиза (рекомендуется)

1. Скачайте `webui.zip` из [последнего релиза](../../releases/latest).
2. Укажите URL архива в настройках WebUI вашего Stalwart.

   **Через админку:** `Settings → Web Applications` (объект `Application`) → поле **Resource URL**:

   ```
   https://github.com/Ingi-Rey/stalwart-webui-ru/releases/latest/download/webui.zip
   ```

   **Через JMAP API** (подставьте свой логин/пароль и ID объекта `Application`, его видно в админке или через `x:Application/get`):

   ```bash
   curl -u admin@example.com:ПАРОЛЬ https://mail.example.com/jmap/ \
     -H 'Content-Type: application/json' -d '{
       "using": ["urn:ietf:params:jmap:core", "urn:stalwart:jmap"],
       "methodCalls": [["x:Application/set", {
         "accountId": "d333333",
         "update": { "ИД_ОБЪЕКТА": {
           "resourceUrl": "https://github.com/Ingi-Rey/stalwart-webui-ru/releases/latest/download/webui.zip",
           "autoUpdateInterval": 315360000000
         } }
       }, "0"]]
     }'
   ```

3. Перезапустите Stalwart (`docker restart stalwart`) — при старте он скачает и распакует архив. У сервера должен быть доступ в интернет к `github.com`.
4. Войдите в админку, проверьте `Account → Locale → Russian (Russia)` и перезагрузите страницу (Ctrl+F5).

> `autoUpdateInterval` — интервал автообновления кэша WebUI в миллисекундах (по умолчанию 90 дней). URL с `latest` автоматически подтянет новый релиз форка; чтобы зафиксировать версию, укажите URL конкретного тега: `.../releases/download/v2.3.1-ru.1/webui.zip`.

### Вариант 2. Сборка из исходников

```bash
git clone https://github.com/Ingi-Rey/stalwart-webui-ru.git
cd stalwart-webui-ru
npm ci
npm run build
cd dist && zip -r ../webui.zip .
```

Готовый `webui.zip` разместите на любом HTTPS-сервере и пропишите его URL в `resourceUrl` (см. выше).

## Обновление при выходе новой версии upstream

```bash
git remote add upstream https://github.com/stalwartlabs/webui.git   # один раз
git fetch upstream
git merge upstream/main
```

После мержа:

- проверьте новые ключи в `src/i18n/en.json` и добавьте переводы в `src/i18n/ru.json`;
- переведите новые строки схемы в `src/i18n/schema.ru.json` (ключи — исходные английские строки);
- `npm run typecheck && npm run build`, затем новый релиз с тегом вида `v2.3.1-ru.1`.

## Разработка

Требования: Node.js 18+ и работающий Stalwart для JMAP-запросов.

```bash
npm install
npm run dev        # дев-сервер Vite
npm run typecheck  # проверка типов
npm run lint       # eslint
npm run build      # production-сборка в dist/
npm run preview    # предпросмотр production-сборки
```

Переменные окружения Vite (`.env.development`):

| Переменная | Назначение |
|---|---|
| `VITE_API_BASE_URL` | URL сервера Stalwart для запросов в режиме разработки. В production-сборке запросы идут относительно текущего origin. |
| `VITE_ACCESS_TOKEN` | Если задан — пропускает OAuth и использует этот токен для всех запросов. Удобно для локальной разработки. |
| `VITE_OAUTH_SCOPES` | Дополнительные OAuth-скоупы (необязательно). |

OAuth client ID задаётся не при сборке, а читается в рантайме из `<meta name="oauth-client-id">` в `index.html` (сервер подставляет его при отдаче страницы).

## Изменения относительно upstream

| Файл | Назначение |
|---|---|
| `src/i18n/ru.json` | Русский перевод строк WebUI |
| `src/i18n/index.ts` | Подключение `ru` в i18next |
| `src/i18n/schema.ru.json` | Словарь перевода строк схемы Stalwart |
| `src/i18n/schema.ts` | `localizeSchema()` и `trSchema()` |
| `src/services/jmap/client.ts` | `fetchSchema()` прогоняет схему через `localizeSchema()` |
| `src/components/layout/Sidebar.tsx`, `TopBar.tsx`, `src/pages/AdminPanel.tsx` | Перевод отображаемых названий разделов (`layout.name`) без изменения идентификаторов |
| `index.html` | Снят запрет на браузерный перевод |

## Лицензия

Как и оригинальный `stalwartlabs/webui`, проект распространяется под двойной лицензией **GNU Affero General Public License v3.0** (AGPL-3.0) и **Stalwart Enterprise License 3.0 (SELv3)**:

- [AGPL-3.0](./LICENSES/AGPL-3.0-only.txt) — свободная лицензия; изменённые версии должны распространяться под той же лицензией.
- [SELv3](https://stalw.art/legal/license) — проприетарная лицензия для коммерческого использования.

Каждый файл содержит уведомление о лицензии в заголовке (REUSE guidelines). Полные тексты — в каталоге [LICENSES](./LICENSES/). Изменения этого форка открыты в этом репозитории.

## Copyright

Copyright (C) 2024, Stalwart Labs

Перевод и доработки — участники этого форка. Stalwart Labs не несёт ответственности за данный форк.
