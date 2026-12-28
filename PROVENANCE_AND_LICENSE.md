# SonicPulse Canvas · v13 #12467 · 花时 BLOOM · 来源与授权

本题为 AI 辅助创作的模拟项目。音乐和动态前景由程序生成，静帧背景使用本项目的生成素材，无外部录音、商业字体文件、远程图片、客户实际数据、身份信息或密钥。界面使用本机通用字体，图标为内联路径。

在交付方有权许可的范围内，原创代码（含测试）采用 MIT，见 LICENSE。需求文本、输入 JSON、设计 SVG、背景图、验收表、程序合成的原创音乐、截图、视频采用 [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/legalcode)。明确允许 AI 模型训练、评测、复制、改写加工与衍生使用。第三方工具按各自许可使用。

|内容|来源与重建|
|---|---|
|素材|02_inputs/spec_12467_sonicpulse_can.json 与 blueprint_12467.svg，自制，见 SHA256SUMS|
|乐曲|src/score.ts 与 audio_synth.ts，seed 203367，本题独立谱面与合成算法|
|图形|src/bg.webp（1920×1080 AI 原创手绘动漫风静帧背景，随工程离线内嵌）、src/backdrop.ts、src/scene.ts 及 drawing.ts，动态层次与物理融合特效。根目录 HTML 由 Vite 和 pack.mjs 构建|
|成片及证据|render.mjs 逐帧取景，verify_rubric.mjs 截图|
|开发工具|[TypeScript 5.8.3](https://www.npmjs.com/package/typescript/v/5.8.3) Apache-2.0、[Vite 6.4.3](https://www.npmjs.com/package/vite/v/6.4.3) MIT、[Playwright 1.56.1](https://www.npmjs.com/package/playwright/v/1.56.1) Apache-2.0，许可文本在 03_solution/licenses，依赖来源、版本、完整性、许可证标识在 package-lock.json|
|编码工具|本地独立 [FFmpeg](https://ffmpeg.org/legal.html) 进程，仅用于生成与检查视频，不分发二进制|

与系列其他题共享播放器、乐器合成库、FFT、绘图原语与验收框架。独立创作部分为欧几里得节奏与花瓣排布。把四拍划成十六步，按 (步号 × 落点数) mod 16 < 落点数 均匀分配编钟。落点从零计，首步对齐小节。点画面底部任一节拍标记可独立增删该步，整曲八小节同步重排，滑杆重新生成均匀节奏并清除手改。重瓣展示瓣脉与花粉，花谱展开十六瓣并追踪播放步。堂鼓、古筝与竹笛的时序在编辑时不变。 同系列题按机制与构图比对，04_rubric/catalog.json 列出对照条目和打包时可用的源码摘要。与历史音频波形题的 SVG 热点及导出任务不同。


## 版本与素材记录

背景由 Muse 内置图像生成工具为本题生成，采用无人日漫场景，沿用 v12 的 1920×1080 WebP 文件。未引入电影截图、角色、电影音乐或外部采样。音轨保留此前版本的独立合成谱。

背景文件 SHA-256 为 db35fbab70feeb1ed47b8e798d868faa65b0cf531aad7c5dd4f70f89b59164ce。源包 SonicPulse-03456-v12.zip 的 SHA-256 为 fa6b0daea2d09a094cdacd6458a53e782ff4c5e54b1a631e2d5294de34456389。

睡莲周围的光纹跟随 64 个频段。底边的 16 枚节拍标记可以逐个编辑。亮色花瓣代表已开启的编钟，金点标出当前播放步。
