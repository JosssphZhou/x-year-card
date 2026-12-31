<p align="center">
  <a href="docs/images/card-en.png"><img src="docs/images/year-card-hero.gif" width="100%" alt="X Year Card turns your avatar and stats into an animated foil trading card."></a>
</p>

<h3 align="center">Copy this prompt and send it to your coding agent</h3>

```text
Make my X Year Card in English using https://github.com/JosssphZhou/x-year-card and the attached avatar and X Analytics screenshot.
```

<p align="center"><sub>Attach your avatar first. You can preview the artwork before adding any stats.</sub></p>

<!-- badges:start -->
<p align="center">
  <a href="https://github.com/JosssphZhou/x-year-card/stargazers"><img src="https://img.shields.io/github/stars/JosssphZhou/x-year-card" alt="GitHub stars"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22.18%2B-43853d" alt="Node.js 22.18+"></a>
  <img src="https://img.shields.io/badge/export-PNG%20%7C%20GIF%20%7C%20MP4-434952" alt="PNG, GIF, MP4">
  <img src="https://img.shields.io/badge/video-120%20fps-blue" alt="120 fps">
</p>
<!-- badges:end -->

<p align="center">
  English | <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <strong>If you like your card, give X Year Card a ★ on GitHub.</strong>
</p>

## What X Year Card is

X Year Card turns your X avatar and a year or a few months of activity into a collectible card. Your image editor draws the character. The local renderer adds the titanium X, pixel lettering, and seven metrics. Change the numbers or switch languages without generating the portrait again.

<p align="center">
  <img src="docs/images/card-en.png" width="280" alt="Nova’s sample card with fictional stats">
</p>

## Why X Year Card

<p align="center">
  <img src="docs/images/step-1.png" width="32%" alt="Avatar">
  <img src="docs/images/step-2.png" width="32%" alt="Portrait">
  <img src="docs/images/step-3.png" width="32%" alt="Card">
</p>

- **Keep your look.** The [portrait prompt](skills/x-year-card/portrait.md) tells your agent to keep details like glasses, hair, and accessories. You can also bring your own transparent PNG.
- **Choose the period.** Show a single month, a quarter, or the full year. The dates and month markers follow your selection.
- **Make the foil move.** Export a still or an eight-second loop with moving highlights and separate depth for the character, logo, and background.

## How to use

### Make your first card

1. **Send the prompt above** to an agent that can edit a reference image and run local commands. Attach your avatar. The agent follows [AGENTS.md](AGENTS.md) and the [card skill](skills/x-year-card/SKILL.md).
2. **Check the portrait.** Look at the face and shoulders before adding your X Analytics screenshot. Confirm the date range and the seven counts. The sample data is fictional.
3. **Choose an export.** Ask for a PNG, a looping GIF, or a silent MP4 at 60 or 120 fps. Your files stay in `dist/` until you share them.

### Try the demo locally

```sh
git clone https://github.com/JosssphZhou/x-year-card.git
cd x-year-card
npm ci
npm run demo
```

Open `dist/demo/preview.png`. The demo uses the included portrait and Chinese labels. No image generation or X login is required.

<details>
<summary>Requirements, personal inputs, and export commands</summary>

Use Node.js 22.18 or newer. Video export also requires a C++17 compiler (set `CXX` to override `c++`) and FFmpeg with libx264.

1. Run `npm run init`. It keeps any existing `input/card.json`.
2. Save your avatar as `input/avatar.png` (JPG, JPEG, and WebP also work). Run `npm run prompt` to print the instructions. Send both to a reference-image editor and save the transparent result as `input/portrait.png`. The editor may charge for generation.
3. Fill in `input/card.json` using [the example](example/card.json). Set `"language": "en"` for English or `"zh"` for Chinese.

| Command | Output in `dist/` | Size |
| --- | --- | --- |
| `npm run art` | artwork.png, no stats required | 2000 × 1600 |
| `npm run render` | card.png, share.png, preview.png | 2000 × 2800, 1000 × 1400, 500 × 700 |
| `npm run video` | X-Titanium.mp4 | 1080 × 1512 at 60 fps |
| `npm run video -- --ultra` | X-Titanium-120fps.mp4 | 2160 × 3024 at 120 fps |
| `npm run gif` | X-Titanium.gif, from the 60 fps MP4 | 500 × 700 at 20 fps |

Rerunning a command replaces its output. Git ignores `input/` and `dist/`. Keep private images out of `example/`.

</details>

<details>
<summary>Analytics, date range, and portrait positioning</summary>

Use your X handle and a short display name. If the pixel font cannot display a character, try your handle. Set `year`, `fromMonth`, and `toMonth` for consecutive full months in one year. Use 10 and 12 for October through December.

Enter nonnegative integers for `impressions`, `likes`, `bookmarks`, `reposts`, `replies`, `shares`, and `profileVisits`. Leave unknown counts as `null` and use the artwork preview until you have all seven. English labels abbreviate counts of 10,000 or more to one decimal place. Bars use `(count / largest count)^0.105` to keep smaller values visible. Read the numbers for totals.

| Portrait setting | Default | Range |
| --- | --- | --- |
| `centerX` moves the character horizontally | 0.65 | 0.4–0.8 |
| `top` sets the space above the head | 0.068 | 0.04–0.16 |
| `height` sets the subject height relative to the card | 0.62 | 0.48–0.85 |

</details>

## Community

- [Report a bug or request a feature](https://github.com/JosssphZhou/x-year-card/issues). Use fictional data in screenshots.
- [Open a pull request](https://github.com/JosssphZhou/x-year-card/pulls). Run `npm test` and `npm run demo` before submitting a renderer change.

<br>

<p align="center"><img src="example/avatar.png" width="40" height="40" alt="Nova"></p>

<p align="center"><sub>X Year Card | <a href="vendor/SOURCE">Pixel renderer source</a> | <a href="vendor/LICENSE">Vendor license</a> | <a href="vendor/fonts">Font licenses</a></sub></p>
