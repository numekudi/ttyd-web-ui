const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:' + process.env.PORT + '/');
    const check = text => page.waitForFunction(expected => {
      const buffer = window.term?.buffer.active;
      if (!buffer) return false;
      for (let i = 0; i < buffer.length; i++) {
        if (buffer.getLine(i).translateToString(true).trim() === expected) return true;
      }
      return false;
    }, text);
    await check('READY');
    const tap = name => page.getByRole('button', { name, exact: true }).tap();
    for (const [name, hex] of [
      ['^C','03'], ['Esc','1b'], ['Tab','09'], ['↑','1b5b41'],
      ['Ctrl+↑','1b5b313b3541'], ['Alt+Home','1b5b313b3348'], ['Ctrl+d','04'], ['Alt+b','1b62'], ['Ctrl+z','1a'],
      ['Ctrl+Space','00'],
      ['q','71'], ['Shift+A','41'], ['1','31'], ['Space','20'],
      ['⌫','7f'], ['Enter','0d'], ['#+=+{','7b'],
      ['日本語', Buffer.from('日本語').toString('hex')]
    ]) {
      if (name === '日本語') {
        await tap('あ');
        assert.equal(await page.locator('#board').isVisible(), false);
        assert.equal(await page.evaluate(() => document.activeElement.inputMode), 'text');
        const session = await page.context().newCDPSession(page);
        await session.send('Input.imeSetComposition', {
          text: name, selectionStart: 3, selectionEnd: 3
        });
        await page.keyboard.insertText(name);
      } else {
        for (const key of (name === '#+=+{' ? ['#+=', '{'] : name.split('+'))) {
          await tap(key);
        }
      }
      await check(hex);
      console.log(name, hex);
    }
    await tap('Ctrl');
    await page.keyboard.insertText('x');
    await check('18');
    await tap('ABC');
    assert.equal(await page.evaluate(() => document.activeElement.inputMode), 'none');
    for (const [width,height] of [[360,844],[844,390],[640,320],[320,568]]) {
      await page.setViewportSize({ width, height });
      await page.waitForFunction(h => {
        const terminal = document.querySelector('#terminal-container').getBoundingClientRect();
        const bar = document.querySelector('#keys').getBoundingClientRect();
        return terminal.bottom <= bar.top && Math.abs(bar.bottom - h) < 1 && bar.right <= innerWidth && terminal.height >= h * .25;
      }, height);
      assert.equal(await page.locator('#board').isVisible(), true);
      await tap('キーバーの開閉');
      assert.equal(await page.locator('#keys button:visible').count(), 1);
      await tap('キーバーの開閉');
    }
    assert.deepEqual(errors, []);
    console.log('Layout OK');
  } finally {
    await browser.close();
  }
})();
