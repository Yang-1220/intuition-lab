import './style.css'

declare const __BUILD_TIME__: string
declare const __COMMIT__: string

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <main class="card">
    <p class="eyebrow">Intuition Lab</p>
    <h1>直觉实验室</h1>
    <p class="lead">部署管道测试页。看到这行，说明从 GitHub 到服务器的自动化链路是通的。</p>
    <dl class="meta">
      <div><dt>构建时间</dt><dd>${__BUILD_TIME__}</dd></div>
      <div><dt>提交</dt><dd><code>${__COMMIT__}</code></dd></div>
    </dl>
    <p class="hint">下一步：Three.js 三维交互教学。开发由 ChatGPT 负责，部署保持这条链路不动。</p>
  </main>
`
