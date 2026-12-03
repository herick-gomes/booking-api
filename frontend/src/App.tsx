import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, bookingApi } from './api'
import OwnerDashboard from './OwnerDashboard'
import { initialLanguage, languageKey, locales, translate, type Language } from './i18n'
import { addDays, formatDateTime, formatPrice, formatTime, localDay, prettyDay } from './date'
import type { Booking, Business, Professional, Service, Slot, User } from './types'

type Session = { token: string; user: User }
type Screen = 'explore' | 'appointments' | 'owner'
type AuthMode = 'login' | 'register'

const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'

function Icon({ name }: { name: 'calendar' | 'clock' | 'check' | 'arrow' }): React.ReactNode {
  if (name === 'check') return <span aria-hidden="true">✓</span>
  if (name === 'arrow') return <span aria-hidden="true">→</span>
  if (name === 'clock') return <span aria-hidden="true">◷</span>
  return <span aria-hidden="true">▦</span>
}

function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage)
  const t = (text: string) => translate(language, text)
  const locale = locales[language]
  useEffect(() => {
    document.documentElement.lang = locale
    document.title = 'Agenda • ' + translate(language, 'Agendamentos demonstrativos')
    document.querySelector('meta[name="description"]')?.setAttribute('content', translate(language, 'Agenda de demonstração: descubra profissionais, veja horários disponíveis e teste reservas simuladas.'))
    try { localStorage.setItem(languageKey, language) } catch { /* optional storage */ }
  }, [language, locale])
  const [screen, setScreen] = useState<Screen>('explore')
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null)
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [day, setDay] = useState('')
  const [slots, setSlots] = useState<Slot[]>([])
  const [chosenSlot, setChosenSlot] = useState<Slot | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [appointments, setAppointments] = useState<Booking[]>([])
  const [appointmentLoading, setAppointmentLoading] = useState(false)

  const timezone = selectedBusiness?.timezone || 'America/Sao_Paulo'
  const heroNow = new Date()
  const heroWeekday = new Intl.DateTimeFormat(locale, {
    weekday: 'long', timeZone: deviceZone
  }).format(heroNow).toUpperCase()
  const heroDay = new Intl.DateTimeFormat(locale, {
    day: '2-digit', timeZone: deviceZone
  }).format(heroNow)
  const today = localDay(timezone)
  const maxDay = addDays(today, 89)

  useEffect(() => {
    let active = true
    bookingApi.businesses()
      .then((data) => {
        if (active) {
          setBusinesses(data)
          setError('')
        }
      })
      .catch((err: unknown) => {
        if (active) setError(asMessage(err))
      })
      .finally(() => { if (active) setCatalogLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!selectedBusiness) return
    let active = true
    setLoading(true)
    bookingApi.professionals(selectedBusiness.id)
      .then((data) => { if (active) { setProfessionals(data.filter((p) => p.active)); setError('') } })
      .catch((err: unknown) => { if (active) setError(asMessage(err)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedBusiness])

  useEffect(() => {
    if (!selectedProfessional) return
    let active = true
    setLoading(true)
    bookingApi.services(selectedProfessional.id)
      .then((data) => { if (active) { setServices(data.filter((s) => s.active)); setError('') } })
      .catch((err: unknown) => { if (active) setError(asMessage(err)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedProfessional])

  useEffect(() => {
    if (!selectedService || !day) return
    let active = true
    setLoading(true)
    bookingApi.availability(selectedService.id, day)
      .then((data) => { if (active) { setSlots(data); setError('') } })
      .catch((err: unknown) => { if (active) setError(asMessage(err)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [selectedService, day])

  useEffect(() => {
    if (screen !== 'appointments' || !session) return
    let active = true
    setAppointmentLoading(true)
    bookingApi.myBookings(session.token)
      .then((data) => { if (active) { setAppointments(data); setError('') } })
      .catch((err: unknown) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) setSession(null)
        setError(asMessage(err))
      })
      .finally(() => { if (active) setAppointmentLoading(false) })
    return () => { active = false }
  }, [screen, session])

  const selectBusiness = (business: Business) => {
    setSelectedBusiness(business)
    setSelectedProfessional(null)
    setSelectedService(null)
    setProfessionals([])
    setServices([])
    setSlots([])
    setChosenSlot(null)
    setDay(localDay(business.timezone))
    setError('')
    setNotice('')
  }

  const selectProfessional = (professional: Professional) => {
    setSelectedProfessional(professional)
    setSelectedService(null)
    setServices([])
    setSlots([])
    setChosenSlot(null)
    setError('')
  }

  const selectService = (service: Service) => {
    setSelectedService(service)
    setSlots([])
    setChosenSlot(null)
    setDay((current) => current || localDay(timezone))
    setError('')
  }

  const openAuth = () => {
    setAuthError('')
    setPassword('')
    setAuthOpen(true)
  }

  const authenticate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setAuthError('')
    try {
      const trimmed = username.trim()
      if (authMode === 'register') await bookingApi.register(trimmed, password)
      const result = await bookingApi.login(trimmed, password)
      const user = await bookingApi.me(result.access_token)
      setSession({ token: result.access_token, user })
      setAuthOpen(false)
      setPassword('')
      setNotice(screen === 'owner' ? 'Acesso à gestão liberado.' : 'Conta conectada. Agora você pode confirmar seu agendamento.')
    } catch (err) {
      setAuthError(asMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    if (!session || busy) return
    setBusy(true)
    try {
      await bookingApi.logout(session.token)
    } catch {
      // In-memory token is discarded even if the server cannot be reached.
    } finally {
      setSession(null)
      setAppointments([])
      setNotice('Sessão encerrada neste navegador.')
      setBusy(false)
    }
  }

  const confirmBooking = async () => {
    if (!selectedService || !chosenSlot) return
    if (!session) { openAuth(); return }
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const booked = await bookingApi.book(selectedService.id, chosenSlot.starts_at, session.token)
      setNotice('Agendamento demonstrativo confirmado! Código: ' + booked.id)
      setChosenSlot(null)
      setScreen('appointments')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setSession(null)
        openAuth()
      }
      setError(asMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const cancelBooking = async (booking: Booking) => {
    if (!session || busy) return
    if (!window.confirm(t('Cancelar este agendamento demonstrativo?'))) return
    setBusy(true)
    setError('')
    try {
      const cancelled = await bookingApi.cancel(booking.id, session.token)
      setAppointments((items) => items.map((item) => item.id === cancelled.id ? cancelled : item))
      setNotice('Agendamento cancelado. A fila de espera poderá receber essa vaga.')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setSession(null)
      setError(asMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="container nav-layout">
          <button className="brand" type="button" onClick={() => setScreen('explore')} aria-label={t("Página inicial Agenda")}>
            <span className="brand-icon"><Icon name="calendar" /></span>
            <span>agenda<span className="brand-dot">.</span></span>
          </button>
          <nav className="nav-links" aria-label={t("Navegação principal")}>
            <button type="button" className={screen === 'explore' ? 'nav-active' : ''} onClick={() => setScreen('explore')}>{t("Explorar")}</button>
            <button type="button" className={screen === 'appointments' ? 'nav-active' : ''} onClick={() => {
              setError('')
              setScreen('appointments')
              if (!session) openAuth()
            }}>{t("Meus horários")}</button>
            <button type="button" className={screen === 'owner' ? 'nav-active' : ''}
              onClick={() => {
                setError('')
                setScreen('owner')
                if (!session) openAuth()
              }}>{t("Gestão")}</button>
          </nav>
          <div className="account-actions">
            <label className="language-switch"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><select aria-label="Language / Idioma" value={language} onChange={(event) => setLanguage(event.target.value as Language)}><option value="en" aria-label="English (US)">EN-US</option><option value="pt" aria-label="Português (Brasil)">PT-BR</option><option value="es" aria-label="Español">ES</option></select></label>
            {session ? (
              <>
                <span className="account-name" title={session.user.username}>{t("Olá,")} {session.user.username}</span>
                <button type="button" className="btn btn-outline btn-small" onClick={logout} disabled={busy}>{t("Sair")}</button>
              </>
            ) : (
              <button type="button" className="btn btn-dark btn-small" onClick={openAuth}>{t("Entrar / cadastrar")}</button>
            )}
          </div>
        </div>
      </header>

      <main>
        {screen !== 'owner' && <section className="hero">
          <div className="container hero-layout">
            <div className="hero-copy">
              <span className="eyebrow"><span className="live-dot" /> {t("DEMONSTRAÇÃO DE AGENDAMENTO")}</span>
              <h1>{t("Seu próximo horário,")} <em>{t("sem complicação.")}</em></h1>
              <p>{t("Encontre profissionais, veja horários reais do sistema e faça reservas demonstrativas em poucos passos.")}</p>
              <div className="hero-badges">
                <span><Icon name="check" /> {t("Escolha o serviço")}</span>
                <span><Icon name="check" /> {t("Veja a disponibilidade")}</span>
                <span><Icon name="check" /> {t("Confirme online")}</span>
              </div>
              <div className="hero-disclaimer">{t("Portfólio: agendamentos fictícios, sem cobrança ou atendimento real.")}
                {import.meta.env.VITE_FREE_SHOWCASE === 'true' && (
                  <span className="free-demo-note">{t("Demonstração gratuita: a primeira abertura pode demorar. Notificações e lembretes automáticos não são processados neste servidor.")}</span>
                )}
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit art-orbit-one" />
              <div className="art-orbit art-orbit-two" />
              <div className="floating-card card-one"><span>{heroWeekday}</span><strong>{heroDay}</strong><small>{t("Seu tempo bem planejado")}</small></div>
              <div className="floating-card card-two"><span className="check-bubble">✓</span><div><b>{t("Horário reservado")}</b><small>{t("Prático e organizado")}</small></div></div>
              <div className="art-spark">✳</div>
            </div>
          </div>
        </section>}

        <div className="container content">
          {notice && <div className="notice notice-success" role="status">{t(notice)}<button type="button" aria-label={t("Fechar aviso")} onClick={() => setNotice('')}>×</button></div>}
          {error && <div className="notice notice-error" role="alert">{t(error)}<button type="button" aria-label={t("Fechar erro")} onClick={() => setError('')}>×</button></div>}

          {screen === 'owner' ? (
            session ? <OwnerDashboard language={language} token={session.token} onSessionExpired={() => {
              setSession(null)
              setAppointments([])
              openAuth()
            }} /> : (
              <div className="empty-state roomy">
                <h2>{t("Gerencie seus atendimentos")}</h2>
                <p>{t("Entre ou crie uma conta fictícia para cadastrar estabelecimentos, profissionais e serviços.")}</p>
                <button type="button" className="btn btn-primary" onClick={openAuth}>{t("Entrar para gerenciar")}</button>
              </div>
            )
          ) : screen === 'explore' ? (
            <div className="layout">
              <div className="booking-flow">
                <div className="section-head">
                  <div><span className="kicker">{t("COMECE POR AQUI")}</span><h2>{t("Agende do seu jeito")}</h2><p>{t("Você escolhe o serviço. A disponibilidade vem diretamente da API.")}</p></div>
                  <span className="step-count">{t("3 etapas simples")}</span>
                </div>
                <section className="flow-panel" aria-labelledby="business-title">
                  <div className="panel-head"><span className="number">01</span><div><h3 id="business-title">{t("Escolha um estabelecimento")}</h3><p>{t("Explore os locais cadastrados.")}</p></div></div>
                  {catalogLoading ? <p className="muted" role="status">{t("Carregando estabelecimentos...")}</p> : businesses.length === 0 ? (
                    <div className="empty-state">{t("Nenhum estabelecimento cadastrado ainda. Para experimentar localmente, inicie a API e execute o script demonstrativo explicado no README.")}</div>
                  ) : (
                    <div className="choices business-grid">
                      {businesses.map((business) => (
                        <button
                          key={business.id} type="button"
                          className={'choice business-choice ' + (selectedBusiness?.id === business.id ? 'is-selected' : '')}
                          aria-pressed={selectedBusiness?.id === business.id}
                          onClick={() => selectBusiness(business)}
                        >
                          <span className="choice-symbol" aria-hidden="true">⌂</span>
                          <span><strong>{business.name}</strong><small>{business.timezone}</small></span>
                          <span className="choice-arrow" aria-hidden="true">{selectedBusiness?.id === business.id ? '✓' : '→'}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                {selectedBusiness && (
                  <section className="flow-panel" aria-labelledby="professional-title">
                    <div className="panel-head"><span className="number">02</span><div><h3 id="professional-title">{t("Profissional e serviço")}</h3><p>{t("Selecione quem vai atender e o que deseja agendar.")}</p></div></div>
                    {loading && !selectedProfessional && <p role="status" className="muted">{t("Carregando profissionais...")}</p>}
                    {professionals.length === 0 && !loading && <p className="muted">{t("Ainda não há profissionais disponíveis neste estabelecimento.")}</p>}
                    <div className="choices professional-grid">
                      {professionals.map((professional) => (
                        <button key={professional.id} type="button"
                          className={'choice pro-choice ' + (selectedProfessional?.id === professional.id ? 'is-selected' : '')}
                          aria-pressed={selectedProfessional?.id === professional.id}
                          onClick={() => selectProfessional(professional)}>
                          <span className="avatar">{professional.name.slice(0, 1).toUpperCase()}</span>
                          <span><strong>{professional.name}</strong><small>{t("Ver serviços")}</small></span>
                          <span className="choice-arrow" aria-hidden="true">→</span>
                        </button>
                      ))}
                    </div>
                    {selectedProfessional && (
                      <div className="service-list" aria-label={t("Serviços disponíveis")}>
                        {services.length === 0 && loading && <p className="muted">{t("Carregando serviços...")}</p>}
                        {services.length === 0 && !loading && <p className="muted">{t("Nenhum serviço ativo foi cadastrado.")}</p>}
                        {services.map((service) => (
                          <button key={service.id} type="button"
                            className={'service-row ' + (selectedService?.id === service.id ? 'is-selected' : '')}
                            aria-pressed={selectedService?.id === service.id}
                            onClick={() => selectService(service)}>
                            <span className="service-icon"><Icon name="clock" /></span>
                            <span className="service-info"><strong>{service.name}</strong><small>{service.duration_minutes} {t("minutos")}</small></span>
                            <span className="service-price">{formatPrice(service.price, locale)}</span>
                            <span className="radio-indicator" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {selectedService && selectedBusiness && (
                  <section className="flow-panel" aria-labelledby="availability-title">
                    <div className="panel-head"><span className="number">03</span><div><h3 id="availability-title">{t("Encontre seu horário")}</h3><p>{t("Escolha uma data e veja as vagas confirmadas pelo servidor.")}</p></div></div>
                    <label htmlFor="booking-date" className="field-label">{t("Dia do atendimento")}</label>
                    <input id="booking-date" type="date" className="date-input" value={day} min={today} max={maxDay}
                      onChange={(event) => { setDay(event.target.value); setChosenSlot(null); setSlots([]) }} />
                    <p className="date-note">{t("Exibindo horários no fuso:")} {timezone}{t(". Reservas disponíveis para os próximos 90 dias.")}</p>
                    <div className="date-actions">
                      {[0, 1, 2].map((offset) => {
                        const date = addDays(today, offset)
                        return <button key={date} type="button" className={'date-pill ' + (day === date ? 'is-selected' : '')}
                          onClick={() => { setDay(date); setChosenSlot(null); setSlots([]) }}>{offset === 0 ? t("Hoje") : prettyDay(date, locale)}</button>
                      })}
                    </div>
                    {loading ? <p className="muted" role="status">{t("Consultando a agenda...")}</p> : slots.length === 0 ? (
                      <p className="empty-state">{t("Nenhum horário disponível nesta data. Experimente outro dia.")}</p>
                    ) : (
                      <div className="slots" role="group" aria-label={t("Horários disponíveis")}>
                        {slots.map((slot) => <button type="button" key={slot.starts_at}
                          aria-pressed={chosenSlot?.starts_at === slot.starts_at}
                          className={'slot ' + (chosenSlot?.starts_at === slot.starts_at ? 'is-selected' : '')}
                          onClick={() => setChosenSlot(slot)}>{formatTime(slot.starts_at, timezone, locale)}</button>)}
                      </div>
                    )}
                  </section>
                )}
              </div>

              <aside className="summary" aria-labelledby="summary-title">
                <div className="summary-head"><span className="summary-icon"><Icon name="calendar" /></span><div><span className="kicker">{t("SEU AGENDAMENTO")}</span><h2 id="summary-title">{t("Resumo da reserva")}</h2></div></div>
                <div className="summary-item"><span>{t("Estabelecimento")}</span><strong>{selectedBusiness?.name || t("Escolha um local")}</strong></div>
                <div className="summary-item"><span>{t("Profissional")}</span><strong>{selectedProfessional?.name || t("A definir")}</strong></div>
                <div className="summary-item"><span>{t("Serviço")}</span><strong>{selectedService?.name || t("A definir")}</strong></div>
                <div className="summary-item"><span>{t("Data e horário")}</span><strong>{chosenSlot ? formatDateTime(chosenSlot.starts_at, timezone, locale) : t("Escolha um horário")}</strong></div>
                <div className="summary-total"><span>{t("Preço informado")}</span><strong>{selectedService ? formatPrice(selectedService.price, locale) : '—'}</strong></div>
                <button type="button" className="btn btn-primary btn-full" disabled={!chosenSlot || busy || loading} onClick={confirmBooking}>
                  {busy ? t("Confirmando...") : session ? t("Confirmar agendamento") : t("Entrar para agendar")} <Icon name="arrow" />
                </button>
                <p className="summary-foot">{t("Sem pagamento. A vaga só será reservada quando a API confirmar o pedido. Preços são demonstrativos.")}</p>
              </aside>
            </div>
          ) : (
            <section className="my-appointments" aria-labelledby="my-title">
              <div className="section-head"><div><span className="kicker">{t("SUA AGENDA")}</span><h2 id="my-title">{t("Meus horários")}</h2><p>{t("Consulte e cancele reservas fictícias da sua conta.")}</p></div></div>
              {!session ? (
                <div className="empty-state roomy"><h3>{t("Entre para ver seus agendamentos")}</h3><p>{t("Suas reservas são privadas e acessíveis apenas com a sua conta.")}</p>
                  <button type="button" className="btn btn-primary" onClick={openAuth}>{t("Entrar / cadastrar")}</button>
                </div>
              ) : appointmentLoading ? <p role="status" className="muted">{t("Carregando agendamentos...")}</p> : appointments.length === 0 ? (
                <div className="empty-state roomy"><h3>{t("Sem agendamentos por enquanto")}</h3><p>{t("Explore os estabelecimentos e escolha seu primeiro horário.")}</p><button className="btn btn-dark" type="button" onClick={() => setScreen('explore')}>{t("Explorar serviços")}</button></div>
              ) : (
                <div className="appointment-grid">{appointments.map((appointment) => (
                  <article className="appointment-card" key={appointment.id}>
                    <span className={'status ' + (appointment.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled')}>
                      {appointment.status === 'confirmed' ? t("Confirmado") : appointment.status === 'cancelled' ? t("Cancelado") : appointment.status}
                    </span>
                    <h3>{appointment.service_name}</h3>
                    <p className="appointment-date"><Icon name="calendar" /> {formatDateTime(appointment.starts_at, deviceZone, locale)}</p>
                    <p className="muted">{t("Duração:")} {appointment.duration_minutes} min · {formatPrice(appointment.price, locale)}</p>
                    <p className="tiny">{t("Exibido no horário local deste dispositivo.")}</p>
                    {appointment.status === 'confirmed' && new Date(appointment.starts_at).getTime() > Date.now() && (
                      <button type="button" className="btn btn-outline" onClick={() => cancelBooking(appointment)} disabled={busy}>{t("Cancelar agendamento")}</button>
                    )}
                    <div className="booking-id">ID: {appointment.id}</div>
                  </article>
                ))}</div>
              )}
            </section>
          )}
        </div>
      </main>

      <footer className="footer"><div className="container footer-layout"><span><strong>agenda.</strong> {t("Feito para demonstrar tecnologia.")}</span><span>{t("Projeto de portfólio · Nenhum agendamento ou cobrança real.")}</span></div></footer>

      {authOpen && (
        <div className="modal-backdrop">
          <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button type="button" className="modal-close" onClick={() => { setAuthOpen(false); setAuthError('') }} aria-label={t("Fechar autenticação")}>×</button>
            <span className="kicker">{t("ACESSO SEGURO")}</span>
            <h2 id="auth-title">{authMode === 'register' ? t("Crie sua conta") : t("Bem-vindo de volta")}</h2>
            <p>{authMode === 'register' ? t("Use dados fictícios para testar o agendamento.") : t("Entre na sua conta de demonstração para continuar.")}</p>
            {authError && <div className="notice notice-error" role="alert">{t(authError)}</div>}
            <form onSubmit={authenticate}>
              <label htmlFor="booking-username" className="field-label">{t("Usuário")}</label>
              <input id="booking-username" className="text-input" value={username} onChange={(e) => setUsername(e.target.value)}
                autoComplete="username" pattern="[a-z0-9_]{3,40}" title={t("3 a 40 caracteres: letras minúsculas, números ou _.")} required disabled={busy} />
              <label htmlFor="booking-password" className="field-label">{t("Senha")}</label>
              <input id="booking-password" className="text-input" type="password" minLength={12} maxLength={128}
                value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} required disabled={busy} />
              <p className="tiny">{t("A API exige pelo menos 12 caracteres. Use uma senha exclusiva para testes.")}</p>
              <button type="submit" className="btn btn-primary btn-full" disabled={busy}>
                {busy ? t("Verificando...") : authMode === 'register' ? t("Criar conta e entrar") : t("Entrar e continuar")}
              </button>
            </form>
            <button type="button" className="mode-toggle" disabled={busy} onClick={() => {
              setAuthMode((m) => m === 'login' ? 'register' : 'login'); setAuthError(''); setPassword('')
            }}>{authMode === 'login' ? t("Primeira vez? Criar conta") : t("Já tenho conta. Entrar")}</button>
            <p className="tiny centered">{t("O token de acesso permanece apenas na memória desta aba e expira conforme o servidor.")}</p>
          </section>
        </div>
      )}
    </div>
  )
}

function asMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Não foi possível completar a solicitação.'
}

export default App
