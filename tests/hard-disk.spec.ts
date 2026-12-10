import { expect, test } from '@playwright/test'

test('硬盘课正文正确显示 Markdown 加粗、列表、公式和表格', async ({ page }) => {
  await page.goto('/learn/hard-disk/')
  const prose = page.locator('article .lesson-prose')
  const parts = prose.getByRole('list')
  await expect(parts).toHaveCSS('list-style-type', 'disc')
  await expect(parts.getByRole('listitem').locator('strong')).toHaveText([
    '盘片（platter）', '磁头（head）', '悬臂（actuator arm）',
  ])
  await expect(prose.locator('strong').filter({ hasText: '缩短行程（short stroking）' })).toBeVisible()
  await expect(prose.locator('strong').filter({ hasText: '读取耗时 ≈ 寻道时间 + 旋转延迟 + 数据传输时间' })).toBeVisible()
  await expect(prose.locator('pre > code')).toHaveCount(2)
  await expect(prose.getByRole('table').getByRole('row')).toHaveCount(4)
  await expect(prose.getByText('**', { exact: false })).toHaveCount(0)
})

test('硬盘交互图位于「一次随机读取要等多久？」章节，目录不再单列实验', async ({ page }) => {
  await page.goto('/learn/hard-disk/#latency')
  const chapter = page.getByRole('region', { name: '一次随机读取要等多久？', exact: true })
  await expect(chapter.getByRole('heading', { name: '一次随机读取要等多久？', level: 2 })).toBeVisible()
  await expect(chapter.getByRole('region', { name: '一次随机读取', exact: true })).toBeVisible()
  await expect(chapter.getByRole('heading', { name: '把硬盘拆开看' })).toHaveCount(0)
  await expect(chapter.getByRole('heading', { name: '从毫秒算出 IOPS' })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: '交互实验', level: 2 })).toHaveCount(0)
  await expect(page.locator('a[href="#experiment"]')).toHaveCount(0)
})

test('寻道完成后，目标扇区转到磁头下方才能读出', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/learn/hard-disk/')
  await page.getByRole('button', { name: '俯视' }).click()
  const diagram = page.getByRole('img', { name: '机械硬盘寻道俯视图' })
  const progress = page.getByRole('slider', { name: '实验进度' })
  await expect(progress).toHaveAttribute('aria-valuetext', '寻道')

  const distanceToHead = (edge: 'leading' | 'trailing') => diagram.evaluate((svg, edge) => {
    const head = svg.querySelector<SVGCircleElement>('[data-part="磁头"]')!
    const sector = svg.querySelector<SVGPathElement>('[data-part="目标扇区"]')!
    const headPoint = new DOMPoint(head.cx.baseVal.value, head.cy.baseVal.value).matrixTransform(head.getScreenCTM()!)
    const edgePoint = sector.getPointAtLength(edge === 'leading' ? sector.getTotalLength() : 0)
      .matrixTransform(sector.getScreenCTM()!)
    return Math.hypot(headPoint.x - edgePoint.x, headPoint.y - edgePoint.y)
  }, edge)

  await progress.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuetext', '等待旋转')
  expect(await distanceToHead('leading')).toBeGreaterThan(15)

  await progress.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuetext', '开始读取')
  expect(await distanceToHead('leading')).toBeLessThan(2)
  expect(await distanceToHead('trailing')).toBeGreaterThan(8)

  await progress.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuetext', '读取完成')
  expect(await distanceToHead('trailing')).toBeLessThan(2)
  await page.getByRole('button', { name: '重置实验' }).click()
  await expect(progress).toHaveAttribute('aria-valuetext', '寻道')
})

test('3D 画布在移动端和桌面铺满图示区，窄屏页面无横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/learn/hard-disk/')
  const scene = page.getByRole('img', { name: '机械硬盘寻道 3D 视图' })
  await expect(scene).toBeVisible()
  const isFullWidth = () => scene.evaluate(canvas => {
    const diagramBounds = canvas.closest('.diagram')!.getBoundingClientRect()
    const canvasBounds = canvas.getBoundingClientRect()
    return canvasBounds.left === diagramBounds.left && canvasBounds.right === diagramBounds.right
  })
  expect(await isFullWidth()).toBe(true)
  await expect(page.locator('#iops')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

  await page.setViewportSize({ width: 1440, height: 900 })
  expect(await isFullWidth()).toBe(true)
})

test('播放时盘片连续旋转，暂停后保留当前位置', async ({ page }) => {
  await page.goto('/learn/hard-disk/')
  await page.getByRole('button', { name: '俯视' }).click()
  const sector = page.getByRole('img', { name: '机械硬盘寻道俯视图' }).locator('[data-part="目标扇区"]')
  const position = () => sector.evaluate(element => (element as SVGGraphicsElement).getCTM()!.f)
  const start = await position()
  await page.getByRole('button', { name: '播放', exact: true }).click()
  await expect.poll(position).not.toBe(start)
  await page.getByRole('button', { name: '暂停', exact: true }).click()
  const paused = await position()
  await expect.poll(async () => sector.evaluate(async element => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return (element as SVGGraphicsElement).getCTM()!.f
  })).toBe(paused)
})

test('3D 视图随时间轴重绘，切换俯视后保留读取阶段', async ({ page }) => {
  await page.goto('/learn/hard-disk/')
  const scene = page.getByRole('img', { name: '机械硬盘寻道 3D 视图' })
  const progress = page.getByRole('slider', { name: '实验进度' })
  await expect(scene).toBeVisible()
  const seeking = await scene.screenshot()

  await progress.evaluate(element => {
    const slider = element as HTMLInputElement
    slider.valueAsNumber = 700
    slider.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await expect(progress).toHaveAttribute('aria-valuetext', '寻道')
  expect((await scene.screenshot()).equals(seeking)).toBe(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(async () => (await scene.screenshot()).equals(seeking)).toBe(true)

  await progress.press('ArrowRight')
  await progress.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuetext', '开始读取')
  const reading = await scene.screenshot()
  expect(reading.equals(seeking)).toBe(false)

  await page.getByRole('button', { name: '俯视' }).click()
  await expect(page.getByRole('img', { name: '机械硬盘寻道俯视图' })).toBeVisible()
  await expect(progress).toHaveAttribute('aria-valuetext', '开始读取')
  await page.getByRole('button', { name: '3D' }).click()
  await expect(scene).toBeVisible()
  expect((await scene.screenshot()).equals(reading)).toBe(true)
})

test('鼠标和键盘可调整 3D 视角，重置实验同时恢复视角和进度', async ({ page }) => {
  await page.goto('/learn/hard-disk/')
  const scene = page.getByRole('img', { name: '机械硬盘寻道 3D 视图' })
  const progress = page.getByRole('slider', { name: '实验进度' })
  await expect(scene).toBeVisible()
  const initial = await scene.screenshot()
  await progress.press('ArrowRight')
  const waiting = await scene.screenshot()
  const bounds = (await scene.boundingBox())!
  const x = bounds.x + bounds.width / 2
  const y = bounds.y + bounds.height / 2

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 40, y - 20, { steps: 4 })
  await page.mouse.up()
  const rotated = await scene.screenshot()
  expect(rotated.equals(waiting)).toBe(false)

  await page.mouse.wheel(0, -180)
  await expect.poll(async () => (await scene.screenshot()).equals(rotated)).toBe(false)
  const zoomed = await scene.screenshot()

  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(x + 65, y - 20, { steps: 4 })
  await page.mouse.up({ button: 'middle' })
  const panned = await scene.screenshot()
  expect(panned.equals(zoomed)).toBe(false)

  await scene.press('ArrowLeft')
  const keyboardRotated = await scene.screenshot()
  expect(keyboardRotated.equals(panned)).toBe(false)
  await scene.press('=')
  const keyboardZoomed = await scene.screenshot()
  expect(keyboardZoomed.equals(keyboardRotated)).toBe(false)
  await scene.press('-')
  expect((await scene.screenshot()).equals(keyboardZoomed)).toBe(false)
  await expect(progress).toHaveAttribute('aria-valuetext', '等待旋转')
  await page.getByRole('button', { name: '重置实验' }).click()
  await expect(progress).toHaveAttribute('aria-valuetext', '寻道')
  expect((await scene.screenshot()).equals(initial)).toBe(true)
})

test.describe('触屏 3D 视图', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('单指旋转，双指缩放和平移', async ({ page }) => {
    await page.goto('/learn/hard-disk/')
    const scene = page.getByRole('img', { name: '机械硬盘寻道 3D 视图' })
    await expect(scene).toBeVisible()
    const initial = await scene.screenshot()
    const bounds = (await scene.boundingBox())!
    const x = bounds.x + bounds.width / 2
    const y = bounds.y + bounds.height / 2
    const touch = await page.context().newCDPSession(page)

    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 34, y: y - 18 }] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    const rotated = await scene.screenshot()
    expect(rotated.equals(initial)).toBe(false)

    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart', touchPoints: [{ x: x - 24, y, id: 0 }, { x: x + 24, y, id: 1 }],
    })
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchMove', touchPoints: [{ x: x - 44, y, id: 0 }, { x: x + 44, y, id: 1 }],
    })
    const zoomed = await scene.screenshot()
    expect(zoomed.equals(rotated)).toBe(false)
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchMove', touchPoints: [{ x: x - 44, y: y + 25, id: 0 }, { x: x + 44, y: y + 25, id: 1 }],
    })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    expect((await scene.screenshot()).equals(zoomed)).toBe(false)
  })
})

test('WebGL 2 不可用时自动切换俯视图，时间轴仍可操作', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (target, canvas, args) => args[0] === 'webgl2' ? null : Reflect.apply(target, canvas, args),
    })
  })
  await page.goto('/learn/hard-disk/')
  await expect(page.getByRole('button', { name: '3D' })).toBeDisabled()
  await expect(page.getByRole('button', { name: '俯视' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('img', { name: '机械硬盘寻道俯视图' })).toBeVisible()
  const progress = page.getByRole('slider', { name: '实验进度' })
  await progress.press('ArrowRight')
  await expect(progress).toHaveAttribute('aria-valuetext', '等待旋转')
})
