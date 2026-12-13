<p align="center">
  <img src="assets/logo.jpg" alt="WHFOCUS 维核科技工作室" width="480" />
</p>

<h1 align="center">WHFocus EDA (<code>whfocus-eda</code>)</h1>

<p align="center">
  <strong>嘉立创 EDA 专业版全流程硬件开发辅助技能（原“比内裤还体贴的 EDA”升级版）</strong><br/>
  把方案沟通、画框图、画原理图、生成引脚总表和自动查错串成一套清晰流程，减少低级失误和返工。
</p>

<p align="center">
  <img src="https://img.shields.io/badge/支持工具-嘉立创EDA专业版-2563EB?style=flat-square" alt="嘉立创EDA专业版" />
  <img src="https://img.shields.io/badge/适用客户端-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-00C853?style=flat-square" alt="AI客户端" />
  <img src="https://img.shields.io/badge/开源协议-MIT-black?style=flat-square" alt="MIT" />
</p>

---

<p align="center">
  <img src="assets/workflow_banner.png" alt="WHFocus EDA 硬件开发流程" width="100%" />
</p>

## 这个工具能帮你解决什么问题

**WHFocus EDA** 是维核科技工作室（WHFOCUS Studio）基于日常实际画板经验整理出的一套硬件开发 Skill，主要帮你把好这几个实用关卡：

<p align="center">
  <img src="assets/features_overview.png" alt="WHFocus EDA 核心亮点" width="100%" />
</p>

1. **先聊清楚方案，再动手画图**
   - 动笔前先核对主控选型、成本预算、供电防倒灌以及器件是否方便手焊（比如尽量避开难焊接的底部无引脚封装）。
2. **输出清晰的 Draw.io 系统图与电源树**
   - 用深色高对比样式画出整套电源树和模块连接关系，方便个人存档或团队协作，也可以直接嵌进原理图页面里对照看。
3. **原理图排版干净、不容易出错**
   - 按功能分框摆放，阻容紧邻芯片电源脚；电源与 `GND` 符号统一正立接入；未用引脚自动标好原生 `NC (×)`；中文标题固定防发糊字体，不会压线重叠。
4. **自动生成独立的引脚分配页（`CONFIGURE`）**
   - 单独建立一页配置表，用双栏列出主控所有引脚的网络名、功能和关键说明，排查引脚和改板时不用一页页翻找。
5. **参考大厂规范整理布局，减少重复劳动**
   - 按主流芯片参考手册的建议协助整理器件位置、孔位和整体铺铜规范，让板子结构紧凑、规整。
6. **每次改完都自动查错，眼见为实**
   - 修改并保存后，自动检查 DRC、核对全图网表连通与器件间距，再截图人工核对一遍，发现哪怕一个字压线就地改掉。

---

## 实际出图参考

<table>
  <tr>
    <th width="33%">分模块原理图</th>
    <th width="33%">引脚分配总表页 (CONFIGURE)</th>
    <th width="34%">整体成品参考效果</th>
  </tr>
  <tr>
    <td><img src="assets/sch_showcase.png" alt="分模块原理图" /></td>
    <td><img src="assets/configure_showcase.png" alt="引脚分配总表" /></td>
    <td><img src="assets/pcb_showcase_full.png" alt="整体成品参考效果" /></td>
  </tr>
</table>

---

## 目录说明

```text
WHFocus-EDA/
├── SKILL.md                             # 核心协作流程与规范说明
├── 使用说明.md                           # 简要安装与调用示例
├── agents/openai.yaml                   # Codex / Agent 客户端配置
├── references/
│   ├── mindmap-drawio.md                # Draw.io 系统图与导图规范
│   ├── schematic-standards.md           # 原理图绘图规范与查错细则
│   ├── pcb-ti-whfocus-layout.md         # PCB 布局参考细则与接口避坑说明
│   └── placement.md                     # 局部器件摆放数据格式说明
├── scripts/
│   ├── audit_schematic.mjs              # 原理图 DRC 与几何碰撞检查脚本
│   ├── rank_placement.py                # 候选摆放打分排序脚本
│   └── install_skills.sh                # 一键安装到本机 AI 客户端目录
└── assets/                              # Logo、流程配图与示例截图
```

---

## 安装与使用方法

### 1. 一键安装到本地客户端

克隆仓库后运行脚本，会自动复制到 **Antigravity (`~/.agents/skills`)**、**Claude Code (`~/.claude/skills`)** 和 **Codex (`~/.codex/skills`)**：

```bash
git clone https://github.com/WHFocus/WHFocus-EDA.git
cd WHFocus-EDA
bash scripts/install_skills.sh
```

### 2. 日常使用方式

打开嘉立创 EDA 专业版并接好 Run API Gateway / MCP 后，在对话框直接说明你的需求即可：

```text
请调用 WHFocus EDA（$whfocus-eda）：
1. 先和我核对主控芯片、供电方案、预算和手焊要求；
2. 画一份深色背景的 Draw.io 电源树与系统框图；
3. 按规范分模块画好原理图，生成引脚分配总表并嵌好导图；
4. 完成后跑完 DRC、网表和间距检查，并截图给我核对。
```

---

## 开源协议

基于 [MIT License](LICENSE) 开源 · 维核科技工作室（WHFOCUS Studio）
