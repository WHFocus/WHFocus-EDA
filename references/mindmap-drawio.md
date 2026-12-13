# Draw.io 大厂级思维导图绘制、导出与嵌入原理图规范

在开始 EDA 原理图绘制之前，先用 `Draw.io` 建立工程顶层心智地图与大厂协作文档体系，并将成图嵌入原理图以便后期调试对照。

---

## 1. 大厂硬件协作交付体系（不止电源树）

除基本的 **电源树（Power Tree）** 外，规范的硬件协作应同步包含：

1. **系统架构与接口拓扑图（System Architecture / Block Diagram）**：标注总线类型（SPI/I2S/I2C/USB/ADC）、GPIO 分配、扩展 IO 地址与控制流方向。
2. **电源域与功耗状态机**：标注各路电源的电压/电流余量、休眠关断方式（如 PMOS 开关、使能脚硬件上下拉状态）、续航与热耗估算。
3. **关键设计约束 & BOM 成本卡**：汇总总成本目标、手焊封装取舍（避开 QFN/LGA 或特殊标注）、外设采购版本差异（如裸屏 10Pin 转接兼容逻辑）。

---

## 2. Draw.io 视觉可读性铁律

1. **高对比度深色大厂风**：
   - 画布背景强制设置为深色（推荐 `#0d1117`），节点填充采用深色半透明底（如 `#161b22` / `#1c2128`）配合高饱和边框区分模块域（电源红/橙、主控蓝、音频紫、人机交互绿）。
   - **文字颜色铁律**：在深色背景下，正文一律使用亮白（`#f0f6fc` / `#ffffff`）或高亮度浅色（`#79c0ff`、`#7ee787`、`#ffa657`），**严禁使用浅灰、深灰或白色背景配亮字造成看不清**。
2. **中文字体与字号**：
   - 使用中文为主、关键英文型号为辅，字号比普通框图略大（标题 16~20pt、模块头 13~14pt、正文参数 11~12pt），开启 `html=1;whiteSpace=wrap` 保证不溢出截断。

---

## 3. 高清导出与防透明背景踩坑

调用本机 `draw.io` CLI 导出各页为高清 PNG 时（macOS 默认路径 `/Applications/draw.io.app/Contents/MacOS/draw.io`）：

```bash
"/Applications/draw.io.app/Contents/MacOS/draw.io" -x -f png -p 0 -s 1.5 -b 12 -o mindmap_p1.png "你的导图.drawio"
"/Applications/draw.io.app/Contents/MacOS/draw.io" -x -f png -p 1 -s 1.5 -b 12 -o mindmap_p2.png "你的导图.drawio"
```

- **绝对不要加 `-t`（透明背景）参数！** 如果导出透明 PNG，深色画布背景丢失后直接放到嘉立创 EDA 浅色白底图纸上，会导致所有亮白色文字瞬间隐身看不见！
- 导出后**必须亲自看图**确认文字对比度清晰、无裁切。

---

## 4. 嵌入嘉立创 EDA 原理图坐标规范

- 建议放置在 **第 2 页原理图右侧空白扩展区**（标准 A4 宽度为 `1170`，因此从 `x = 1210` 开始绘制 `680 × 825` 虚线展示区，完全不干扰左侧电气原理图与标题栏）：
  1. 绘制外框与非粗体 `'黑体'` 大标题；
  2. 按导出 PNG 的真实宽高比等比计算显示尺寸（例如 `width = 660`，`height = Math.round(660 / aspectRatio)`）；
  3. 调用 `await eda.sch_PrimitiveObject.create(dataUriPng, startX, startY, width, height, 0, false, 'PowerTree.png')` 插入（注意 `startY` 为图片**左上角**坐标）；
  4. **重要提示**：嵌入宽图后，`zoomToAllPrimitives()` 会同时框住左侧原理图与右侧导图，导致整页缩放图里电路字偏小；因此做视觉验收时，必须单独执行针对左半区电路器件的 `doSelectPrimitives` + `zoomToSelectedPrimitives` 导出近景截图复核清晰度。
