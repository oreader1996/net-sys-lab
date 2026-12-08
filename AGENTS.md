# NetSys Lab

## 技术栈

- Vue 3.5 单文件组件、TypeScript 5.9（严格模式）、Vite 7、npm。`@/` 指向 `src/`，由 `vite.config.ts` 和 `tsconfig.json` 共同配置。
- Tailwind CSS 4 通过 `@tailwindcss/vite` 接入，在 `src/styles/global.css` 中用 `@import 'tailwindcss'` 加载。图标用 `@lucide/vue`，课文用 `markdown-it` 渲染（禁用原始 HTML），报文时序图用原生 SVG。浏览器测试用 Playwright 和 Chromium。

## 共用规范

- Vue 组件沿用 `<script setup lang="ts">` 和 PascalCase 文件名。通用课程界面放在 `src/components/`，通用实验组件和时间轴放在 `src/lab/`，协议专用数据及实验组装放在 `src/widgets/` 下对应领域目录。实验组件共用 `src/types/simulation.ts` 中的 `Step`、`Packet` 和 `NodeState`。
- 全局布局和组件样式集中在 `src/styles/global.css`。颜色和状态样式复用 `src/styles/tokens.css` 的 CSS 变量，新增变量时同时定义亮色和暗色值。调整移动端抽屉断点时，同步修改 `global.css` 和 `App.vue` 中的 `matchMedia`，两者目前均为 `max-width: 899px`。
- 用户可见文案和无障碍标签以简体中文为默认语言，保留 `SYN`、`Seq` 等协议术语。共用文案通过 `useI18n()` 引用 `src/i18n/messages.ts` 的词条。模态界面沿用原生 `<dialog>` 和 `showModal()`。浏览器测试优先按角色和可访问名称定位，端点状态和报文详情沿用 `state-<端点 ID>`、`packet-detail` 测试标识。
- 浏览器持久化复用 `src/utils/storage.ts` 的容错读写，键以 `netsys-lab:` 开头。主题键和取值改动需同步 `index.html` 的首屏脚本及 `src/composables/useTheme.ts`。课程进度按 `lesson.id` 保存，修改已有 ID 会影响已保存的进度。
- 修改 Markdown 后检查标题、列表、链接和代码块的渲染。标题、列表和围栏代码块前后留空行，用反引号包裹命令、路径和语法示例。课程正文使用 Markdown 原生语法，渲染器禁用了原始 HTML。
- 站点所有外链使用 `target="_blank"` 和 `rel="noopener"`，在新标签页打开。课程正文继续使用 Markdown 链接语法，由 `src/content/renderLesson.ts` 统一添加属性。站内链接和锚点在当前标签页打开。

## 课程页面与交互实验风格

- 参考 [OhmWork](https://github.com/linjiejim/ohmwork) 的课程阅读布局和动手实验方式，以当前 NetSys Lab 的 TCP 握手、存储器层级和缓存一致性实验为实现范例。
- 课程页面使用中性色、细边框和清晰的标题层级，正文阅读栏上限为 `680px`。宽屏在右侧显示随滚动高亮的本页目录，窄屏在课程标题下方展开同一份目录。配色取自主题变量，状态和数据同时提供文字标签。
- 复用 `src/lab/LabStage.vue` 的标题和重置入口，按图示、控件、讲解的顺序使用 `canvas`、`controls`、`inspection` 插槽。实验采用单层面板，以细线分隔各区块。图示区复用 `.diagram` 和 `.diagram-inner` 的点阵背景，讲解和读数分别沿用 `.lab-inspection`、`.step-description`、`.state-inspector` 和 `.state-card`。
- 让操作直接带动图示和读数更新。分步实验复用 `TimelineBar.vue`，支持播放、单步和拖动。可点选的报文或层级使用有可访问名称的按钮，并支持键盘操作。必要的操作提示放在对应控件旁，原理说明放在图下方或课程正文中。
- 窄屏且视口高度充足时，实验控件在面板范围内贴近视口底部。动画提供暂停入口，离开视口时暂停，并尊重 `prefers-reduced-motion`。

## 本地验证

- 在项目根目录运行 `npm ci`。Node.js 使用 20.19 或更新的 20.x 版本，或 22.12 及以上版本。用 `npx playwright install chromium` 安装测试浏览器。
- `npm test` 使用 `--strictPort` 在 `127.0.0.1:4173` 启动 Vite。在 CI 之外，Playwright 会复用该端口上的现有服务，需确认服务运行的是当前工作区的代码。
- 单独运行一个浏览器测试：`npm test -- tests/curriculum.spec.ts -g '首个 SYN 在途'`。`npm run audit` 只运行 `npm test` 中的布局测试，检查移动端导航抽屉的键盘焦点，并在五种视口宽度下检查横向溢出和 SVG 标签重叠。
- `npm run build` 先执行 `vue-tsc --noEmit`，再打包。Playwright 使用开发服务器。要检查生成的课程 HTML，构建后运行 `npm run preview`。

## 课程接入

- `src/App.vue` 根据 URL 路径从 `lessons` 选择课程。`/` 与 `/learn/tcp-handshake/` 显示同一课，英文路径以 `/en/` 开头。`src/curriculum/index.ts` 的 `lessons` 列表也用于课程导航和静态页面生成。课程的 `content` 字段指向 `src/content/` 下的正文路径，省略 `.md` 后缀。新增实验组件需在 `App.vue` 接入。
- `scripts/build-pages.ts` 将构建后的页面模板复制到 `dist/<课程路径>/index.html`，并写入各课的标题和描述元数据。构建产物按域名根路径部署。
- 各语言 Markdown 的标题文字需与课程里对应语言的 `sections` 标题完全一致。`renderLesson.ts` 按标题文字匹配并设置各语言共用的章节 ID，供目录和搜索结果跳转。译文缺失时回退到中文。
- 随堂练习和课后思考分别定义在 `src/questions/quizzes.ts` 和 `src/questions/reflections.ts`。课程用 `quizIds` 和 `reflectionIds` 引用稳定题目 ID，复用时引用同一 ID。配置题目时同时维护 `sections` 中对应的 `quiz` 或 `reflection` 入口。思考题的题干和延伸阅读按 Markdown 渲染。
- TCP 报文和端点状态快照定义在 `src/widgets/network/tcpHandshake.ts`。`TcpHandshakeLab.vue` 在时间轴步进点显示报文到达后的状态。两个步进点之间使用下一步的在途数据，端点状态沿用当前快照，除非 `transit.nodes` 提供了覆盖值。
