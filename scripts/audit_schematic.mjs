/**
 * 嘉立创 EDA 原理图全图几何碰撞与规范自检脚本模板
 * 用法：node audit_schematic.mjs <pageUuid1> [pageUuid2 ...]
 * 依赖：已开启 Run API Gateway（默认 http://127.0.0.1:49620/execute）
 */
import fs from 'node:fs';

const PAGE_UUIDS = process.argv.slice(2);
if (!PAGE_UUIDS.length) {
  console.error('Usage: node audit_schematic.mjs <pageUuid1> [pageUuid2 ...]');
  process.exit(1);
}

async function execEda(code) {
  const res = await fetch('http://127.0.0.1:49620/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code })
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || JSON.stringify(data));
  return data.result;
}

async function main() {
  const report = await execEda(`
    const uuids = ${JSON.stringify(PAGE_UUIDS)};
    const out = {};

    for (const uuid of uuids) {
      await eda.dmt_EditorControl.openDocument(uuid);
      await new Promise(r => setTimeout(r, 150));

      const comps = await eda.sch_PrimitiveComponent.getAll();
      const wires = await eda.sch_PrimitiveWire.getAll();
      const rects = await eda.sch_PrimitiveRectangle.getAll();
      const drc = await eda.sch_Drc.check(true, false, true);

      const nonZeroFlags = [];
      const netPorts = [];
      const parts = [];
      const midPinHits = [];
      const flagWireHits = [];
      const partWireHits = [];
      const borderViolations = [];

      const rectBoxes = rects.map(r => {
        const x = Math.round(r.getState_TopLeftX());
        const yTop = Math.round(r.getState_TopLeftY());
        const w = Math.round(r.getState_Width());
        const h = Math.round(r.getState_Height());
        return { id: r.getState_PrimitiveId(), minX: x, maxX: x + w, minY: yTop - h, maxY: yTop };
      });

      const segIntersectsRect = (seg, box) => {
        const [x1, y1, x2, y2] = seg;
        if (x1 !== x2 && y1 !== y2) return false; // 仅检查正交线段，避免跨线段误报
        const sMinX = Math.min(x1, x2), sMaxX = Math.max(x1, x2);
        const sMinY = Math.min(y1, y2), sMaxY = Math.max(y1, y2);
        return sMaxX >= box.minX && sMinX <= box.maxX && sMaxY >= box.minY && sMinY <= box.maxY;
      };

      const checkBoxAgainstBorders = (label, bb) => {
        if (!bb) return;
        if (bb.minX < 10 || bb.minY < 10 || bb.maxY > 815) {
          borderViolations.push({ label, reason: 'sheet_bounds', bb });
        }
        if (bb.maxX <= 1170 && bb.maxX > 455 && bb.minY < 225) {
          borderViolations.push({ label, reason: 'title_block', bb });
        }
        for (const rb of rectBoxes) {
          const edges = [
            [rb.minX, rb.minY, rb.maxX, rb.minY],
            [rb.minX, rb.maxY, rb.maxX, rb.maxY],
            [rb.minX, rb.minY, rb.minX, rb.maxY],
            [rb.maxX, rb.minY, rb.maxX, rb.maxY]
          ];
          for (const e of edges) {
            if (segIntersectsRect(e, bb)) {
              borderViolations.push({ label, reason: 'dashed_border', bb, edge: e });
              break;
            }
          }
        }
      };

      const wireSegs = [];
      for (const w of wires) {
        const l = w.getState_Line().flat(Infinity).map(v => Math.round(v));
        for (let k = 0; k + 3 < l.length; k += 2) {
          const seg = [l[k], l[k + 1], l[k + 2], l[k + 3]];
          if (seg[0] === seg[2] || seg[1] === seg[3]) {
            wireSegs.push({ net: w.getState_Net() || '', seg });
          }
        }
      }

      const onSegStrict = (px, py, s) => {
        const [x1, y1, x2, y2] = s;
        if (x1 === x2 && px === x1 && py >= Math.min(y1, y2) && py <= Math.max(y1, y2)) return true;
        if (y1 === y2 && py === y1 && px >= Math.min(x1, x2) && px <= Math.max(x1, x2)) return true;
        return false;
      };

      for (const c of comps) {
        const ctype = c.getState_ComponentType();
        if (ctype === 'sheet') continue;
        const pid = c.getState_PrimitiveId();
        const rot = c.getState_Rotation();
        const x = Math.round(c.getState_X());
        const y = Math.round(c.getState_Y());
        const des = c.getState_Designator ? c.getState_Designator() : '';
        const name = c.getState_Name ? c.getState_Name() : '';
        const net = c.getState_Net ? c.getState_Net() : '';
        const rawBB = await eda.sch_Primitive.getPrimitivesBBox([pid]);

        if (ctype === 'netflag') {
          if (rot !== 0) nonZeroFlags.push({ net: net || name, x, y, rot });
          if (rawBB) {
            const isGnd = (net || name) === 'GND';
            const bodyBox = isGnd
              ? { minX: rawBB.minX - 2, maxX: rawBB.maxX + 2, minY: rawBB.minY - 8, maxY: y - 2 }
              : { minX: rawBB.minX - 2, maxX: rawBB.maxX + 2, minY: y + 2, maxY: rawBB.maxY + 8 };
            for (const ws of wireSegs) {
              if (segIntersectsRect(ws.seg, bodyBox)) {
                flagWireHits.push({ flag: net || name, xy: [x, y], seg: ws.seg });
              }
            }
            checkBoxAgainstBorders('flag:' + (net || name) + '@(' + x + ',' + y + ')', rawBB);
          }
        } else if (ctype === 'netport') {
          netPorts.push({ net: net || name, x, y, rot });
          checkBoxAgainstBorders('port:' + (net || name) + '@(' + x + ',' + y + ')', rawBB);
        } else if (ctype === 'part') {
          const pinsRaw = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(pid);
          const pins = pinsRaw.map(p => ({
            num: p.getState_PinNumber(),
            x: Math.round(p.getState_X()),
            y: Math.round(p.getState_Y())
          }));
          parts.push({ des, x, y, rot, pins });
          checkBoxAgainstBorders('part:' + des + '@(' + x + ',' + y + ')', rawBB);

          if (rawBB && rawBB.maxX - rawBB.minX >= 14 && rawBB.maxY - rawBB.minY >= 14) {
            const innerBox = {
              minX: rawBB.minX + 5, maxX: rawBB.maxX - 5,
              minY: rawBB.minY + 5, maxY: rawBB.maxY - 5
            };
            if (innerBox.minX <= innerBox.maxX && innerBox.minY <= innerBox.maxY) {
              for (const ws of wireSegs) {
                const [x1, y1, x2, y2] = ws.seg;
                const hitsPin = pins.some(p => (p.x === x1 && p.y === y1) || (p.x === x2 && p.y === y2));
                if (!hitsPin && segIntersectsRect(ws.seg, innerBox)) {
                  partWireHits.push({ des, seg: ws.seg });
                }
              }
            }
          }

          for (const p of pins) {
            if (/^[RCD]/.test(des)) {
              const dx = Math.sign(x - p.x);
              const dy = Math.sign(y - p.y);
              let sx = p.x, sy = p.y;
              if (p.x === x) sy = p.y + dy * 10;
              else if (p.y === y) sx = p.x + dx * 10;
              if (sx !== p.x || sy !== p.y) {
                for (const ws of wireSegs) {
                  if (ws.seg[0] === ws.seg[2] && sy === ws.seg[1] && ws.seg[0] !== p.x) continue;
                  if (onSegStrict(sx, sy, ws.seg)) {
                    midPinHits.push({ des, pin: p.num, shaftPt: [sx, sy], seg: ws.seg });
                  }
                }
              }
            }
          }
        }
      }

      const portIssues = [];
      for (let i = 0; i < netPorts.length; i++) {
        for (let j = i + 1; j < netPorts.length; j++) {
          const a = netPorts[i], b = netPorts[j];
          if (Math.abs(a.x - b.x) < 70 && Math.abs(a.y - b.y) < 18) portIssues.push({ a, b });
        }
      }

      const namedWires = wires
        .filter(w => (w.getState_Net() || '').trim() !== '')
        .map(w => ({ net: w.getState_Net() }));

      out[uuid] = {
        drcCount: drc.length,
        drc,
        nonZeroFlags,
        midPinHits,
        flagWireHits,
        partWireHits,
        borderViolations,
        portIssues,
        namedWires
      };
    }
    return out;
  `);

  console.log(JSON.stringify(report, null, 2));
}

main().catch(e => { console.error(e); process.exit(1); });
