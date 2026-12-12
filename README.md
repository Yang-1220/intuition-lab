# Intuition Lab

直觉实验室：面向“看懂三维结构与原理”的交互教学站，包含 4 个指针关卡和 1 个 6 题电子直觉小测。

- 线上：https://intuition.xiaoyanglab.xyz
- 技术栈：Vite + TypeScript + Material Web（自研三维投影，后续按需要评估 Three.js）
- 部署：GitHub Actions → VPS，静态文件原子发布，可回滚

## 开发

```bash
npm ci
npm run dev      # http://localhost:5173
npm test         # 指针模型回归测试
npm run build    # 类型检查、回归测试、生产构建，产物在 dist/
```

## 部署

推送到 `main` 即自动构建并发布，无需手动操作。
发布目录：`/var/www/intuition/releases/<时间戳>`，`current` 指向当前版本，保留最近 5 个版本。

## 注意

- 不要提交任何服务端密码、SSH 私钥；部署密钥只存在于 GitHub Secrets。
- 页面基路径为 `/`，构建产物不要放在子目录。
ping from ChatGPT

## 产品路线

[教学设计约束、验收标准与迭代路线](docs/ROADMAP.md)
