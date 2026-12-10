# NetSys Lab

用交互实验学习计算机网络与系统。首课 [TCP 三次握手](./src/content/network/tcp-handshake.md) 展示客户端和服务端在每个报文到达后的状态。

## 本地运行

使用 Node.js 20.19 或更新的 20.x 版本，或 Node.js 22.12 及以上版本。

```sh
npm ci
npm run dev
```

开发服务器的首页列出学科。通过学科思维导图可进入课程和章节，也可以直接打开 `/learn/tcp-handshake/` 等课程路径。

## 多语言

顶部可切换「中文」和「English」。中文使用原有路径，英文使用 `/en/`，例如 `/en/learn/tcp-handshake/`。链接会保留所选语言，课程进度由两个版本共享。TCP 首课含完整英文内容，其他课程缺少译文时显示中文。

- 通用文案集中在 `src/i18n/messages.ts`，Vue 组件使用 `useI18n()` 返回的 `t()` 引用同一词条。
- 新课程在 `src/curriculum/index.ts` 登记 `content` 和稳定的章节 ID，即可获得各语言的路径。另加语言的标题、简介和目录文案时，在课程的 `translations` 中填写对应语言。
- 中文正文使用 `<content>.md`，英文使用 `<content>.en.md`，均位于 `src/content/`。Markdown 标题要与该语言的章节标题一致，已有章节 ID 供所有语言共用。
- 随堂题、思考题和实验文案在对应的数据模块中补充译文。TCP 实验的 `tcpHandshakeCopy.ts` 演示如何复用同一套报文、端点状态和时间轴。

## 构建与验证

```sh
npx playwright install chromium
npm test
npm run audit
npm run build
```

`audit` 在 360、390、768、1024 和 1440 px 下检查实验各步的横向溢出及 SVG 标签重叠。`build` 执行 TypeScript 检查，并在 `dist/` 下生成各语言的课程页面。可将 `dist/` 部署到域名根目录。

课程信息位于 `src/curriculum/`，正文位于 `src/content/`。`src/lab/` 提供时间轴、SVG 轨道、报文字段和状态面板。TCP 的状态快照与报文配置位于 `src/widgets/network/`。

随堂练习和课后思考分别存放在 `src/questions/quizzes.ts` 和 `src/questions/reflections.ts`。题库生成脚本可直接导入这两个模块。课程通过 `quizIds` 和 `reflectionIds` 引用题目，跨课程复用时填写同一个题目 ID，并在课程目录中配置对应的 `quiz` 或 `reflection` 章节。

## 课前动画

中英文课前动画共用场景，使用各自的配音和字幕。按课程 ID 在 `src/films/scripts.json` 编写场景和两种语言的字幕。需要调整读音时，可为对应语言填写 `speech`。

更新配音时，在独立 Python 环境安装 `piper-tts==1.9.0`，准备 `ffmpeg`，并将 [中文音色](https://huggingface.co/rhasspy/piper-voices/tree/main/zh/zh_CN/huayan/medium) 和 [英文音色](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/lessac/medium) 的 `.onnx` 与 `.onnx.json` 文件放在同一目录。运行下方命令会更新 `public/films/` 的 MP3 和 `src/films/timing.json`。日常开发和部署直接使用生成好的文件。

```sh
python scripts/build-films.py /path/to/voice-models
```

脚本将合成的旁白片段缓存到本地 `.cache/films/`。重建时，朗读内容、音色模型和合成器版本相同的片段会直接复用。修改一句旁白只会重新合成该片段，再重新拼接课程音频和时间表。站点播放使用已生成的 MP3。
