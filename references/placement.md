# PCB 局部摆放候选

从同一个 PCB 基线读取器件焊盘与障碍，把要比较的 X/Y 和角度在内存中展开成候选。用真实焊盘锚点计算旋转后的绝对坐标。保留锁定器件、边界、禁布区与当前规则。按需要预检元件占位、层、障碍和出线通道。判断每个候选是否满足固定位置和目标净距时，使用实际形状或明确说明保守近似。

`python scripts/rank_placement.py candidates.json` 读取 JSON，向 stdout 输出按加权直线端点距离排序的合格候选，以及被排除的候选。输入示例：

```json
{
  "revision": "project-and-pcb-baseline-revision",
  "required_checks": ["courtyard", "pad_escape"],
  "links": [{"id": "C48.1-U1.D1", "weight": 3, "max_mm": 3}],
  "candidates": [{
    "id": "trial-1",
    "placements": [{"reference": "C48", "x_mm": 15, "y_mm": 9, "rotation_deg": 90}],
    "checks": {"courtyard": true, "pad_escape": true},
    "endpoints_mm": {"C48.1-U1.D1": [[15.4, 9.0], [16.0, 9.1]]}
  }]
}
```

- 坐标使用同一原点和方向下的毫米值。`links` 对所有候选共用，`weight` 为正数且默认 1，`max_mm` 可省略。只向脚本提供有实际工程依据的距离上限。
- 各候选的 `checks` 使用独立几何测量的结果。未覆盖的检查省略或填 `null`。硬检查必须为 `true` 才进入排名。
- 直线距离用于初筛。实际走线长度、路径连通性、回流、阻抗和 DRC 按修改后的同一工程版本另行检查。保留输入和排序结果，随后以保存后重新读到的实际坐标核对所选方案。
