import { expect, test } from '@playwright/test'

test('首页列出学科，可进入思维导图并从站点标志返回', async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('NetSys Lab')
    await expect(main.getByRole('link', { name: '计算机网络' })).toHaveAttribute('href', '/subjects/network/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await main.getByRole('link', { name: '计算机组成原理' }).click()
    await expect(page).toHaveURL(/\/subjects\/architecture\/$/)
    await page.getByRole('link', { name: 'NetSys Lab' }).click()
    await expect(page).toHaveURL(new URL('/', page.url()).href)
  }
})

test('主题色默认是蓝色，切换深浅模式和刷新后保留所选配色', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/learn/tcp-handshake/')

  const picker = page.getByRole('combobox', { name: '主题色' })
  const completion = page.getByRole('button', { name: '标记为完成' })
  await expect(picker).toHaveValue('blue')
  await expect(completion).toHaveCSS('background-color', 'rgb(29, 78, 216)')

  await picker.selectOption('紫色')
  await expect(completion).toHaveCSS('background-color', 'rgb(101, 72, 206)')
  await page.getByRole('button', { name: '切换至深色模式' }).click()
  await page.reload()

  await expect(page.getByRole('button', { name: '切换至浅色模式' })).toBeVisible()
  await expect(picker).toHaveValue('purple')
  await expect(completion).toHaveCSS('background-color', 'rgb(101, 72, 206)')
  await picker.selectOption('蓝色')
  await expect(completion).toHaveCSS('background-color', 'rgb(29, 78, 216)')
})

test('课程路径挂载 Markdown 正文和互动实验', async ({ page }) => {
  for (const path of ['/learn/tcp-handshake/', '/learn/tcp-handshake/index.html']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { name: 'TCP 三次握手', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: '为什么需要三次握手？' })).toBeVisible()
    await expect(page.getByRole('region', { name: '连接建立过程' })).toBeVisible()
  }
})

test('学科首页的思维导图可打开课程和章节，侧栏按学科显示课程与进度', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  const subjects = page.getByRole('navigation', { name: '学科导航' })
  const navigation = page.getByRole('navigation', { name: '课程导航' })
  const lessonLinks = navigation.locator('a[href^="/learn/"]')
  await expect(subjects.getByRole('link', { name: '计算机网络' })).toHaveAttribute('aria-current', 'true')
  await expect(lessonLinks).toHaveText(['TCP 三次握手'])
  await subjects.getByRole('link', { name: '计算机组成原理' }).click()
  await expect(page).toHaveURL(/\/subjects\/architecture\/$/)
  await expect(subjects.getByRole('link', { name: '计算机组成原理' })).toHaveAttribute('aria-current', 'page')
  await expect(lessonLinks).toHaveText(['存储器层次结构', '缓存一致性与 MESI', '拆解机械硬盘'])
  const map = page.getByRole('navigation', { name: '课程思维导图' })
  await expect(map.getByRole('heading', { level: 2 })).toHaveText('存储系统')
  await map.getByRole('link', { name: '存储器层次结构', exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/memory-hierarchy\/$/)
  await expect(navigation.getByRole('link', { name: '存储器层次结构' })).toHaveAttribute('aria-current', 'page')
  await page.getByRole('button', { name: '标记为完成' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '已完成课程' })).toBeVisible()
  const progress = page.getByRole('progressbar', { name: '课程完成进度' })
  await expect(progress).toHaveAttribute('max', '3')
  await expect(progress).toHaveAttribute('value', '1')
  await subjects.getByRole('link', { name: '计算机网络' }).click()
  await expect(page).toHaveURL(/\/subjects\/network\/$/)
  await expect(map.getByRole('heading', { level: 2 })).toHaveText('传输层')
  await expect(progress).toHaveAttribute('value', '0')
  const section = map.getByRole('link', { name: '如何读懂 Seq 和 Ack？' })
  await section.focus()
  await section.press('Enter')
  await expect(page).toHaveURL(/\/learn\/tcp-handshake\/#fields$/)
  await expect(page.locator(':target')).toBeInViewport()
  await expect(page.getByRole('button', { name: '标记为完成' })).toBeVisible()
})

test('存储器讲义的静态路径支持章节搜索和跳转', async ({ page }) => {
  await page.goto('/learn/memory-hierarchy/index.html')
  await expect(page.getByRole('heading', { level: 1, name: '存储器层次结构' })).toBeVisible()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByRole('region', { name: '连接建立过程' })).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await page.getByRole('searchbox', { name: '搜索课程内容' }).fill('按块擦除')
  await page.getByRole('dialog', { name: '课程搜索' }).getByRole('link', { name: '存储芯片与介质' }).click({ timeout: 2000 })
  await expect(page).toHaveURL(/#sram-dram$/)
  await expect(page.locator(':target')).toHaveText('存储芯片与介质')
  await expect(page.getByRole('heading', { name: 'SSD 的 NAND 闪存' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'HDD 的磁性盘片' })).toBeVisible()
})

test('存储器讲义在括号释义前正确加粗术语', async ({ page }) => {
  await page.goto('/learn/memory-hierarchy/')
  const prose = page.locator('.lesson-prose')
  for (const term of ['主存', 'SRAM', 'DRAM']) {
    await expect(prose.getByRole('strong').filter({ hasText: new RegExp(`^${term}$`) })).toBeVisible()
  }
})

test('课程正文外链在新标签页打开', async ({ page }) => {
  for (const path of ['/learn/tcp-handshake/', '/learn/memory-hierarchy/']) {
    await page.goto(path)
    const externalLinks = page.locator('.lesson-prose a[href^="https://"]')
    await expect(externalLinks.first()).toBeVisible()
    for (const link of await externalLinks.all()) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', /\bnoopener\b/)
    }
  }
  const sectionLink = page.getByRole('navigation', { name: '本页目录' }).getByRole('link', { name: '从寄存器到硬盘' })
  await sectionLink.click()
  await expect(page).toHaveURL(/#hierarchy$/)
})

test('搜索可从首页打开另一门课程', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.getByRole('searchbox', { name: '搜索课程内容' }).fill('存储器层次结构')
  await page.getByRole('dialog', { name: '课程搜索' })
    .getByRole('link', { name: '存储器层次结构', exact: true }).click({ timeout: 2000 })
  await expect(page).toHaveURL(/\/learn\/memory-hierarchy\/$/)
})

test('题干可从其他课程搜索并跳到随堂练习', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.getByRole('searchbox', { name: '搜索课程内容' }).fill('紧接着读取相邻元素')
  await page.getByRole('dialog', { name: '课程搜索' }).getByRole('link', { name: '随堂练习' }).click({ timeout: 2000 })
  await expect(page).toHaveURL(/\/learn\/memory-hierarchy\/#quiz$/)
  const quiz = page.locator(':target')
  await quiz.getByRole('radio', { name: '空间局部性' }).check()
  await quiz.getByRole('button', { name: '提交答案' }).click()
  await expect(quiz.getByRole('status')).toContainText('回答正确')
})

test('存储器课程不展示已移除的章节和课后思考题', async ({ page }) => {
  await page.goto('/learn/memory-hierarchy/')
  const contents = page.getByRole('navigation', { name: '本页目录' })
  for (const title of ['为什么分层能加快访问？', '课后思考']) {
    await expect(contents.getByRole('link', { name: title, exact: true })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: title, exact: true })).toHaveCount(0)
  }
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.getByRole('searchbox', { name: '搜索课程内容' }).fill('在电脑间搬运文件')
  await expect(page.getByRole('dialog', { name: '课程搜索' })).toContainText('没有找到匹配的内容。')
})

test('搜索正文术语可跳到另一门课程的对应章节', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '搜索课程' }).click()
  await page.getByRole('searchbox', { name: '搜索课程内容' }).fill('当前指令要用的操作数')
  await page.getByRole('dialog', { name: '课程搜索' })
    .getByRole('link', { name: '从寄存器到硬盘' }).click({ timeout: 2000 })
  await expect(page).toHaveURL(/\/learn\/memory-hierarchy\/#hierarchy$/)
  await expect(page.locator(':target')).toHaveText('从寄存器到硬盘')
})

test('搜索可按 Enter 打开首条结果', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const search = page.getByRole('searchbox', { name: '搜索课程内容' })
  await expect(search).toBeFocused()
  await search.fill('Seq')
  await search.press('Enter')
  await expect(page).toHaveURL(/#fields$/, { timeout: 2000 })
  await expect(page.getByRole('dialog', { name: '课程搜索' })).toBeHidden()
})

test('手机可在顶部切换学科，再从抽屉选择该学科课程', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/')
  const architecture = page.getByRole('navigation', { name: '学科导航' }).getByRole('link', { name: '计算机组成原理' })
  await architecture.click()
  await expect(page.getByRole('navigation', { name: '课程思维导图' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.getByRole('button', { name: '打开课程导航' }).click()
  const drawer = page.getByRole('dialog', { name: '课程导航' })
  await expect(drawer).toHaveAccessibleDescription('计算机组成原理')
  await expect(drawer.locator('a[href^="/learn/"]')).toHaveText(['存储器层次结构', '缓存一致性与 MESI', '拆解机械硬盘'])
  await drawer.getByRole('link', { name: '缓存一致性与 MESI' }).click()
  await expect(page).toHaveURL(/\/learn\/cache-coherence\/$/)
  await expect(drawer).toBeHidden()
  await expect(architecture).toHaveAttribute('aria-current', 'true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
})

test('存储层级讲解集中在实验中，处理器提供文件读取总览', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/learn/memory-hierarchy/#hierarchy')
  const lab = page.getByRole('region', { name: '从寄存器到硬盘' })
  await expect(lab.locator(':target')).toHaveText('从寄存器到硬盘')
  await expect(page.getByRole('heading', { name: '从寄存器到硬盘', exact: true })).toHaveCount(1)
  const detail = lab.getByRole('status')
  await expect(detail).toContainText('操作系统从 SSD 或 HDD 把数据读入主存')

  const layers = [
    ['寄存器', '操作数'],
    ['L1 缓存', '指令缓存'],
    ['L2 缓存', 'L1 未命中'],
    ['L3 缓存', '多个核心'],
    ['DRAM 主存', '刷新'],
    ['SSD', 'NAND 闪存'],
    ['HDD', '磁头'],
  ]
  for (const [name, description] of layers) {
    const button = lab.getByRole('button', { name, exact: true })
    await button.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(detail).toContainText(description)
  }
  await expect(lab.getByRole('group', { name: '持久化存储' }).getByRole('button')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await lab.getByRole('button', { name: '重置实验' }).click()
  await expect(lab.getByRole('button', { name: '处理器（CPU）' })).toHaveAttribute('aria-pressed', 'true')
})

test('存储器金字塔逐层加宽，SSD 和 HDD 并列在底层', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/learn/memory-hierarchy/#hierarchy-lab')
  const lab = page.getByRole('region', { name: '从寄存器到硬盘' })
  const names = ['寄存器', 'L1 缓存', 'L2 缓存', 'L3 缓存', 'DRAM 主存']
  const tiers = await Promise.all(names.map(name => lab.getByRole('button', { name, exact: true }).boundingBox()))
  const storage = lab.getByRole('group', { name: '持久化存储' })
  const ssd = await storage.getByRole('button', { name: 'SSD', exact: true }).boundingBox()
  const hdd = await storage.getByRole('button', { name: 'HDD', exact: true }).boundingBox()
  expect(tiers.every((tier, index) => {
    const previous = tiers[index - 1]
    return tier && (!previous || (tier.y > previous.y && tier.width > previous.width))
  })).toBe(true)
  expect(ssd?.y).toBe(hdd?.y)
  expect(ssd!.y).toBeGreaterThan(tiers[4]!.y)
  expect(hdd!.x + hdd!.width - ssd!.x).toBeGreaterThan(tiers[4]!.width)
})

test('层级实验从处理器开始，逐层放慢往返动画，讲解位于图下方', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/learn/memory-hierarchy/#hierarchy-lab')
  const lab = page.getByRole('region', { name: '从寄存器到硬盘' })
  const processor = await lab.getByText('处理器（CPU）', { exact: true }).boundingBox({ timeout: 2000 })
  const registers = await lab.getByRole('button', { name: '寄存器', exact: true }).boundingBox()
  const hdd = await lab.getByRole('button', { name: 'HDD', exact: true }).boundingBox()
  const details = await lab.getByRole('status').boundingBox()
  expect(processor!.y + processor!.height).toBeLessThan(registers!.y)
  expect(hdd!.y + hdd!.height).toBeLessThan(details!.y)

  const connections = lab.locator('.hierarchy-exchange')
  await expect(connections).toHaveCount(7)
  await expect(lab).not.toContainText(/[↓↑]/)
  const pipes = connections.locator('.hierarchy-pipe')
  await expect(pipes).toHaveCount(14)
  await expect(pipes.first()).toHaveCSS('overflow', 'hidden')
  const periods = await connections.evaluateAll(elements => elements.map(element =>
    [...element.querySelectorAll('.hierarchy-pulse')].map(pulse => parseFloat(getComputedStyle(pulse).animationDuration)),
  ))
  for (const [index, [request, response]] of periods.entries()) {
    expect(request).toBeGreaterThan(periods[index - 1]?.[0] ?? 0)
    expect(response).toBe(request)
  }
  await lab.getByRole('button', { name: '暂停动画' }).click()
  await expect(lab.getByRole('button', { name: '继续动画' })).toBeVisible()
  await expect(connections.first().locator('.hierarchy-pulse').first()).toHaveCSS('animation-play-state', 'paused')
})

test('存储器实验沿用 TCP 实验的图示、播放控件和讲解样式', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  const tcp = page.getByRole('region', { name: '连接建立过程' })
  const canvasBackground = await tcp.getByRole('img').evaluate(diagram => {
    const canvas = diagram.closest('.diagram')
    return canvas ? getComputedStyle(canvas).backgroundImage : ''
  })
  expect(canvasBackground).toContain('radial-gradient')
  const playbackColor = await tcp.getByRole('button', { name: '播放', exact: true }).evaluate(button => getComputedStyle(button).backgroundColor)

  await page.goto('/learn/memory-hierarchy/#hierarchy')
  const lab = page.getByRole('region', { name: '从寄存器到硬盘' })
  const canvas = lab.getByRole('group', { name: '存储器层级图' })
  await expect(canvas).toHaveCSS('background-image', canvasBackground)
  const pause = lab.getByRole('button', { name: '暂停动画' })
  await expect(pause).toHaveCSS('background-color', playbackColor)
  const canvasBox = await canvas.boundingBox()
  const controls = await pause.boundingBox()
  const details = await lab.getByRole('status').boundingBox()
  expect(canvasBox!.y + canvasBox!.height).toBeLessThan(controls!.y)
  expect(controls!.y + controls!.height).toBeLessThan(details!.y)
})

test('存储器课程展示层级金字塔实验，并链接到缓存一致性课程', async ({ page }) => {
  await page.goto('/learn/memory-hierarchy/#experiment')
  const experiments = page.getByRole('region', { name: '交互实验', exact: true }).getByRole('region')
  await expect(experiments).toHaveCount(1)
  await expect(experiments).toHaveAccessibleName('从寄存器到硬盘')
  await expect(page.locator('.lesson-prose').getByRole('link', { name: '缓存一致性与 MESI' }))
    .toHaveAttribute('href', '/learn/cache-coherence/#cache-coherence')
})

test('单步和拖动同步更新报文与两端状态', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  const client = page.getByTestId('state-client')
  const server = page.getByTestId('state-server')
  await expect(client).toHaveText('CLOSED')
  await expect(server).toHaveText('LISTEN')

  const next = page.getByRole('button', { name: '下一步' })
  await next.click()
  await expect(client).toHaveText('SYN-SENT')
  await expect(server).toHaveText('SYN-RECEIVED')
  await expect(page.getByTestId('packet-detail')).toContainText('Seq 1000')

  await next.click()
  await expect(client).toHaveText('ESTABLISHED')
  await expect(server).toHaveText('SYN-RECEIVED')
  await expect(page.getByTestId('packet-detail')).toContainText('Ack 1001')

  const slider = page.getByRole('slider', { name: '实验进度' })
  await slider.scrollIntoViewIfNeeded()
  const bounds = await slider.boundingBox()
  if (!bounds) throw new Error('实验进度滑块不可见')
  const sliderY = bounds.y + bounds.height / 2
  await page.mouse.move(bounds.x + bounds.width * 0.67, sliderY)
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.45, sliderY, { steps: 4 })
  await page.mouse.up()
  await expect(slider).toHaveAttribute('aria-valuetext', 'SYN + ACK 报文在途')
  await expect(client).toHaveText('SYN-SENT')

  await slider.press('End')
  await expect(server).toHaveText('ESTABLISHED')
  await expect(page.getByTestId('packet-detail')).toContainText('Ack 5001')
  await expect(next).toBeDisabled()
  await page.getByRole('button', { name: '上一步' }).click()
  await expect(server).toHaveText('SYN-RECEIVED')
})

test('倍速播放可暂停、回放并重置', async ({ page }) => {
  await page.clock.install()
  await page.goto('/learn/tcp-handshake/')
  const server = page.getByTestId('state-server')
  await page.getByRole('combobox', { name: '播放倍速' }).selectOption('2')
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await page.clock.runFor(700)
  await expect(server).toHaveText('SYN-RECEIVED')
  await page.getByRole('button', { name: '暂停' }).click()
  await page.clock.runFor(3000)
  await expect(server).toHaveText('SYN-RECEIVED')
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await page.clock.runFor(2000)
  await expect(server).toHaveText('ESTABLISHED')
  await page.getByRole('button', { name: '重播' }).click()
  await expect(server).toHaveText('LISTEN')
  await page.getByRole('button', { name: '重置实验' }).click()
  await expect(page.getByRole('button', { name: '播放', exact: true })).toBeVisible()
  await expect(server).toHaveText('LISTEN')
})

test('首个 SYN 在途时客户端已发送，服务端仍在监听', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await page.goto('/learn/tcp-handshake/')
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await page.clock.runFor(300)
  await expect(page.getByTestId('state-client')).toHaveText('SYN-SENT')
  await expect(page.getByTestId('state-server')).toHaveText('LISTEN')
  await expect(page.getByTestId('packet-detail')).toContainText('Seq 1000')
  await expect(page.getByRole('slider', { name: '实验进度' })).toHaveAttribute('aria-valuetext', 'SYN 报文在途')
  await page.clock.runFor(1000)
  await expect(page.getByTestId('state-server')).toHaveText('SYN-RECEIVED')
})

test('完成进度与主题在刷新后保留', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  await page.getByRole('button', { name: '标记为完成' }).click()
  await page.getByRole('button', { name: '切换至深色模式' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: '已完成课程' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('搜索可跳转至字段讲解，随堂题给出反馈', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const search = page.getByRole('searchbox', { name: '搜索课程内容' })
  await search.fill('Seq')
  await page.getByRole('dialog', { name: '课程搜索' }).getByRole('link', { name: '如何读懂 Seq 和 Ack？' }).click()
  await expect(page).toHaveURL(/#fields$/)
  await page.getByRole('radio', { name: '5001' }).check()
  await page.getByRole('button', { name: '提交答案' }).click()
  await expect(page.getByRole('status')).toContainText('回答正确')
})
