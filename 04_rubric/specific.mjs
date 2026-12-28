export async function special({ page, click, set, state, pcm, check }) {
  for (const ch of [1, 2, 4])
    await click("channels button:nth-child(" + ch + ")");
  for (const k of [0, 16, 7]) {
    await set(k);
    const a = await pcm(),
      len = 360000 / 128;
    for (let j = 0; j < 8; j++) {
      let hits = 0;
      for (let i = 0; i < 16; i++) {
        const start = 44 + 4 * Math.round((j * 16 + i) * len);
        if (a.subarray(start, start + 4500).some((v) => v)) hits++;
      }
      check("S1 编钟实际击数 " + k + " · 小节 " + (j + 1), hits === k);
    }
  }
  const canvas = page.locator("#panorama");
  const q = await canvas.boundingBox();
  await page.keyboard.press("Escape");
  await page.mouse.click(
    q.x + q.width / 2 - (240 * q.height) / 720,
    q.y + q.height / 2 + (312 * q.height) / 720,
  );
  const pat = (await state()).pattern;
  check(
    "S2 首步删除",
    !pat[0] &&
      pat.filter(Boolean).length === 6 &&
      !(await pcm()).subarray(44, 4544).some((v) => v),
  );
}
