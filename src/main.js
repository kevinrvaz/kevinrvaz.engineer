import App from './App.svelte'

const target = document.getElementById('app')
const app = new App({
  target,
  hydrate: target.hasAttribute('data-prerendered')
})

export default app
