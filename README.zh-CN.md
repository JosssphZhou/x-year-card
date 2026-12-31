<p align="center">
  <a href="example/preview.png"><img src="docs/images/year-card-hero.gif" width="100%" alt="X Year Card 把头像和统计数据做成动态黑钛卡。"></a>
</p>

<h3 align="center">复制这段话，发给你的编程 Agent</h3>

```text
请用 https://github.com/JosssphZhou/x-year-card 和我提供的头像、X 数据截图，制作我的中文年度卡。
```

<p align="center"><sub>只提供头像也能预览主画面，数据可以稍后补。</sub></p>

<!-- badges:start -->
<p align="center">
  <a href="https://github.com/JosssphZhou/x-year-card/stargazers"><img src="https://img.shields.io/github/stars/JosssphZhou/x-year-card" alt="GitHub stars"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22.18%2B-43853d" alt="Node.js 22.18+"></a>
  <img src="https://img.shields.io/badge/export-PNG%20%7C%20GIF%20%7C%20MP4-434952" alt="PNG, GIF, MP4">
  <img src="https://img.shields.io/badge/video-120%20fps-blue" alt="120 fps">
</p>
<!-- badges:end -->

<p align="center">
  <a href="README.md">English</a> | 简体中文
</p>

<p align="center">
  <strong>喜欢这张卡的话，欢迎在 GitHub 给 X Year Card 点一颗 ★。</strong>
</p>

## X Year Card 是什么

X Year Card 把你的 X 头像和全年或几个月的统计数据做成一张收藏卡。图像工具负责画人物，本地程序负责金属 X、像素字和七项数据。换语言或改数字时可以沿用同一张人物图。

<p align="center">
  <img src="example/preview.png" width="280" alt="虚构角色 Nova 的示例卡">
</p>

## 为什么用 X Year Card

<p align="center">
  <img src="docs/images/step-1.png" width="32%" alt="Avatar">
  <img src="docs/images/step-2.png" width="32%" alt="Portrait">
  <img src="docs/images/step-3.png" width="32%" alt="Card">
</p>

- **保留头像特征。** [生图提示词](skills/x-year-card/portrait.md)会提醒 Agent 保留发型、眼镜和配饰。已有透明人物图也可以直接使用。
- **按实际月份展示。** 无论是单月、季度还是全年，日期和底部刻度都会跟着变化。
- **让金属反光动起来。** 导出静态图或 8 秒循环动画，人物、标志和背景分别移动。

## 如何使用

### 制作第一张卡

1. **发送顶部指令。** 选择能编辑参考图、运行本地命令的 Agent，提供头像。Agent 会读取 [AGENTS.md](AGENTS.md) 和[卡片技能](skills/x-year-card/SKILL.md)。
2. **检查主画面。** 确认发型和肩线，再提供 X 数据截图，核对统计月份和七项数字。图中的 Nova 和数据均为虚构示例。
3. **选择导出格式。** 可以选择 PNG、循环 GIF 或 60 帧和 120 帧无声视频，结果保存在 `dist/`。

### 本地试跑

```sh
git clone https://github.com/JosssphZhou/x-year-card.git
cd x-year-card
npm ci
npm run demo
```

打开 `dist/demo/preview.png`。示例使用内置人物图，无需登录 X 或调用生图工具。

<details>
<summary>环境要求、个人配置和导出命令</summary>

使用 Node.js 22.18 或更新版本。图像编辑工具可能消耗额度。运行 `npm run prompt` 只会打印提示词。

1. 执行 `npm run init` 创建空白的 `input/card.json`。再次执行会保留已填写的内容。
2. 把头像放在 `input/avatar.png`，也支持同名 jpg、jpeg 或 webp。运行 `npm run prompt` 打印[生图提示词](skills/x-year-card/portrait.md)。把头像和提示词一起交给支持参考图编辑的图像工具，要求输出透明 PNG，保存到 `input/portrait.png`。已有透明人物图可以直接放入。
3. 执行 `npm run art` 查看 `dist/artwork.png`。这一步无需填写统计数据。
4. 参照 [example/card.json](example/card.json) 填写个人配置，执行 `npm run render`。每次渲染会替换同名输出，记得先保存喜欢的版本。

| 输出 | 像素 | 用途 |
|---|---:|---|
| dist/artwork.png | 2000 × 1600 | 无字主画面 |
| dist/card.png | 2000 × 2800 | 高清静态卡 |
| dist/share.png | 1000 × 1400 | 分享 |
| dist/preview.png | 500 × 700 | 检查排版 |

默认使用中文。在配置顶层设置 `"language": "en"` 可切换为英文。

导出视频额外需要支持 C++17 的编译器和含 libx264 的 FFmpeg。macOS 可使用 Xcode 命令行工具中的 c++。默认编译器名为 c++，可用环境变量 CXX 指定。只做 PNG 时无需安装这两项。

填好个人配置并准备透明人物图后，在项目根目录依次执行以下命令。

```sh
npm run video
npm run gif
```

第一条命令会重新导出静态图，再生成 `dist/X-Titanium.mp4`，时长 8 秒，1080 × 1512，60 帧每秒，无声。第二条命令把已有视频转成 `dist/X-Titanium.gif`，500 × 700，20 帧每秒，无限循环。人物、标志与背景以不同深度运动，反光由本地程序计算。修改过资料后请重新执行第一条命令。

使用 `npm run video -- --ultra` 生成 2160 × 3024、120 帧每秒的无声视频 `dist/X-Titanium-120fps.mp4`。8 秒共 960 帧，按每帧的镜头位置分别计算。播放设备需要支持这一分辨率和帧率。默认的 60 帧命令仍可用。

</details>

<details>
<summary>统计数据、日期范围与人物位置</summary>

`handle` 是 X 账号，可带 @。`name` 用简短中英文显示名。像素字库不支持 emoji 或部分生僻字，遇到提示可用账号代替。用 `year`、`fromMonth`、`toMonth` 指定同一年内的连续完整月份。全年填 1 和 12，第四季度填 10 和 12。不要把三个月数据当成全年。

| metrics 字段 | 截图指标 |
|---|---|
| impressions | 展示量 |
| likes | 喜欢 |
| bookmarks | 书签 |
| reposts | 转帖 |
| replies | 回复 |
| shares | 分享量 |
| profileVisits | 个人资料访问量 |

全部填写非负整数。截图中的 2.7 万可填 27000，这种输入只有截图提供的精度。未知值保持 null，完整渲染会提示补齐。过万数字按万或亿四舍五入到一位小数。分段条按各项次数与最大次数之比的 0.105 次幂绘制，便于看清数量较少的指标。条长不表示占比。底部月份刻度只标识统计范围。

### 构图调整

人物层必须有真实透明通道。发顶、双肩尽量完整，人物占画面大部分，避免白底和假棋盘格。程序按透明轮廓定位主体，保留比例，在衣服下缘渐隐。改动 `portrait` 后再次运行 `npm run art` 即可，不用重新生图。

| 参数 | 默认 | 调整方式 |
|---|---:|---|
| centerX | 0.65 | 调大向右移，露出更多 X，范围 0.4–0.8 |
| top | 0.068 | 发顶距卡片上沿的比例，范围 0.04–0.16 |
| height | 0.62 | 人物高度相对卡高的比例，范围 0.48–0.85 |

个人资料放在 `input/`，导出文件放在 `dist/`，两者均被 Git 忽略。不要把私人截图放到 example 里。

</details>

## 社区

- [报告问题或提出建议](https://github.com/JosssphZhou/x-year-card/issues)。请用虚构数据演示问题。
- [提交改动](https://github.com/JosssphZhou/x-year-card/pulls)。修改渲染器后，请运行 `npm test` 和 `npm run demo`。

<br>

<p align="center"><img src="example/avatar.png" width="40" height="40" alt="Nova"></p>

<p align="center"><sub>X Year Card | <a href="vendor/SOURCE">像素字来源</a> | <a href="vendor/LICENSE">第三方代码许可</a> | <a href="vendor/fonts">字体许可</a></sub></p>
