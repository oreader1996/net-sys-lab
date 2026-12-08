import { expect, test } from '@playwright/test'

test('按缩写搜索后直接打开唯一匹配的课程章节', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: '计算机缩写' }).click()
  await expect(page).toHaveURL(/\/abbreviations\/$/)

  const main = page.getByRole('main')
  const search = main.getByRole('searchbox', { name: '搜索计算机缩写' })
  await search.fill(' tcp ')
  await expect(main.getByText('Transmission Control Protocol')).toBeVisible()
  await expect(main.getByText('Central Processing Unit')).toHaveCount(0)
  await main.getByRole('link', { name: /^TCP\b/ }).click()
  await expect(page).toHaveURL(/\/learn\/tcp-handshake\/#why$/)
  await expect(page.getByRole('heading', { name: '为什么需要三次握手？' })).toBeInViewport()
})

test('按英文全称找到缩写后可从多篇带标签的课程中选择', async ({ page }) => {
  await page.goto('/en/abbreviations/')
  const main = page.getByRole('main')
  const search = main.getByRole('searchbox', { name: 'Search abbreviations' })
  await search.fill('central processing')
  await expect(main.getByText('Transmission Control Protocol')).toHaveCount(0)
  await main.getByText('CPU', { exact: true }).click()
  await expect(page).toHaveURL(/\/en\/abbreviations\/$/)
  await expect(main.getByRole('link', { name: '存储器层次结构' })).toBeVisible()
  await main.getByRole('link', { name: '缓存一致性与 MESI' }).click()
  await expect(page).toHaveURL(/\/en\/learn\/cache-coherence\/#cache-coherence$/)
  await expect(page.getByRole('heading', { name: '多核缓存一致性' })).toBeInViewport()
})

test('无匹配缩写时显示空状态，清空后恢复列表', async ({ page }) => {
  await page.goto('/abbreviations/')
  const main = page.getByRole('main')
  const search = main.getByRole('searchbox', { name: '搜索计算机缩写' })
  await search.fill('no such abbreviation')
  await expect(main.getByRole('status')).toHaveText('没有找到匹配的缩写。')
  await search.clear()
  await expect(main.getByText('Transmission Control Protocol')).toBeVisible()
})
