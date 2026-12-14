<script lang="ts">
  import { onMount } from 'svelte';
  import Keyboard from './Keyboard.svelte';
  import { cursor, encode, type Modifier } from './terminal';

  let bar: HTMLDivElement;
  let next: HTMLInputElement;
  let modifier = $state<Modifier>('');
  let mode = $state<'full' | 'compact' | 'native'>('full');
  let folded = $state(false);
  let shifted = $state(false);
  const full = $derived(mode === 'full');
  const textarea = () => document.querySelector<HTMLTextAreaElement>('#terminal-container textarea');

  function select(key: Modifier) {
    modifier = key;
    next.value = '';
    if (key && !full) next.focus({ preventScroll: true });
    else window.term?.focus();
  }

  function write(data: string) {
    shifted = false;
    select('');
    window.term?.input(data);
  }

  function send(data: string) {
    write(encode(data, modifier));
  }

  function changeMode(value: typeof mode) {
    mode = value;
    shifted = false;
    const input = textarea();
    if (input) {
      input.blur();
      input.inputMode = next.inputMode = mode === 'native' ? 'text' : 'none';
    }
    // Android requires focus during the tap event.
    select('');
  }

  function layout() {
    const view = window.visualViewport;
    const root = document.documentElement.style;
    const height = view?.height || innerHeight;
    const rows = matchMedia('(min-width:720px) and (orientation:landscape)').matches ? 6 : 7;
    const size = full && !folded ? (height * .65 - 34) / rows : height * .16;
    root.setProperty('--key-height', Math.max(28, Math.min(44, Math.floor(size))) + 'px');
    root.setProperty('--visible', (view ? view.height + view.offsetTop : innerHeight) + 'px');
    root.setProperty('--keys', (folded ? 0 : bar.offsetHeight) + 'px');
    window.term?.fit();
  }

  onMount(() => {
    const view = window.visualViewport;
    view?.addEventListener('resize', layout);
    view?.addEventListener('scroll', layout);
    const observer = new ResizeObserver(layout);
    observer.observe(bar);
    let frame: number;
    function init() {
      if (!textarea()) frame = requestAnimationFrame(init);
      else changeMode('full');
    }
    init();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      view?.removeEventListener('resize', layout);
      view?.removeEventListener('scroll', layout);
    };
  });
</script>

<svelte:window onresize={layout} />
<svelte:document onpointerdown={event => {
  if (modifier && !bar.contains(event.target as Node)) select('');
}} />

{#snippet direction(label: string, code: string)}
  <button class:arrow={label.length === 1} onclick={() => write(cursor(code, modifier))}>{label}</button>
{/snippet}

<div id="keys" bind:this={bar} class:folded role="toolbar" tabindex="-1" aria-label="端末キー"
  onmousedown={event => { if (event.target instanceof HTMLButtonElement) event.preventDefault(); }}>
  <div id="letters" hidden={full || !modifier}>
    {#each 'abcdefghijklmnopqrstuvwxyz' as char}
      <button onclick={() => send(char)}>{char.toUpperCase()}</button>
    {/each}
    <button onclick={() => select('')}>×</button>
  </div>
  <input id="next-key" bind:this={next} autocomplete="off" autocapitalize="off"
    spellcheck="false" tabindex="-1" aria-label="組み合わせる英字"
    oninput={event => {
      if ((event instanceof InputEvent && event.isComposing) || !modifier) return;
      if (/^[a-z]$/i.test(next.value)) send(next.value);
      else next.value = '';
    }}
    onkeydown={event => {
      if (event.key === 'Escape') { event.preventDefault(); select(''); }
    }} />

  <button onclick={() => send('\x1b')}>Esc</button>
  <button onclick={() => send('\t')}>Tab</button>
  {@render direction('Home', 'H')}
  {@render direction('↑', 'A')}
  {@render direction('End', 'F')}
  <button onclick={() => send('\x1b[5~')}>PgUp</button>
  <button class="shortcut" title="Ctrl+C" onclick={() => write('\x03')}>^C</button>
  <button class="mode" aria-pressed={full} onclick={() => changeMode(full ? 'compact' : 'full')}>ABC</button>
  {#each ['Ctrl', 'Alt'] as const as key}
    <button aria-pressed={modifier === key} onclick={() => select(modifier === key ? '' : key)}>{key}</button>
  {/each}
  {@render direction('←', 'D')}
  {@render direction('↓', 'B')}
  {@render direction('→', 'C')}
  <button onclick={() => send('\x1b[6~')}>PgDn</button>
  <button class="mode" title="端末のキーボードを開く" aria-pressed={mode === 'native'}
    onclick={() => changeMode('native')}>あ</button>
  <button class="toggle" aria-label="キーバーの開閉"
    onclick={() => { folded = !folded; changeMode(full ? 'full' : 'compact'); }}>
    {folded ? '⌃' : '⌄'}
  </button>
  {#if full && !folded}
    <Keyboard {send} bind:shifted />
  {/if}
</div>

<style>
:global(#terminal-container) {position:fixed; inset:0 0 auto; height:calc(var(--visible,100dvh) - var(--keys,100px))}
#keys {position:fixed;left:0;right:0;top:var(--visible,100dvh);transform:translateY(-100%);
 background:#10151e;padding:5px 5px max(5px,env(safe-area-inset-bottom));z-index:20;
 display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;user-select:none}
#keys :global(button) {border:0;border-radius:7px;background:#283141;color:#edf2fa;font:600 14px system-ui;
 height:var(--key-height,42px);padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#keys .arrow {font-size:21px;color:#92deff}
#keys .shortcut {color:#7ee9c1}
#keys :global(button)[aria-pressed=true],#keys :global(button):active {background:#90deff;color:#102436}
#keys.folded {left:auto;grid-template-columns:44px;background:transparent}
#keys.folded > :not(.toggle) {display:none}
#keys .mode, #keys .toggle {color:#98d6ff;background:#1a344c}
@media (min-width:720px) and (orientation:landscape) {
  #keys {grid-template-columns:repeat(16,minmax(0,1fr))}
}
@media (max-width:380px) {
  #keys :global(button) {font-size:12px}
  #keys {gap:3px}
}
#letters {position:absolute;bottom:100%;left:0;right:0;background:#10151ef7;padding:5px;gap:4px;
 grid-template-columns:repeat(9,minmax(0,1fr))}
#letters:not([hidden]) {display:grid}
#next-key {position:absolute;opacity:0;width:1px;height:1px;font-size:16px;pointer-events:none}
</style>
