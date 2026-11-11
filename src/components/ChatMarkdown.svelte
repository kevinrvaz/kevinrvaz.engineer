<script>
  import { renderChatMarkdown } from '../lib/chatMarkdown.js';
  export let content = '';
  $: html = renderChatMarkdown(content);
</script>

<div class="chat-markdown">{@html html}</div>

<style>
  .chat-markdown { white-space: normal; overflow-wrap: anywhere; min-width: 0; }
  .chat-markdown :global(p) { margin: 0 0 0.7em; }
  .chat-markdown :global(> :first-child) { margin-top: 0; }
  .chat-markdown :global(> :last-child) { margin-bottom: 0; }
  .chat-markdown :global(a) { color: var(--accent, #78e4f4); text-decoration: underline; }
  .chat-markdown :global(a:focus-visible) { outline: 2px solid currentColor; outline-offset: 2px; }
  .chat-markdown :global(ul), .chat-markdown :global(ol) { padding-left: 1.5em; margin: 0.6em 0; }
  .chat-markdown :global(li), .chat-markdown :global(li > p) { margin: 0.25em 0; }
  .chat-markdown :global(h1), .chat-markdown :global(h2),
  .chat-markdown :global(h3), .chat-markdown :global(h4),
  .chat-markdown :global(h5), .chat-markdown :global(h6) {
    font: inherit; font-weight: 700; font-size: 1.1em; line-height: 1.4;
    margin: 1em 0 0.5em; color: inherit; letter-spacing: normal;
    text-align: left; animation: none;
  }
  .chat-markdown :global(h2::after) { display: none; }
  .chat-markdown :global(code) {
    font-family: var(--font-mono, monospace); font-size: 0.9em;
    background: #101923; padding: 0.12em 0.3em; border-radius: 3px;
  }
  .chat-markdown :global(pre) {
    background: #101923; border: 1px solid #385367; border-radius: 5px;
    padding: 10px; margin: 0.7em 0; overflow-x: auto;
    white-space: pre; overflow-wrap: normal; word-break: normal;
  }
  .chat-markdown :global(pre code) { background: none; padding: 0; }
  .chat-markdown :global(blockquote) {
    margin: 0.7em 0; padding-left: 0.8em; border-left: 2px solid #78e4f4; color: #acbdce;
  }
  .chat-markdown :global(table) {
    display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; margin: 0.7em 0;
  }
  .chat-markdown :global(th), .chat-markdown :global(td) {
    border: 1px solid #385367; padding: 6px 8px; text-align: left;
  }
  .chat-markdown :global(hr) { border: 0; border-top: 1px solid #385367; margin: 1em 0; }
</style>
