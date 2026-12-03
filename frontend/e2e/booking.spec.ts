import { expect, test } from '@playwright/test'
import { addDays, localDay } from '../src/date'

test('desktop: real API booking, authenticated session and cancellation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByLabel('Language / Idioma').selectOption('pt')
  await expect(page.getByRole('heading', { name: /Seu próximo horário/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Agende do seu jeito' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Ponto Movimento/ })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'e2e-artifacts/desktop-home.png', fullPage: true, animations: 'disabled' })

  // The local-only showcase script seeds fictional businesses in the disposable database.
  await page.getByRole('button', { name: /Ponto Movimento/ }).first().click()
  await page.getByRole('button', { name: /Camila Rocha/ }).first().click()
  await page.getByRole('button', { name: /Avaliação física/ }).first().click()

  const bookingDay = addDays(localDay('America/Sao_Paulo'), 3)
  await page.locator('#booking-date').fill(bookingDay)
  const slot = page.getByRole('button', { name: '10:00', exact: true })
  await expect(slot).toBeVisible()
  await slot.click()
  await expect(page.getByRole('button', { name: 'Entrar para agendar' })).toBeEnabled()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'e2e-artifacts/desktop-service-selection.png', fullPage: true, animations: 'disabled' })

  await page.getByRole('button', { name: 'Entrar para agendar' }).click()
  await expect(page.getByRole('dialog', { name: 'Bem-vindo de volta' })).toBeVisible()
  await page.getByRole('button', { name: 'Primeira vez? Criar conta' }).click()

  // No shared password or real customer data is used for CI screenshots.
  const user = 'e2e_' + Date.now().toString(36)
  await page.locator('#booking-username').fill(user)
  await page.locator('#booking-password').fill('example-password-e2e-2026')
  await page.getByRole('button', { name: 'Criar conta e entrar' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('button', { name: 'Confirmar agendamento' })).toBeEnabled()

  await page.getByRole('button', { name: 'Confirmar agendamento' }).click()
  await expect(page.getByRole('heading', { name: 'Meus horários' })).toBeVisible()
  await expect(page.getByText('Agendamento demonstrativo confirmado!', { exact: false })).toBeVisible()
  await expect(page.getByText('Confirmado', { exact: true })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'e2e-artifacts/desktop-confirmed-booking.png', fullPage: true, animations: 'disabled' })

  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Cancelar agendamento' }).click()
  await expect(page.getByText('Cancelado', { exact: true })).toBeVisible()
})

test('mobile: accessible navigation, responsive calendar and usable login dialog', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByLabel('Language / Idioma').selectOption('pt')
  await expect(page.getByRole('heading', { name: /Seu próximo horário/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Agende do seu jeito' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Ponto Movimento/ })).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'e2e-artifacts/mobile-home.png', fullPage: true, animations: 'disabled' })
  await expect(page.getByRole('button', { name: /Ponto Movimento/ }).first()).toBeVisible()

  await page.getByRole('button', { name: /Ponto Movimento/ }).first().click()
  await page.getByRole('button', { name: /Camila Rocha/ }).first().click()
  await page.getByRole('button', { name: /Avaliação física/ }).first().click()
  await page.locator('#booking-date').fill(addDays(localDay('America/Sao_Paulo'), 3))
  await expect(page.getByRole('button', { name: '10:00', exact: true })).toBeVisible()

  const overflow = await page.evaluate(() =>
    Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)
  )
  expect(overflow, 'No horizontal scroll should be needed on 390px mobile').toBeLessThanOrEqual(1)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'e2e-artifacts/mobile-service-selection.png', fullPage: true, animations: 'disabled' })

  await page.getByRole('button', { name: 'Entrar / cadastrar' }).click()
  await expect(page.getByRole('dialog', { name: 'Bem-vindo de volta' })).toBeVisible()
  await expect(page.locator('#booking-username')).toBeVisible()
  await page.getByRole('button', { name: 'Fechar autenticação' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
})


test('responsive breakpoints: no horizontal overflow from 320px to wide monitors', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Language / Idioma').selectOption('pt')
  await expect(page.getByRole('heading', { name: /Seu próximo horário/ })).toBeVisible()

  for (const width of [320, 375, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow, 'Unexpected horizontal scroll at ' + width + 'px').toBeLessThanOrEqual(1)

    if (width === 320 || width === 768) {
      await page.evaluate(() => {
        document.documentElement.style.scrollBehavior = 'auto'
        window.scrollTo(0, 0)
      })
      await page.screenshot({
        path: 'e2e-artifacts/responsive-' + width + '.png',
        fullPage: false,
        animations: 'disabled'
      })
    }
  }
})


test('owner dashboard: create own business, professional, service and weekly calendar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByLabel('Language / Idioma').selectOption('pt')
  await page.getByRole('button', { name: 'Gestão' }).click()
  await expect(page.getByRole('dialog', { name: 'Bem-vindo de volta' })).toBeVisible()
  await page.getByRole('button', { name: 'Primeira vez? Criar conta' }).click()
  const username = 'ownerui_' + Date.now().toString(36)
  await page.locator('#booking-username').fill(username)
  await page.locator('#booking-password').fill('example-owner-password-2026')
  await page.getByRole('button', { name: 'Criar conta e entrar' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()

  await expect(page.getByRole('heading', { name: 'Sua agenda, sob controle.' })).toBeVisible()
  await expect(page.getByText('Você ainda não possui estabelecimentos.')).toBeVisible()

  const businessName = 'Studio do Portfólio'
  await page.getByPlaceholder('Ex.: Meu estúdio').fill(businessName)
  await page.getByRole('button', { name: 'Criar estabelecimento' }).click()
  await expect(page.getByRole('button', { name: /Studio do Portfólio/ })).toBeVisible()

  await page.getByPlaceholder('Ex.: Camila Rocha').fill('Joana Automação')
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Joana Automação' })).toBeVisible()

  await page.getByPlaceholder('Ex.: Aula individual').fill('Sessão de teste')
  await page.getByRole('button', { name: 'Cadastrar serviço' }).click()
  const service = page.locator('.owner-service').filter({ hasText: 'Sessão de teste' })
  await expect(service.getByText('Ativo')).toBeVisible()
  await service.getByRole('button', { name: 'Editar nome e preço' }).click()
  await service.getByRole('textbox', { name: 'Nome' }).fill('Sessão de mentoria')
  await service.getByRole('spinbutton', { name: 'Preço (R$)' }).fill('125')
  await service.getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.locator('.owner-service').filter({ hasText: 'Sessão de mentoria' })).toBeVisible()

  const renamed = page.locator('.owner-service').filter({ hasText: 'Sessão de mentoria' })
  await renamed.getByRole('button', { name: 'Desativar' }).click()
  await expect(renamed.getByText('Inativo')).toBeVisible()
  await renamed.getByRole('button', { name: 'Reativar' }).click()
  await expect(renamed.getByText('Ativo')).toBeVisible()

  await page.getByRole('button', { name: '+ Período' }).first().click()
  await expect(page.getByLabel('Início Segunda')).toHaveValue('09:00')
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Salvar horário semanal' }).click()
  await expect(page.getByText('Agenda semanal salva.')).toBeVisible()

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
  })
  await page.screenshot({ path: 'e2e-artifacts/desktop-owner-dashboard.png', fullPage: true, animations: 'disabled' })
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow, 'Owner dashboard should fit a 390px mobile viewport').toBeLessThanOrEqual(1)
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto'
    window.scrollTo(0, 0)
  })
  await page.screenshot({ path: 'e2e-artifacts/mobile-owner-dashboard.png', fullPage: true, animations: 'disabled' })

  await page.getByRole('button', { name: 'Sair' }).click()
  await expect(page.getByRole('heading', { name: 'Gerencie seus atendimentos' })).toBeVisible()
})


test('language selector defaults to English and persists Spanish and Portuguese', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Your next appointment/ })).toBeVisible()
  const selector = page.getByLabel('Language / Idioma')
  await expect(selector.locator('option')).toHaveText(['EN-US', 'PT-BR', 'ES'])
  await selector.selectOption('es')
  await expect(page.getByRole('heading', { name: /Tu próxima cita/ })).toBeVisible()
  await page.reload()
  await expect(selector).toHaveValue('es')
  await page.getByRole('button', { name: 'Entrar / registrarse' }).click()
  await expect(page.getByRole('dialog', { name: 'Bienvenido de nuevo' })).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar acceso' }).click()
  await selector.selectOption('pt')
  await expect(page.getByRole('heading', { name: /Seu próximo horário/ })).toBeVisible()
  await selector.selectOption('en')
  await expect(page.getByRole('heading', { name: /Your next appointment/ })).toBeVisible()
  for (const language of ['en', 'es', 'pt']) {
    await selector.selectOption(language)
    await page.setViewportSize({ width: 320, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  }
})
