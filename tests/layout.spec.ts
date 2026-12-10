import { expect, test } from '@playwright/test'

test('手机可从课程标题打开本页目录并跳到正文', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 667 })
  await page.goto('/learn/tcp-handshake/')
  const contents = page.getByText('本页目录', { exact: true }).filter({ visible: true })
  await expect(contents).toBeVisible({ timeout: 2500 })
  await contents.click()
  const navigation = page.getByRole('navigation', { name: '本页目录' })
  await navigation.getByRole('link', { name: '随堂练习' }).click()
  await expect(page).toHaveURL(/#quiz$/)
  await expect(navigation).toBeHidden()
})

test('手机查看实验时能在同一屏操作时间轴', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 })
  await page.goto('/learn/tcp-handshake/')
  const diagram = page.getByRole('img', { name: /^TCP 报文时序图/ })
  await diagram.evaluate(element => {
    const bottom = element.getBoundingClientRect().bottom + window.scrollY
    window.scrollTo(0, bottom - window.innerHeight + 10)
  })
  await expect(diagram).toBeInViewport()
  await expect(page.getByRole('slider', { name: '实验进度' })).toBeInViewport({ ratio: 1, timeout: 2500 })
})

test('实验滚出视口时暂停播放', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  const play = page.getByRole('button', { name: '播放', exact: true })
  await play.click()
  await expect(page.getByRole('button', { name: '暂停', exact: true })).toBeVisible()
  await page.locator('#quiz').evaluate(element => element.scrollIntoView())
  await expect(play).toBeAttached({ timeout: 2500 })
})

test('可直接在时序图中选择报文并查看到达后的连接状态', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  await page.getByRole('button', { name: '查看 SYN + ACK 到达' }).click({ timeout: 2500 })
  await expect(page.getByTestId('state-client')).toHaveText('ESTABLISHED')
  await expect(page.getByTestId('state-server')).toHaveText('SYN-RECEIVED')
})

test('滚动阅读时桌面目录标出当前章节', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  await page.locator('#fields').evaluate(element => element.scrollIntoView())
  await expect(page.getByRole('navigation', { name: '本页目录' }).locator('a[href="#fields"]'))
    .toHaveAttribute('aria-current', 'location', { timeout: 2500 })
})

test('课程简介随标题区宽度伸缩', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/')
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const { descriptionWidth, headerWidth } = await page.locator('.lesson-description').evaluate(element => ({
      descriptionWidth: element.getBoundingClientRect().width,
      headerWidth: element.closest('header')!.getBoundingClientRect().width,
    }))
    expect(descriptionWidth, `${width}px 视口下的课程简介宽度`).toBeCloseTo(headerWidth)
  }
})

test('随堂练习的选项文字与单选圆圈垂直居中', async ({ page }) => {
  for (const { path, option } of [
    { path: '/learn/tcp-handshake/', option: '5001' },
    { path: '/learn/memory-hierarchy/', option: '空间局部性' },
  ]) {
    await page.goto(path)
    const offset = await page.getByRole('radio', { name: option, exact: true }).evaluate(radio => {
      const code = radio.closest('label')!.querySelector('code')!
      const font = getComputedStyle(code)
      const context = document.createElement('canvas').getContext('2d')!
      context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`
      const { actualBoundingBoxAscent, actualBoundingBoxDescent } = context.measureText(code.textContent!)

      const baselineMarker = document.createElement('span')
      baselineMarker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
      code.append(baselineMarker)
      const baseline = baselineMarker.getBoundingClientRect().top
      baselineMarker.remove()

      const textCenter = baseline + (actualBoundingBoxDescent - actualBoundingBoxAscent) / 2
      const circle = radio.getBoundingClientRect()
      return Math.abs(textCenter - (circle.top + circle.height / 2))
    })
    expect(offset, option).toBeLessThanOrEqual(2)
  }
})

test('课程正文的行内代码在当前行内垂直居中', async ({ page }) => {
  await page.goto('/learn/memory-hierarchy/')
  const code = page.locator('.lesson-prose p code').filter({ hasText: /^7200 RPM$/ })
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const { codeOffset, lineOffset } = await code.evaluate(element => {
      const context = document.createElement('canvas').getContext('2d')!
      const marker = document.createElement('span')
      marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'
      const lineMarker = marker.cloneNode() as HTMLElement
      element.append(marker)
      element.after(lineMarker)

      const textCenter = (node: Element, text: string, baseline: number) => {
        const font = getComputedStyle(node)
        context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`
        const metrics = context.measureText(text)
        return baseline + (metrics.actualBoundingBoxDescent - metrics.actualBoundingBoxAscent) / 2
      }
      const codeCenter = textCenter(element, element.textContent!, marker.getBoundingClientRect().top)
      const lineCenter = textCenter(element.parentElement!, '为', lineMarker.getBoundingClientRect().top)
      const box = element.getBoundingClientRect()
      marker.remove()
      lineMarker.remove()

      return { codeOffset: Math.abs(codeCenter - box.top - box.height / 2), lineOffset: Math.abs(codeCenter - lineCenter) }
    })
    expect(codeOffset).toBeLessThanOrEqual(1.5)
    expect(lineOffset).toBeLessThanOrEqual(1.5)
  }
})

test('手机课程导航打开时隔离页面焦点，按 Escape 后恢复焦点', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/learn/tcp-handshake/')
  const trigger = page.getByRole('button', { name: '打开课程导航' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const drawer = page.getByRole('dialog', { name: '课程导航' })
  await expect(drawer.getByRole('button', { name: '关闭课程导航' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(drawer.getByRole('link', { name: 'TCP 三次握手' })).toBeFocused()
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.lesson-main, .site-header')))).toBe(false)
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()
})

for (const width of [1440, 1024, 768, 390, 360]) {
  test(`课程与 SVG 实验在 ${width}px 下保持可读`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/learn/tcp-handshake/')
    const stage = page.getByRole('region', { name: '连接建立过程' })
    if (width < 900) {
      await page.getByRole('button', { name: '打开课程导航' }).click()
      await expect(page.getByRole('navigation', { name: '课程导航' })).toBeVisible()
      await page.getByRole('link', { name: 'TCP 三次握手' }).click()
      await expect(page.getByRole('navigation', { name: '课程导航' })).toBeHidden()
    }
    for (const step of [0, 1, 2, 3]) {
      if (step) await page.getByRole('button', { name: '下一步' }).click()
      const diagram = stage.getByRole('img', { name: /^TCP 报文时序图/ })
      await expect(diagram).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      expect(await stage.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(await stage.evaluate((element) => element.clientWidth))
      const overlapping = await diagram.evaluate((svg) => {
        const labels = [...svg.querySelectorAll('text')].map(label => label.getBoundingClientRect())
        return labels.some((label, index) => labels.slice(index + 1).some(other =>
          label.left < other.right && label.right > other.left && label.top < other.bottom && label.bottom > other.top,
        ))
      })
      expect(overlapping).toBe(false)
    }
  })
}
