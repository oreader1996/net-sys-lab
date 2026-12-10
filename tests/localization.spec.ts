import { expect, test } from '@playwright/test'

test('切换语言保留当前章节、查询参数和已完成的课程', async ({ page }) => {
  await page.goto('/learn/tcp-handshake/?source=lesson#fields')
  await page.getByRole('button', { name: '标记为完成' }).click()
  await page.getByRole('combobox', { name: '语言' }).selectOption('en')

  await expect(page).toHaveURL(/\/en\/learn\/tcp-handshake\/\?source=lesson#fields$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TCP Three-Way Handshake')
  await expect(page.getByRole('button', { name: 'Course completed' })).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(page.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh-CN')
  await expect(page).toHaveURL(/\/learn\/tcp-handshake\/\?source=lesson#fields$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TCP 三次握手')
})

test('英文搜索能从正文匹配术语并跳到对应章节', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('combobox', { name: '语言' }).selectOption('en')
  await expect(page).toHaveURL(new URL('/en/', page.url()).href)
  await expect(page.getByRole('main').getByRole('link', { name: 'Computer Networks' })).toHaveAttribute('href', '/en/subjects/network/')
  await page.getByRole('button', { name: 'Search lessons' }).click()
  await page.getByRole('searchbox').fill('application data')
  const section = page.getByRole('dialog', { name: 'Lesson search' }).getByRole('link', { name: /How do you read Seq and Ack/ })
  await expect(section).toHaveAttribute('href', '/en/learn/tcp-handshake/#fields')
  await section.click()
  await expect(page).toHaveURL(/\/en\/learn\/tcp-handshake\/#fields$/)
  await expect(page.locator('#fields')).toHaveText('How do you read Seq and Ack?')
})

test('旧首页的课程章节链接仍可打开对应章节', async ({ page }) => {
  await page.goto('/en/?source=bookmark#fields')
  await expect(page).toHaveURL(/\/en\/learn\/tcp-handshake\/\?source=bookmark#fields$/)
  await expect(page.locator(':target')).toBeInViewport()
})

test('英文 TCP 实验和练习保留协议行为并显示英文讲解', async ({ page }) => {
  await page.goto('/en/learn/tcp-handshake/')
  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(page.getByRole('heading', { name: 'Client sends SYN' })).toBeVisible()
  await expect(page.getByTestId('state-client')).toHaveText('SYN-SENT')
  await expect(page.getByTestId('packet-detail')).toContainText('Seq 1000')
  await page.getByRole('radio', { name: '5001' }).check()
  await page.getByRole('button', { name: 'Submit answer' }).click()
  await expect(page.getByRole('status')).toContainText('Correct.')
})

test('缺少课程译文时显示中文并保留英文界面和导航路径', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/en/learn/tcp-handshake/')
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  expect(fits).toBe(true)
  await page.getByRole('navigation', { name: 'Subject navigation' }).getByRole('link', { name: '计算机组成原理' }).click()
  await expect(page).toHaveURL(/\/en\/subjects\/architecture\/$/)
  const map = page.getByRole('navigation', { name: 'Course mind map' })
  await expect(map.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'zh-CN')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await map.getByRole('link', { name: '存储器层次结构', exact: true }).click()
  await expect(page).toHaveURL(/\/en\/learn\/memory-hierarchy\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('存储器层次结构')
  await expect(page.getByRole('button', { name: 'Search lessons' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Reset experiment' })).toBeVisible()
  await expect(page.locator('h1')).toHaveAttribute('lang', 'zh-CN')
  const nextLesson = page.locator('.lesson-prose').getByRole('link', { name: '缓存一致性与 MESI' })
  await expect(nextLesson).toHaveAttribute('href', '/en/learn/cache-coherence/#cache-coherence')
  await nextLesson.click()
  await expect(page).toHaveURL(/\/en\/learn\/cache-coherence\/#cache-coherence$/)
  await expect(page.getByRole('heading', { name: '多核缓存一致性', exact: true })).toBeVisible()
})

test('带重复分隔符的课程路径仍可切换到本网站的对应课程', async ({ page }) => {
  await page.goto('/en//learn/tcp-handshake/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('TCP Three-Way Handshake')
  await page.getByRole('combobox', { name: 'Language' }).selectOption('zh-CN')
  await expect(page).toHaveURL(new URL('/learn/tcp-handshake/', page.url()).href)
})

test('英文页抬头在窄屏和桌面断点处不遮挡搜索按钮', async ({ page }) => {
  await page.goto('/en/')
  const search = page.getByRole('button', { name: 'Search lessons' })
  for (const width of [320, 360, 390, 768, 900, 1024, 1199, 1200, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const subjects = page.getByRole('navigation', { name: 'Subject navigation' })
    await expect(subjects.getByRole('link', { name: 'Computer Networks' })).toBeInViewport({ ratio: 1 })
    await expect(subjects.getByRole('link', { name: '计算机组成原理' })).toBeInViewport({ ratio: 1 })
    const fits = await search.evaluate(button => {
      const searchBox = button.getBoundingClientRect()
      return [...document.querySelectorAll('.brand, .subject-nav a')].every(element => {
        const box = element.getBoundingClientRect()
        return box.right <= searchBox.left || box.top >= searchBox.bottom
      })
    })
    expect(fits, `${width}px`).toBe(true)
    const headerHeight = await page.getByRole('banner').evaluate(header => header.getBoundingClientRect().height)
    const scrollPadding = await page.locator('html').evaluate(root => parseFloat(getComputedStyle(root).scrollPaddingTop))
    expect(scrollPadding, `${width}px`).toBeGreaterThanOrEqual(headerHeight + 12)
  }
})
