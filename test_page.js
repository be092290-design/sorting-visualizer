/* Checks the page itself: it loads, sorts, and ends with sorted bars.
   Run: npm install jsdom && node test_page.js */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const folder = __dirname;
const html = fs.readFileSync(path.join(folder, 'index.html'), 'utf8');

function waitFor(dom, predicate, timeoutMs) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const timer = setInterval(() => {
      if (predicate()) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - started > timeoutMs) {
        clearInterval(timer);
        reject(new Error('timed out waiting for the page'));
      }
    }, 20);
  });
}

(async () => {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    url: 'file://' + path.join(folder, 'index.html')
  });

  await new Promise((resolve) => dom.window.addEventListener('load', resolve));

  const document = dom.window.document;
  const startButton = document.getElementById('start');
  const note = document.getElementById('note');
  const algorithmSelect = document.getElementById('algorithm');
  const bars = () => Array.from(document.querySelectorAll('.bar'));

  assert.strictEqual(algorithmSelect.options.length, 5, 'five algorithms in the menu');
  assert.ok(bars().length > 1, 'bars are drawn on load');
  console.log('ok   page loads with 5 algorithms and ' + bars().length + ' bars');

  const heights = () => bars().map((bar) => parseFloat(bar.style.height));

  for (const name of ['bubble', 'insertion', 'selection', 'merge', 'quick']) {
    algorithmSelect.value = name;
    algorithmSelect.dispatchEvent(new dom.window.Event('change'));
    document.getElementById('speed').value = '40';
    startButton.click();
    await waitFor(dom, () => startButton.disabled === false, 15000);

    const values = heights();
    for (let i = 1; i < values.length; i += 1) {
      assert.ok(values[i - 1] <= values[i], name + ': bars are not in order at ' + i);
    }
    const comparisons = Number(document.getElementById('comparisons').textContent);
    assert.ok(comparisons > 0, name + ': no comparisons counted');
    assert.ok(/comparisons/.test(note.textContent), name + ': result line missing');
    console.log('ok   ' + name + ': bars sorted, ' + comparisons + ' comparisons counted');
  }

  console.log('');
  console.log('page checks passed');
  dom.window.close();
})().catch((error) => {
  console.error('FAIL', error.message);
  process.exit(1);
});
