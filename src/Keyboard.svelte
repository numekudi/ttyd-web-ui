<script lang="ts">
  let { send, shifted = $bindable(false) }: {
    send: (data: string) => void;
    shifted: boolean;
  } = $props();

  let symbols = $state(false);
  const plain = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const extra = ['!@#$%^&*()', '[]{}<>|\\~`', "+=;:'\"?_-", '/.,&*#$'];
  const upper = [extra[0], ...plain.slice(1).map(row => row.toUpperCase())];
  const rows = $derived(symbols ? extra : shifted ? upper : plain);
</script>

<div id="board">
  {#each rows as row, index}
    <div class="row">
      {#if index === 3}
        <button class="wide" aria-pressed={shifted} disabled={symbols}
          onclick={() => shifted = !shifted}>Shift</button>
      {/if}
      {#each row as char}
        <button onclick={() => send(char)}>{char}</button>
      {/each}
      {#if index === 3}
        <button class="wide" onclick={() => send('\x7f')}>⌫</button>
      {/if}
    </div>
  {/each}
  <div class="row">
    <button class="wide" onclick={() => { symbols = !symbols; shifted = false; }}>
      {symbols ? 'abc' : '#+='}
    </button>
    <button onclick={() => send('-')}>-</button>
    <button onclick={() => send('/')}>/</button>
    <button class="space" onclick={() => send(' ')}>Space</button>
    <button onclick={() => send('.')}>.</button>
    <button class="enter" onclick={() => send('\r')}>Enter</button>
  </div>
</div>

<style>
#board {grid-column:1/-1}
#board .row {display:flex;gap:4px}
#board .row + .row {margin-top:4px}
#board button {flex:1 1 0;min-width:0;background:#364154;font-size:17px;font-weight:500}
#board .wide {flex:1.6;background:#243044;font-size:14px}
#board .space {flex:4;font-size:13px;color:#bdd1e4}
#board .enter {flex:2;color:#102436;background:#81d8bd;font-size:14px}
#board button:active {background:#90deff}
@media (max-width:380px) { .row {gap:3px} }
</style>
