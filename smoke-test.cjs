const { chromium } = require('playwright')

async function main() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 } })
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('http://127.0.0.1:5126/', { waitUntil: 'networkidle' })
  await page.getByText('抽取候选记忆').click()
  await page.getByText('保存').first().click()
  await page.getByText('导出 Markdown').click()

  const exportValue = await page.locator('.export-output').inputValue()
  const vaultText = await page.locator('.vault-pane').innerText()
  await page.screenshot({ path: 'docs/screenshot.png', fullPage: true })
  await browser.close()

  const result = {
    errors,
    exportHasPack: exportValue.includes('# 交接包'),
    vaultHasSaved: vaultText.includes('加入交接包'),
    exportLength: exportValue.length,
  }

  console.log(JSON.stringify(result, null, 2))
  if (errors.length || !result.exportHasPack || !result.vaultHasSaved) {
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
