import { expect, test } from '@playwright/test'

test('寻道完成后，目标扇区转到磁头下方才能读出', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/learn/hard-disk/')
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

test('320 像素视口可读公式且页面无横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/learn/hard-disk/')
  await expect(page.locator('#iops')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('播放时盘片连续旋转，暂停后保留当前位置', async ({ page }) => {
  await page.goto('/learn/hard-disk/')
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
