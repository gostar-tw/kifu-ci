/* 叫醒寫講評的 Claude 定時任務（2026-12-29）
   GitHub 把資料放進「待講評」之後馬上叫，不用等它每小時第 36 分自己來。
   網址、金鑰放在 GitHub Secrets：CLAUDE_FIRE_URL、CLAUDE_FIRE_TOKEN（Claude 定時任務 → 編輯 → 觸發條件加 API）。
   沒設定、或叫不醒，都不算失敗：Claude 整點那一輪還是會來寫。金鑰和回傳內容都不印出來。 */
module.exports = async function fire(why) {
  const U = (process.env.CLAUDE_FIRE_URL || '').trim(), T = (process.env.CLAUDE_FIRE_TOKEN || '').trim();
  if (!U || !T) { console.log('（還沒設定叫醒 Claude 的網址和金鑰：Claude 整點才來寫）'); return false; }
  if (!/^https:\/\/api\.anthropic\.com\/v1\/claude_code\/routines\/trig_[A-Za-z0-9]+\/fire$/.test(U)) { console.log('CLAUDE_FIRE_URL 的格式不對，沒有叫 Claude'); return false; }
  try {
    const r = await fetch(U, { method: 'POST', headers: { Authorization: 'Bearer ' + T, 'anthropic-beta': 'experimental-cc-routine-2026-04-01', 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: String(why || '').slice(0, 200) }) });
    console.log(r.ok ? '已叫醒 Claude 來寫講評' : '叫不醒 Claude（HTTP ' + r.status + '）：整點那一輪還是會來寫');
    return r.ok;
  } catch (e) { console.log('叫不醒 Claude（連線失敗）：整點那一輪還是會來寫'); return false; }
};
