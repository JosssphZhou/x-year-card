# X Year Card 黑钛年度卡

给 Agent 一张 X 头像，生成动漫半身像。再附上 X Analytics 截图，就能做出一张 2000 × 2800 的静态年终卡。只想看主画面时，可以跳过数据。

| 参考头像 | 生成的透明主图 | 本地排版 |
|:---:|:---:|:---:|
| <img src="example/avatar.png" width="145" alt="虚构头像"> | <img src="example/portrait.png" width="200" alt="按头像生成的透明角色"> | <img src="example/preview.png" width="320" alt="示例卡"> |

示例使用虚构头像和演示数字。点击[成品预览](example/preview.png)查看细节。

## 直接交给 Agent

在支持读取本地项目、运行 Node.js 和参考图编辑的 Agent 中打开本仓库。提供头像，可选附上统计截图，然后发送下面这段话。

> 请按 AGENTS.md 和 skills/x-year-card/SKILL.md 制作我的 X 年度卡。把我的头像作为参考图生成同风格透明动漫人物，保持我原本的外貌特征。先检查主画面。如果我附了统计截图，核对统计月份和七项数据后渲染高清 PNG。缺数据先交付主画面，别用示例数字补齐。不要发布。

只提供账号时，Agent 需要能够查看对应的公开头像。直接附图最可靠。仓库不会登录 X，也不要求 Cookie。生图由你所选的 Agent 或图片工具完成，可能使用其服务和额度。本地渲染无需 API 密钥。

## 先跑一张示例

安装 Node.js 22.18 或更新版本，建议使用 Node.js 24。在仓库根目录执行以下命令。

```sh
npm ci
npm run demo
```

打开 `dist/demo/preview.png`。示例使用内置透明图，不会触发生图。安装依赖后，本地排版可离线运行。

## 自己换头像和数据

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

## 数据填写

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

## 构图调整

人物层必须有真实透明通道。发顶、双肩尽量完整，人物占画面大部分，避免白底和假棋盘格。程序按透明轮廓定位主体，保留比例，在衣服下缘渐隐。改动 `portrait` 后再次运行 `npm run art` 即可，不用重新生图。

| 参数 | 默认 | 调整方式 |
|---|---:|---|
| centerX | 0.65 | 调大向右移，露出更多 X，范围 0.4–0.8 |
| top | 0.068 | 发顶距卡片上沿的比例，范围 0.04–0.16 |
| height | 0.62 | 人物高度相对卡高的比例，范围 0.48–0.85 |

## 文件与来源

个人资料放在 `input/`，导出文件放在 `dist/`，两者均被 Git 忽略。分享仓库前检查暂存内容。不要把私人截图放到 example 里。

运行 `npm test` 检查数据、字号与透明图校验。修改画面时，背景、金属标志、边框、排版和合成分别在 src 下的 obsidian、metal、frame、plate 和 render 模块。像素字形绘制代码的来源和 MIT 声明见 [vendor/SOURCE](vendor/SOURCE) 与 [vendor/LICENSE](vendor/LICENSE)。字体许可随 [vendor/fonts](vendor/fonts) 分发。使用本人或有权使用的头像，成品为个人回顾卡。

## 可选的黑钛循环视频与动图

这两项额外需要支持 C++17 的编译器和含 libx264 的 FFmpeg。macOS 可使用 Xcode 命令行工具中的 c++。默认编译器名为 c++，可用环境变量 CXX 指定。只做 PNG 时无需安装这两项。

填好个人配置并准备透明人物图后，在项目根目录依次执行以下命令。

```sh
npm run video
npm run gif
```

第一条命令会重新导出静态图，再生成 `dist/X-Titanium.mp4`，时长 8 秒，1080 × 1512，60 帧每秒，无声。第二条命令把已有视频转成 `dist/X-Titanium.gif`，500 × 700，20 帧每秒，无限循环。人物、标志与背景以不同深度运动，反光由本地程序计算。修改过资料后请重新执行第一条命令。

## English cards and high frame rates

Set `"language": "en"` at the top level of `input/card.json` for English metric labels, month names and K/M/B notation. The default is `"zh"`. For a quick start, run `npm ci` and `npm run demo`. Ask an image-editing agent to follow [the portrait guide](skills/x-year-card/portrait.md) with your own avatar. Run `npm run init`, save the transparent cutout as `input/portrait.png`, fill in the analytics in `input/card.json` and run `npm run render`.

使用 `npm run video -- --ultra` 生成 2160 × 3024、120 帧每秒的无声视频 `dist/X-Titanium-120fps.mp4`。8 秒共 960 帧，按每帧的镜头位置分别计算。播放设备需要支持这一分辨率和帧率。默认的 60 帧命令仍可用。
