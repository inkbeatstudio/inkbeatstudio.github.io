# inkbeatstudio.github.io

Офіційний сайт InkBeat: музика, дискографія, контакти, сторінка застосунку InkBeat та безкоштовні онлайн-інструменти для звуку.

Адреса: https://inkbeatstudio.github.io/

## Сторінки

| Сторінка | Файл |
|---|---|
| Головна | `index.html` |
| Застосунок InkBeat | `pages/app.html` |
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
- `css/style.css` — спільні стилі, `css/app.css` — сторінка застосунку.
- `public/app/` — знімки екрана застосунку (`*-uk.webp`, `*-en.webp`) і картинка для соцмереж `og-app.jpg`.

## Завантаження застосунку

Кнопки ведуть на останній реліз репозиторію `inkbeatstudio/InkBeat_studio`:

- `InkBeat-Setup-Windows.exe`
- `InkBeat-Setup-Windows-Full.exe` (без інтернету)
- `InkBeat-macOS.zip`
- `InkBeat-Setup-Linux.run`

Після нового релізу на сайті нічого міняти не треба: посилання `releases/latest` і номер версії оновлюються самі.

## Оновлення знімків екрана

Покладіть нові файли з тими самими назвами в `public/app/`: `editor`, `home`, `pianoroll`, `browser`, `slicer`, `arranger`, `harmony`, `mixer`, `mastering`, `settings`, `wizard` — кожен у двох мовах (`-uk.webp` і `-en.webp`).
