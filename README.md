# inkbeatstudio.github.io

Офіційний сайт InkBeat: музика, дискографія, контакти, сторінки застосунків (InkBeat, InkBeat Dub Studio, InkBeat Promo Studio) та безкоштовні онлайн-інструменти для звуку.

Адреса: https://inkbeatstudio.github.io/

## Сторінки

| Сторінка | Файл |
|---|---|
| Головна | `index.html` |
| Усі застосунки (каталог) | `pages/apps.html` |
| Застосунок InkBeat | `pages/app.html` |
| InkBeat Dub Studio | `pages/dub-studio.html` |
| InkBeat Promo Studio | `pages/promo-studio.html` |
| Про мене | `pages/about.html` |
| Дискографія | `pages/discography.html` |
| Контакти | `pages/contact.html` |
| Онлайн-інструменти | `pages/master/index.html` |
| Мастеринг, шумоприбирання, Vocal Split, мультитрек, Equalizer Video, відео → аудіо | `pages/master/*.html` |
| Аналіз треку → MIDI | `pages/analyzer/index.html` |

## Як влаштовано

- Статичний сайт для GitHub Pages: HTML, CSS і JavaScript без збірки.
- `js/main.js` — переклади UA/EN, меню, анімації, релізи з SoundCloud.
- `js/inkbeat-app.js` — посилання на завантаження застосунку (система визначається автоматично), номер останньої версії з GitHub Releases, знімки екрана потрібною мовою, блок-реклама застосунку на сторінках інструментів.
- `js/app-page.js` — тексти сторінки застосунку українською та англійською.
- `js/app-release.js` — версії, кнопки завантаження й знімки екрана для Dub Studio і Promo Studio (дані з GitHub Releases).
- `js/dub-page.js`, `js/promo-page.js`, `js/apps-page.js` — тексти цих сторінок українською та англійською.
- `css/style.css` — спільні стилі, `css/app.css` — сторінки застосунків, `css/apps.css` — каталог, Dub Studio, Promo Studio й блок «Інші застосунки».
- `public/app/` — знімки екрана застосунку (`*-uk.webp`, `*-en.webp`) і картинка для соцмереж `og-app.jpg`.
- `public/dub/` — знімки екрана Dub Studio (`*-uk.webp`, `*-en.webp`) і `og-dub.jpg`.
- `public/promo/` — обкладинка `cover.webp` і `og-promo.jpg` для Promo Studio.
- `public/apps/` — іконки трьох застосунків і `og-apps.jpg`.

## Завантаження застосунку

Кнопки ведуть на останній реліз репозиторію `inkbeatstudio/InkBeat_studio`:

- `InkBeat-Setup-Windows.exe`
- `InkBeat-Setup-Windows-Full.exe` (без інтернету)
- `InkBeat-macOS.zip`
- `InkBeat-Setup-Linux.run`

Після нового релізу на сайті нічого міняти не треба: посилання `releases/latest` і номер версії оновлюються самі.

## Оновлення знімків екрана

Покладіть нові файли з тими самими назвами в `public/app/`: `editor`, `home`, `pianoroll`, `browser`, `slicer`, `arranger`, `harmony`, `mixer`, `mastering`, `settings`, `wizard` — кожен у двох мовах (`-uk.webp` і `-en.webp`).

## Dub Studio і Promo Studio

Посилання на завантаження й номер версії беруться з останнього релізу на GitHub (`js/app-release.js`):

- Dub Studio — `inkbeatstudio/inkbeat-dub-studio`: Windows (`.exe`), macOS (`-mac-arm64.dmg`, `-mac-x64.dmg`), Linux (`.AppImage`, `.deb`), Android (`.apk`).
- Promo Studio — `inkbeatstudio/inkbeat-promo-studio`: Windows (`Setup-….exe`, `Portable-….zip`), Android (`.apk`). Поки релізу немає, на кнопках написано «Скоро».

Після нового релізу на сайті нічого міняти не треба. Для Dub Studio в `js/app-release.js` є запасний номер версії (`fallback`) — його варто оновлювати, щоб кнопки працювали, навіть коли GitHub не відповідає.

Знімки екрана Dub Studio лежать у `public/dub/` (`dubbing`, `analysis`, `script`, `subtitles`, `timeline`, `mixer`, `qc`, `actions`, `export`, `phone`) у двох мовах: `-uk.webp` і `-en.webp`. Для Promo Studio знімки можна покласти в `public/promo/` з такими самими назвами.
