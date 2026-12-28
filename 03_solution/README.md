# SonicPulse Canvas · v13 #12467 · 花时 BLOOM · 参考工程

把四拍划成十六步，按 (步号 × 落点数) mod 16 < 落点数 均匀分配编钟。落点从零计，首步对齐小节。点画面底部任一节拍标记可独立增删该步，整曲八小节同步重排，滑杆重新生成均匀节奏并清除手改。重瓣展示瓣脉与花粉，花谱展开十六瓣并追踪播放步。堂鼓、古筝与竹笛的时序在编辑时不变。

src/data.ts 直接引用同仓输入。instruments.ts 用振动模态、叠加振荡器和多路反馈混响合成音色。score.ts 编排声部并处理总线，audio_synth.ts 合成 PCM 与输出 WAV，beat_detector.ts 从采样拍点计算速度，fft_ring.ts 以 Hann 窗及基二 FFT 分析混音。theme_palettes.ts 提供色板，scene.ts 生成本题专属构图，drawing.ts 为绘图原语，main.ts 负责交互及 Web Audio。无音频设备时以单调时钟推进，两个时钟都定位到整数帧。

浏览器控制台可用 window.seekMs(1000) 或 window.seekFrame(24) 暂停定位，用 window.__SONIC__ 读取冻结快照。window.audioWav() 返回当前完整混音的 Base64 WAV。输出默认片见根目录，构建和重渲染步骤见 SETUP_ENV.md。


睡莲周围的光纹跟随 64 个频段。底边的 16 枚节拍标记可以逐个编辑。亮色花瓣代表已开启的编钟，金点标出当前播放步。

light.ts 记录绘制时使用的频段、基准长度、增益和实际长度。window.__spectrum__ 返回最近一帧这些参数的副本。水面渲染与背景使用同一套缩放和平移参数。
