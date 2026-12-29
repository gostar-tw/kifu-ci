/* 講評 v2.0：重量版 KataGo 算好的 brief 放進 Drive「待講評」；沒算出來的回報失敗（管理介面會顯示「講評沒寫成」，老師可以再勾一次）
   node v2put.js jobs/ briefs/     （後台網址、工作鑰匙從環境變數 KIFU_URL、KIFU_KEY 拿；DRY=1 只印不送） */
const fs = require('fs'), path = require('path');
const fire = require('./fire.js');
const [, , J, B] = process.argv, URL = process.env.KIFU_URL, KEY = process.env.KIFU_KEY, DRY = process.env.DRY === '1';
if (!DRY && (!URL || !KEY)) { console.error('少了 KIFU_URL 或 KIFU_KEY'); process.exit(1); }
async function api(b) {
  if (DRY) { console.log('[DRY]', b.action, b.g, b.doc ? b.doc.length + ' 字' : b.msg); return { ok: true }; }
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ key: KEY }, b)) });
      const j = JSON.parse(await r.text());
      if (!j.ok) throw new Error(j.err || '後台回錯');
      return j;
    } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 3000)); }
  }
}
(async () => {
  let ok = 0, bad = 0;
  for (const f of fs.readdirSync(J).filter(f => /^[A-Za-z0-9]{4,12}\.json$/.test(f)).sort()) {
    const g = f.slice(0, -5), bf = path.join(B, g + '.md');
    try {
      if (fs.existsSync(bf)) { await api({ action: 'exDrvPut', g, kind: 'new', doc: fs.readFileSync(bf, 'utf8') }); console.log('→ 待講評（v2.0）', g); ok++; }
      else { await api({ action: 'exFail', kind: 'talk', g, msg: '重量版 KataGo 沒算出來（v2.0），請再勾一次講評' }); console.log('✗ 沒算出來', g); bad++; }
    } catch (e) { console.log('✗ 交不出去', g, e.message); bad++; }
  }
  if (ok && !DRY) await fire('待講評有 ' + ok + ' 盤 v2.0 講評要寫');
  const msg = '講評 v2.0：送進待講評 ' + ok + ' 盤、失敗 ' + bad + ' 盤';
  console.log('=== ' + msg + ' ===');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### ' + msg + '\n');
})().catch(e => { console.error('失敗：', e.message); process.exit(1); });
