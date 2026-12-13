<p align="center">
  <img src="assets/logo.jpg" alt="WHFOCUS Studio Logo" width="520" />
</p>

<h1 align="center">WHFocus EDA (<code>whfocus-eda</code>)</h1>

<p align="center">
  <strong>TI 参考设计规范 + WHFocus 高审美工程美学 · 嘉立创 EDA 专业版全流程 AI 硬件协作技能</strong><br/>
  <em>从需求审计、Draw.io 架构导图、分模块原理图与 CONFIGURE 页，到 Direct-Connect 铺铜、同步 45° 瀑布总线与双重零容忍 DRC 视觉验收闭环</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Target-JLCEDA%20Pro%20(嘉立创EDA专业版)-2563EB?style=for-the-badge" alt="JLCEDA Pro" />
  <img src="https://img.shields.io/badge/Skill-Antigravity%20%7C%20Claude%20Code%20%7C%20Codex-00C853?style=for-the-badge" alt="Agent Skills" />
  <img src="https://img.shields.io/badge/Design%20Ref-TI%20TIDA%20%2B%20WHFocus-FFB300?style=for-the-badge" alt="TI Ref + WHFocus" />
  <img src="https://img.shields.io/badge/License-MIT-black?style=for-the-badge" alt="MIT License" />
</p>

---

<p align="center">
  <img src="assets/workflow_banner.png" alt="WHFocus EDA 6-Stage Hardware Engineering Workflow" width="100%" />
</p>

## 项目缘起与升级进化

**WHFocus EDA** 由 **维核科技工作室（WHFOCUS Studio）** 在原 `tiexin-eda`（比内裤还体贴的 EDA Skill）基础上，结合完整实战项目打磨与 **德州仪器（TI）参考设计布局报告（`TIDA-00845` / `TIDA-00288` / `TIDA-00375` / `TIDA-00380` / `SLLU146D` / `SWRU463`）** 全面演进升级而来：

| 维度 | 原版 (`tiexin-eda`) | 升级版 (`WHFocus EDA`) |
| :--- | :--- | :--- |
| **设计范围** | 强于方案讨论、Draw.io 导图与原理图/`CONFIGURE` 页 | **完整打通原理图 + TI 级 PCB 布局布线全闭环** |
| **铺铜与接地** | 局部放置与基础检查 | **双面全板 `GND` 铺铜 + Direct Connect（直接连接、无十字花）+ 仅短过孔扇出 + IC 腹底地孔** |
| **电源规划** | 原理图去耦链路 | **禁止空旷区电源线突变细线 + 滤波电容大焊盘过渡 + 第二路大电流走线走底层（Layer 2）** |
| **走线美学** | 局部避让排序 | **器件网格对齐 + 旋转让直（Layout-for-Routing）+ 同步 45° 平行瀑布总线 + 零 90° 直角** |
| **机械与射频** | 基础边界保留 | **紧凑同心圆角板框/铺铜 + 四角 M3 梅花孔 + 天线净空区与地孔墙** |
| **自动化验收** | 原理图 DRC + 几何脚本 | **原理图四重验收 + PCB DRC (`0 Error/Warn`) + 全网连通 + `20 mil` 安全净距 + 分区放大截图巡检** |

---

## 核心 PCB 工程规则总览

<p align="center">
  <img src="assets/pcb_rules_diagram.png" alt="WHFocus EDA PCB Layout Engineering Cheat-Sheet" width="100%" />
</p>

1. **双面全板 `GND` 铺铜，拒绝十字花与长条背面接地线**：
   - 顶/底层完整铺铜，板内不留无关空隙，所有 `GND` 焊盘采用直接连接（`heatWelding: 'direct'`）；
   - **既然双面全板已是 `GND` 网络，SMD `GND` 焊盘只做短直的就近过孔扇出**，严禁再拉冗余长条背面地线串联；高密度 SOT-23 开关/ESD 芯片（如 `U1`/`U2`）的接地孔可直接打在器件**正中心腹底**。
2. **禁止电源线“突然变细”，第二路电源走底层**：
   - 功率主线（如 `5V` `32 mil`、`VBUS` `24~32 mil`）的线宽过渡必须落在滤波大电容焊盘处；ESD 钳位电源脚贴着焊盘打孔直下底层宽干线；
   - 当顶层阻容与排针信号较密时，第二路大电容供电支路通过**双过孔并联下沉底层（Layer 2）**，避开顶层信号拥挤。
3. **“为了走线美观，主动旋转与对齐器件” + 同步 45° 瀑布总线**：
   - 严禁让信号线绕过封装去够对侧焊盘。通过主动旋转 LED、按键或上拉电阻（`90° / 180°`），让信号端直对来线方向、地端朝向空旷地网；
   - 同组上拉/限流阻容排列成等距网格矩阵，使多路并行信号实现**同步 `-50 mil` 45° 瀑布变道**并水平直线扎入引脚间隙与器件焊盘。
4. **机械细节与零容忍丝印**：
   - 四角采用 M3 **梅花孔（8 颗卫星缝合地过孔阵列）**与同心圆角板框/铺铜；射频模组天线端伸出无铜区；
   - 所有位号（`R5/R6/R7/C5/SW1/LED1/LED2`）与功能标识（`WIFI`、`TX (G)`、`CFG`）通过代码精确对齐并经高倍放大截图人工逐字目检。

---

## 实战效果展示（Real JLCEDA Pro Engineering Evolution）

以 **`ESP32-S3 无线打印中转底板`** 为实战载体，经多轮与用户精细对齐微调，最终在嘉立创 EDA 专业版达到 **`0` DRC 错误、`15/15` 全网络 100% 连通、`231` 组器件对 `0` 间距违规**。

### PCB 演进对比：初版 vs WHFocus EDA 终版

<table>
  <tr>
    <th width="50%">优化前（初版粗布线）</th>
    <th width="50%">WHFocus EDA 终版（Direct Connect + 底层分流 + 瀑布总线）</th>
  </tr>
  <tr>
    <td><img src="assets/pcb_before_v1.png" alt="PCB V1 Before Optimization" /></td>
    <td><img src="assets/pcb_showcase_full.png" alt="PCB V12 WHFocus Final" /></td>
  </tr>
  <tr>
    <td>
      • 直角板框与未圆角留白<br/>
      • 冗余长条底层地线串联<br/>
      • 开关/LED/阻容未矩阵对齐，走线绕弯<br/>
      • 无四角 M3 梅花孔与整齐丝印规范
    </td>
    <td>
      • <b>同心圆角 + 四角 M3 梅花孔 + 顶部 RF 地孔墙</b><br/>
      • <b>纯双面 GND Direct Connect 铺铜（零十字花）</b><br/>
      • <b>底层（Layer 2）第二路 USB_VBUS_5V 滤波大干线</b><br/>
      • <b>100% 0°/45° 走线 + 旋转让直 + 同步 45° 瀑布总线</b>
    </td>
  </tr>
</table>

### 局部放大细节验收（Close-Up Visual Audit）

<table>
  <tr>
    <th width="50%">中上区：旋转让直 + 同步 45° 瀑布总线（近景）</th>
    <th width="50%">中下区：电源开关矩阵 + 底层供电 + 腹底地孔（近景）</th>
  </tr>
  <tr>
    <td><img src="assets/pcb_showcase_ui_waterfall.png" alt="UI Waterfall Parallel Bus" /></td>
    <td><img src="assets/pcb_showcase_power_usb.png" alt="Power Stage and Bottom USB Bus" /></td>
  </tr>
  <tr>
    <td>
      • <code>R5</code> 垂直对齐 <code>C5</code>，顶进 <code>3V3</code>、底走直线<br/>
      • <code>KEY_CFG / LED_WIFI / LED_PRINT</code> 三线等距直出<br/>
      • <code>X=760→810</code> 同步 45° 瀑布变道后直线入盘<br/>
      • <code>LED1/LED2 (180°)</code> 与 <code>SW1 (90°)</code> 直插零绕弯
    </td>
    <td>
      • <code>C1/C2/U1/C4</code> 对称矩阵，<code>R2/R1</code> 镜像 45° 控制线<br/>
      • <code>U1.2</code> 与 <code>U2.2</code> 采用 SOT23 正中心腹底地孔<br/>
      • 双过孔并联引 <code>USB_VBUS_5V</code> 走底层直达 <code>C3.1 / J2.1</code><br/>
      • <code>U2.5</code> 贴脚打孔直汇底层干线，彻底杜绝细长电源线
    </td>
  </tr>
</table>

### 原理图美学与大厂双栏 `CONFIGURE` 引脚分配页

<table>
  <tr>
    <th width="50%">分模块规范原理图（符号正立 + 防糊字体）</th>
    <th width="50%">大厂双栏 <code>CONFIGURE</code> 引脚分配与配置页</th>
  </tr>
  <tr>
    <td><img src="assets/sch_showcase.png" alt="Modular Schematic Showcase" /></td>
    <td><img src="assets/configure_showcase.png" alt="CONFIGURE Pinout Page" /></td>
  </tr>
</table>

---

## 嘉立创 EDA Pro API 实战避坑记录（已内化至 Skill）

在真实自动化布线过程中总结出的核心踩坑点，均已写入 `references/pcb-ti-whfocus-layout.md`：
1. **焊盘直接连接属性**：必须传入字符串 `eda.pcb_PrimitivePad.modify(id, { heatWelding: 'direct' })`，仅对 `GND` 焊盘生效，切勿传入数字 `1`。
2. **双面铺铜完整重铺**：`eda.pcb_PrimitivePour` 实例没有 `getState_Name()` 方法；在遍历 `rebuildCopperRegion()` 时切勿因读取不存在属性抛错而提前跳出循环，否则底层铺铜未随新走线更新会产生大量误报 DRC。
3. **旋转后坐标实测**：封装旋转（尤其是 `0805`、`SOT-23`、轻触开关）可能因库原点偏心导致理论推算偏差，搬移/旋转后必须先跑 `pcb_get_pads` 获取绝对焊盘坐标再连接。
4. **强制保存闭环**：所有 API 改图结束必须调用 `await eda.pcb_Document.save()` 持久化，随后再执行 `pcb_run_drc`、`pcb_net_connectivity_check` 与 `pcb_component_clearance_check`。

---

## 仓库目录结构

```text
WHFocus-EDA/
├── SKILL.md                             # WHFocus EDA 核心技能规范（6 阶段工作流）
├── 使用说明.md                           # 中文快速上手指南
├── agents/
│   └── openai.yaml                      # Codex / Agent 客户端展示元数据
├── references/
│   ├── mindmap-drawio.md                # Draw.io 深色高对比电源树与架构导图规范
│   ├── schematic-standards.md           # 原理图防糊字体、符号朝向、CONFIGURE 细则
│   ├── pcb-ti-whfocus-layout.md         # [新增核心] TI 参考 + WHFocus PCB 布局布线细则
│   └── placement.md                     # PCB 局部摆放候选数据结构契约
├── scripts/
│   ├── audit_schematic.mjs              # 嘉立创原理图全页 DRC 与 BBox 几何碰撞脚本
│   ├── rank_placement.py                # 候选摆放打分筛选脚本
│   └── install_skills.sh                # 一键安装至 Antigravity / Claude Code / Codex
├── assets/                              # Logo、工作流图示与实战工程截图
└── LICENSE                              # MIT License
```

---

## 快速安装与使用

### 方法一：一键安装到本地 AI 客户端

克隆本仓库后运行安装脚本，即可自动部署到 **Antigravity (`~/.agents/skills`)**、**Claude Code (`~/.claude/skills`)** 和 **Codex (`~/.codex/skills`)**：

```bash
git clone https://github.com/WHFocus/WHFocus-EDA.git
cd WHFocus-EDA
bash scripts/install_skills.sh
```

### 方法二：对话调用示例

确保已在嘉立创 EDA 专业版中打开工程并连接 **Run API Gateway / MCP** 后，在 AI 助手中直接输入：

```text
请调用 WHFocus EDA（$whfocus-eda）：
1. 先与我确认芯片选型、接口防护、BOM 成本与手焊约束；
2. 生成 Draw.io 深色高清电源树与系统协作架构图；
3. 连接嘉立创 EDA 规范绘制分模块原理图、CONFIGURE 引脚配置页并嵌入导图；
4. 按 TI 参考报告与 WHFocus 高审美规范完成 PCB 布局（四角 M3 梅花孔、全板 GND Direct Connect 铺铜、底层次路电源分流、器件旋转让直与 45° 瀑布总线）；
5. 执行原理图+PCB 双重 0 DRC、全网表连通、20 mil 安全净距及近景放大视觉复审。
```

---

## 致谢与开源协议

- Powered by **维核科技工作室（WHFOCUS Studio）**
- Reference Standards: **Texas Instruments (TI)** Reference Designs (`TIDA-00845`, `TIDA-00288`, `TIDA-00375`, `TIDA-00380`) & **EasyEDA Pro / JLCEDA Pro Extension API**
- 本项目基于 [MIT License](LICENSE) 开源。
