import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const load = file => fs.readFileSync(new URL('../assets/' + file,import.meta.url),'utf8');
const runtime = vm.runInNewContext(load('banshee-runtime.js'));

test('26.1209 inline mode glyph alone cannot select Fast', () => {
  const state = (bolt,daybreak = false) => {
    const icon = {
      getAttribute: key => ({class:'ModelPickerTriggerInlineModeIcon-test',viewBox:'0 0 24 24'})[key],
      hasAttribute: key => daybreak && key === 'data-daybreak-indicator',
      querySelector: selector => selector.includes('d^=') ? bolt : true,
    };
    return runtime.fastModeState({state:'verified',node:{
      getAttribute: () => null, hasAttribute: key => key === 'data-selected-reasoning-effort',
      querySelectorAll: () => [icon],
    }},{pass:true});
  };
  assert.equal(state(false),'off');
  assert.equal(state(true,true),'off');
  assert.equal(state(true),'on');
});

test('native pane swaps invalidate the cache, transcript changes do not', () => {
  for (const [selector,expected] of [['[data-app-shell-main-pane]',true],['header[data-app-shell-titlebar]',true],['article',false]]) {
    const item = {nodeType:1,matches:s => s.split(', ').includes(selector), querySelector:()=>null};
    assert.equal(runtime.mutationAffectsShell({type:'childList',target:{},addedNodes:[item]}),expected);
  }
});

test('strip renderer uses a bounded surface and has no frame archive or animation loop', () => {
  const source = load('banshee-lights.js');
  assert.match(source,/MAX_BYTES = 4 \* 1024 \* 1024/);
  assert.match(source,/PERIOD = 20000, ACTIVE_MS = 3200/);
  assert.doesNotMatch(source,/getImageData|putImageData|requestAnimationFrame|setInterval/);
  assert.match(source,/if \(paused\(\)\) \{ release\(\); return; \}/);
});
