import { expect, test } from '@playwright/test'

for (const [path, title, lastScene] of [
  ['/learn/tcp-handshake/', '课前动画', '连接建立'],
  ['/learn/memory-hierarchy/', '课前动画', '数据返回'],
  ['/learn/cache-coherence/', '课前动画', '失效后重读'],
  ['/en/learn/tcp-handshake/', 'Lesson animation', 'Connection established'],
  ['/en/learn/memory-hierarchy/', 'Lesson animation', 'Data returns'],
  ['/en/learn/cache-coherence/', 'Lesson animation', 'Read after invalidation'],
]) {
  test(`${path} 播放实际配音并可跳到最后一幕`, async ({ page }) => {
    await page.goto(path)
    const film = page.getByRole('region', { name: title })
    const audio = film.locator('audio')
    await expect(audio).toHaveAttribute('preload', 'none')
    await film.getByRole('button', { name: /播放|Play/ }).click()
    await expect.poll(() => audio.evaluate((node: HTMLAudioElement) => node.currentTime)).toBeGreaterThan(0)
    await film.getByRole('button', { name: /暂停|Pause/ }).click()
    const slider = film.getByRole('slider')
    await slider.press('End')
    await expect(film.getByRole('heading', { name: lastScene })).toBeVisible()
    await expect.poll(() => audio.evaluate((node: HTMLAudioElement) => node.currentTime)).toBeGreaterThan(20)
    await expect(audio).toHaveJSProperty('paused', true)
  })
}
