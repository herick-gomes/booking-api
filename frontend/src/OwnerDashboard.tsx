import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, bookingApi } from './api'
import { formatDateTime, formatPrice } from './date'
import { locales, translate, type Language } from './i18n'
import type { Booking, Business, Professional, ScheduleWindow, Service } from './types'

type Props = { language: Language; token: string; onSessionExpired: () => void }
const weekdays = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']

function minutesToTime(minutes: number): string {
  const hour = Math.floor(minutes / 60).toString().padStart(2, '0')
  const minute = (minutes % 60).toString().padStart(2, '0')
  return hour + ':' + minute
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function checkWindows(windows: ScheduleWindow[]): string | null {
  if (windows.length > 28) return 'O limite é de 28 períodos de atendimento por profissional.'
  const sorted = [...windows].sort((a, b) => a.weekday - b.weekday || a.start_minute - b.start_minute)
  for (let index = 0; index < sorted.length; index++) {
    const current = sorted[index]
    if (current.weekday < 0 || current.weekday > 6 ||
        current.start_minute < 0 || current.end_minute > 1440 ||
        current.end_minute <= current.start_minute ||
        current.start_minute % 15 !== 0 || current.end_minute % 15 !== 0) {
      return 'Cada período deve ter início antes do fim e usar intervalos de 15 minutos.'
    }
    if (index > 0 && sorted[index - 1].weekday === current.weekday &&
        sorted[index - 1].end_minute > current.start_minute) {
      return 'Existem períodos sobrepostos. Ajuste os horários antes de salvar.'
    }
  }
  return null
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.'
}

export default function OwnerDashboard({ language, token, onSessionExpired }: Props) {
  const t = (text: string) => translate(language, text)
  const locale = locales[language]
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [activeBusinessId, setActiveBusinessId] = useState<number | null>(null)
  const [professionals, setProfessionals] = useState<Professional[]>([])
  const [activeProfessionalId, setActiveProfessionalId] = useState<number | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [windows, setWindows] = useState<ScheduleWindow[]>([])
  const [calendar, setCalendar] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [warning, setWarning] = useState('')
  const [success, setSuccess] = useState('')
  const [businessRev, setBusinessRev] = useState(0)
  const [proRev, setProRev] = useState(0)
  const [detailRev, setDetailRev] = useState(0)
  const [newBusinessName, setNewBusinessName] = useState('')
  const [newTimezone, setNewTimezone] = useState('America/Sao_Paulo')
  const [newProfessionalName, setNewProfessionalName] = useState('')
  const [newServiceName, setNewServiceName] = useState('')
  const [newDuration, setNewDuration] = useState(60)
  const [newPrice, setNewPrice] = useState('100.00')
  const [editingService, setEditingService] = useState<number | null>(null)
  const [editingName, setEditingName] = useState('')
  const [editingPrice, setEditingPrice] = useState('')

  const activeBusiness = businesses.find((item) => item.id === activeBusinessId)
  const activeProfessional = professionals.find((item) => item.id === activeProfessionalId)

  function reportError(error: unknown) {
    if (error instanceof ApiError && error.status === 401) onSessionExpired()
    setWarning(message(error))
    setSuccess('')
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    bookingApi.ownerBusinesses(token)
      .then((data) => {
        if (!active) return
        setBusinesses(data)
        setActiveBusinessId((previous) => data.some((item) => item.id === previous)
          ? previous : (data[0]?.id ?? null))
        setWarning('')
      })
      .catch((err: unknown) => { if (active) reportError(err) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token, businessRev])

  useEffect(() => {
    if (activeBusinessId === null) {
      setProfessionals([])
      setActiveProfessionalId(null)
      return
    }
    let active = true
    setDetailLoading(true)
    bookingApi.professionals(activeBusinessId)
      .then((data) => {
        if (!active) return
        // This public list is safe only because the selected business came
        // from /owner/businesses, which is already scoped to this owner.
        setProfessionals(data)
        setActiveProfessionalId((previous) => data.some((item) => item.id === previous)
          ? previous : (data[0]?.id ?? null))
      })
      .catch((err: unknown) => { if (active) reportError(err) })
      .finally(() => { if (active) setDetailLoading(false) })
    return () => { active = false }
  }, [activeBusinessId, proRev])

  useEffect(() => {
    if (activeProfessionalId === null) {
      setServices([])
      setWindows([])
      setCalendar([])
      return
    }
    let active = true
    setDetailLoading(true)
    Promise.all([
      bookingApi.ownerServices(activeProfessionalId, token),
      bookingApi.ownerHours(activeProfessionalId),
      bookingApi.ownerCalendar(activeProfessionalId, token)
    ]).then(([ownerServices, ownerHours, ownerCalendar]) => {
      if (!active) return
      setServices(ownerServices)
      setWindows(ownerHours)
      setCalendar(ownerCalendar)
      setWarning('')
    }).catch((err: unknown) => { if (active) reportError(err) })
      .finally(() => { if (active) setDetailLoading(false) })
    return () => { active = false }
  }, [activeProfessionalId, detailRev, token])

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setWarning('')
    try {
      const item = await bookingApi.createBusiness(newBusinessName.trim(), newTimezone, token)
      setNewBusinessName('')
      setActiveBusinessId(item.id)
      setActiveProfessionalId(null)
      setBusinessRev((value) => value + 1)
      setSuccess('Estabelecimento criado. Agora adicione um profissional.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  async function createProfessional(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || activeBusinessId === null) return
    setSaving(true)
    setWarning('')
    try {
      const item = await bookingApi.createProfessional(activeBusinessId, newProfessionalName.trim(), token)
      setNewProfessionalName('')
      setActiveProfessionalId(item.id)
      setProRev((value) => value + 1)
      setSuccess('Profissional cadastrado.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  async function createService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving || activeProfessionalId === null) return
    setWarning('')
    if (newDuration < 15 || newDuration > 240 || newDuration % 15 !== 0) {
      setWarning('A duração precisa ser um múltiplo de 15, entre 15 e 240 minutos.')
      return
    }
    if (!Number.isFinite(Number(newPrice)) || Number(newPrice) < 0) {
      setWarning('Informe um preço válido.')
      return
    }
    setSaving(true)
    try {
      await bookingApi.createService(activeProfessionalId, newServiceName.trim(), newDuration, Number(newPrice).toFixed(2), token)
      setNewServiceName('')
      setDetailRev((value) => value + 1)
      setSuccess('Serviço cadastrado.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  async function toggleService(service: Service) {
    if (saving) return
    setSaving(true)
    setWarning('')
    try {
      await bookingApi.updateService(service.id, { active: !service.active }, token)
      setDetailRev((value) => value + 1)
      setSuccess(service.active ? 'Serviço desativado para novas reservas.' : 'Serviço reativado.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  async function saveService(event: FormEvent<HTMLFormElement>, serviceId: number) {
    event.preventDefault()
    if (saving) return
    const value = Number(editingPrice)
    if (!Number.isFinite(value) || value < 0) {
      setWarning('Informe um valor válido para o serviço.')
      return
    }
    setSaving(true)
    setWarning('')
    try {
      await bookingApi.updateService(serviceId, {
        name: editingName.trim(),
        price: value.toFixed(2)
      }, token)
      setEditingService(null)
      setDetailRev((value) => value + 1)
      setSuccess('Serviço atualizado. Reservas já existentes mantêm seus preços originais.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  function setWindow(index: number, field: 'start_minute' | 'end_minute', value: string) {
    setWindows((before) => before.map((window, position) =>
      position === index ? { ...window, [field]: timeToMinutes(value) } : window))
  }

  function addWindow(weekday: number) {
    if (windows.length >= 28) {
      setWarning('Limite de 28 períodos por profissional.')
      return
    }
    setWindows((before) => [...before, { weekday, start_minute: 540, end_minute: 1080 }])
  }

  async function saveWindows() {
    if (saving || activeProfessionalId === null) return
    const issue = checkWindows(windows)
    if (issue) { setWarning(issue); return }
    if (!window.confirm(t('Substituir toda a escala semanal deste profissional pelos períodos exibidos?'))) return
    setWarning('')
    setSaving(true)
    try {
      await bookingApi.replaceHours(activeProfessionalId, windows, token)
      setDetailRev((value) => value + 1)
      setSuccess('Agenda semanal salva. Os horários disponíveis foram atualizados.')
    } catch (err) { reportError(err) }
    finally { setSaving(false) }
  }

  return (
    <section className="owner-screen" aria-labelledby="owner-dashboard-title">
      <div className="owner-intro">
        <span className="kicker">{t("PAINEL DO ESTABELECIMENTO")}</span>
        <h1 id="owner-dashboard-title">{t("Sua agenda, sob controle.")}</h1>
        <p>{t("Cadastre profissionais, organize serviços e configure horários. Todas as alterações passam pela API, com as permissões da sua conta.")}</p>
        <span className="owner-demo-label">{t("Demonstração de portfólio · Sem atendimento comercial real")}</span>
      </div>

      {success && <div className="notice notice-success" role="status">{t(success)}<button onClick={() => setSuccess('')} aria-label={t("Fechar sucesso")}>×</button></div>}
      {warning && <div className="notice notice-error" role="alert">{t(warning)}<button onClick={() => setWarning('')} aria-label={t("Fechar erro")}>×</button></div>}

      <div className="owner-layout">
        <div className="owner-main-column">
          <section className="owner-panel" aria-labelledby="owner-business-title">
            <div className="owner-panel-heading">
              <span className="number">01</span>
              <div><h2 id="owner-business-title">{t("Meus estabelecimentos")}</h2><p>{t("Somente locais vinculados à sua conta.")}</p></div>
            </div>
            {loading ? <p role="status" className="muted">{t("Buscando estabelecimentos...")}</p> : (
              <>
                {businesses.length > 0 ? (
                  <div className="owner-business-list" role="group" aria-label={t("Seus estabelecimentos")}>
                    {businesses.map((business) => (
                      <button key={business.id} type="button"
                        className={'owner-select-card ' + (activeBusinessId === business.id ? 'active' : '')}
                        aria-pressed={activeBusinessId === business.id}
                        onClick={() => {
                          setActiveBusinessId(business.id)
                          setActiveProfessionalId(null)
                          setWarning('')
                          setSuccess('')
                        }}>
                        <span className="owner-avatar" aria-hidden="true">⌂</span>
                        <span><strong>{business.name}</strong><small>{business.timezone}</small></span>
                        <span aria-hidden="true">{activeBusinessId === business.id ? '✓' : '→'}</span>
                      </button>
                    ))}
                  </div>
                ) : <p className="empty-state">{t("Você ainda não possui estabelecimentos. Comece criando um abaixo.")}</p>}
                <form onSubmit={createBusiness} className="owner-inline-form">
                  <h3>{t("Adicionar estabelecimento")}</h3>
                  <div className="owner-field-row">
                    <label className="owner-field">{t("Nome")}
                      <input type="text" value={newBusinessName} maxLength={100} minLength={2} required
                        onChange={(e) => setNewBusinessName(e.target.value)} placeholder={t("Ex.: Meu estúdio")} disabled={saving}/>
                    </label>
                    <label className="owner-field">{t("Fuso horário")}
                      <select value={newTimezone} onChange={(e) => setNewTimezone(e.target.value)} disabled={saving}>
                        <option value="America/Sao_Paulo">Brasília / São Paulo</option>
                        <option value="America/Manaus">Manaus</option>
                        <option value="America/Rio_Branco">Rio Branco</option>
                        <option value="Europe/Lisbon">{t("Lisboa")}</option>
                        <option value="UTC">UTC</option>
                      </select>
                    </label>
                  </div>
                  <button className="btn btn-dark" disabled={saving}>{t("Criar estabelecimento")}</button>
                </form>
              </>
            )}
          </section>

          {activeBusiness && (
            <section className="owner-panel" aria-labelledby="owner-pro-title">
              <div className="owner-panel-heading">
                <span className="number">02</span>
                <div><h2 id="owner-pro-title">{t("Equipe e profissionais")}</h2><p>{t("Estabelecimento:")} {activeBusiness.name}</p></div>
              </div>
              <div className="owner-pro-chips" role="group" aria-label={t("Profissionais para gerenciar")}>
                {professionals.map((pro) => (
                  <button key={pro.id} className={'owner-chip ' + (activeProfessionalId === pro.id ? 'active' : '')}
                    aria-pressed={activeProfessionalId === pro.id}
                    onClick={() => { setActiveProfessionalId(pro.id); setWarning(''); setSuccess('') }}>
                    {pro.name}{!pro.active && t(" (inativo)")}
                  </button>
                ))}
                {!professionals.length && <p className="muted">{t("Nenhum profissional cadastrado.")}</p>}
              </div>
              <form onSubmit={createProfessional} className="owner-inline-form">
                <h3>{t("Adicionar profissional")}</h3>
                <div className="owner-compact-form">
                  <label className="owner-field">{t("Nome")}
                    <input type="text" value={newProfessionalName} minLength={2} maxLength={100} required
                      placeholder={t("Ex.: Camila Rocha")} disabled={saving}
                      onChange={(e) => setNewProfessionalName(e.target.value)} />
                  </label>
                  <button className="btn btn-primary" disabled={saving}>{t("Adicionar")}</button>
                </div>
              </form>
            </section>
          )}

          {activeProfessional && (
            <section className="owner-panel" aria-labelledby="owner-services-title">
              <div className="owner-panel-heading">
                <span className="number">03</span>
                <div><h2 id="owner-services-title">{t("Serviços e valores")}</h2><p>{t("Profissional:")} {activeProfessional.name}</p></div>
              </div>
              {detailLoading ? <p className="muted" role="status">{t("Carregando serviços e agenda...")}</p> : (
                <div className="owner-services">
                  {services.length === 0 && <p className="muted">{t("Nenhum serviço cadastrado. Adicione o primeiro abaixo.")}</p>}
                  {services.map((service) => (
                    <article className="owner-service" key={service.id}>
                      <div className="owner-service-title">
                        <div><strong>{service.name}</strong>
                          <small>{service.duration_minutes} {t('minutos')} · {formatPrice(service.price, locale)}</small>
                        </div>
                        <span className={'status ' + (service.active ? 'status-confirmed' : 'status-cancelled')}>
                          {service.active ? t("Ativo") : t("Inativo")}
                        </span>
                      </div>
                      {editingService === service.id ? (
                        <form className="owner-edit" onSubmit={(event) => saveService(event, service.id)}>
                          <label className="owner-field">{t("Nome")}
                            <input value={editingName} minLength={2} maxLength={100} required
                              onChange={(e) => setEditingName(e.target.value)} disabled={saving}/>
                          </label>
                          <label className="owner-field">{t("Preço (R$)")}
                            <input type="number" min="0" max="9999999" step="0.01" value={editingPrice} required
                              onChange={(e) => setEditingPrice(e.target.value)} disabled={saving}/>
                          </label>
                          <div className="owner-button-row">
                            <button className="btn btn-primary btn-small" disabled={saving}>{t("Salvar alterações")}</button>
                            <button type="button" className="btn btn-outline btn-small" disabled={saving}
                              onClick={() => setEditingService(null)}>{t("Descartar")}</button>
                          </div>
                        </form>
                      ) : (
                        <div className="owner-button-row">
                          <button type="button" className="btn btn-outline btn-small" disabled={saving}
                            onClick={() => { setEditingService(service.id); setEditingName(service.name); setEditingPrice(String(service.price)) }}>
                            {t("Editar nome e preço")}
                          </button>
                          <button type="button" className="btn btn-outline btn-small" disabled={saving}
                            onClick={() => toggleService(service)}>{service.active ? t("Desativar") : t("Reativar")}</button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
              <form onSubmit={createService} className="owner-inline-form">
                <h3>{t("Novo serviço")}</h3>
                <div className="owner-field-row">
                  <label className="owner-field">{t("Nome")}
                    <input value={newServiceName} minLength={2} maxLength={100} required
                      placeholder={t("Ex.: Aula individual")} onChange={(e) => setNewServiceName(e.target.value)} disabled={saving}/>
                  </label>
                  <label className="owner-field">{t("Duração")}
                    <select value={newDuration} onChange={(e) => setNewDuration(Number(e.target.value))} disabled={saving}>
                      {[15, 30, 45, 60, 75, 90, 120, 150, 180, 240].map((duration) => (
                        <option key={duration} value={duration}>{duration} min</option>
                      ))}
                    </select>
                  </label>
                  <label className="owner-field">{t("Preço (R$)")}
                    <input type="number" min="0" max="9999999" step="0.01" value={newPrice} required
                      onChange={(e) => setNewPrice(e.target.value)} disabled={saving}/>
                  </label>
                </div>
                <button className="btn btn-primary" disabled={saving}>{t("Cadastrar serviço")}</button>
              </form>
            </section>
          )}
        </div>

        <div className="owner-side-column">
          {activeProfessional ? (
            <>
              <section className="owner-panel" aria-labelledby="owner-hours-title">
                <div className="owner-panel-heading owner-heading-compact">
                  <span className="number">04</span>
                  <div><h2 id="owner-hours-title">{t("Horários de trabalho")}</h2>
                    <p>{t("Períodos semanais do profissional.")}</p></div>
                </div>
                {detailLoading ? <p className="muted">{t("Carregando horários...")}</p> : (
                  <div className="owner-week">
                    {weekdays.map((dayName, weekday) => (
                      <div key={dayName} className="owner-weekday">
                        <div className="owner-weekday-header">
                          <strong>{t(dayName)}</strong>
                          <button type="button" className="owner-inline-link" disabled={saving}
                            onClick={() => addWindow(weekday)}>{t("+ Período")}</button>
                        </div>
                        {windows.map((window, index) => window.weekday === weekday ? (
                          <div className="owner-period" key={index}>
                            <select aria-label={t("Início ") + t(dayName)} disabled={saving}
                              value={minutesToTime(window.start_minute)}
                              onChange={(e) => setWindow(index, 'start_minute', e.target.value)}>
                              {Array.from({ length: 96 }, (_, slot) => (
                                <option key={slot} value={minutesToTime(slot * 15)}>{minutesToTime(slot * 15)}</option>
                              ))}
                            </select>
                            <span>{t("até")}</span>
                            <select aria-label={t("Fim ") + t(dayName)} disabled={saving}
                              value={minutesToTime(window.end_minute)}
                              onChange={(e) => setWindow(index, 'end_minute', e.target.value)}>
                              {Array.from({ length: 96 }, (_, slot) => (
                                <option key={slot} value={minutesToTime((slot + 1) * 15)}>{minutesToTime((slot + 1) * 15)}</option>
                              ))}
                            </select>
                            <button className="owner-remove" type="button" disabled={saving}
                              aria-label={t("Remover período de ") + t(dayName)}
                              onClick={() => setWindows((current) => current.filter((_, pos) => pos !== index))}>×</button>
                          </div>
                        ) : null)}
                        {!windows.some((window) => window.weekday === weekday) &&
                          <span className="owner-day-off">{t("Sem expediente")}</span>}
                      </div>
                    ))}
                    <p className="tiny">{t("Alterar horários é bloqueado pela API quando há reservas futuras confirmadas para o profissional.")}</p>
                    <button type="button" className="btn btn-primary btn-full" onClick={saveWindows}
                      disabled={saving}>{t("Salvar horário semanal")}</button>
                  </div>
                )}
              </section>
              <section className="owner-panel" aria-labelledby="owner-bookings-title">
                <div className="owner-panel-heading owner-heading-compact">
                  <span className="number">05</span>
                  <div><h2 id="owner-bookings-title">{t("Reservas recebidas")}</h2>
                    <p>{t("Agenda privativa de")} {activeProfessional.name}.</p></div>
                </div>
                {detailLoading ? <p className="muted">{t("Carregando reservas...")}</p> : (
                  <>
                    {calendar.length === 0 ? <p className="empty-state">{t("Nenhum agendamento até agora.")}</p> :
                      <div className="owner-calendar-list">{calendar.map((booking) => (
                        <article key={booking.id} className="owner-calendar-item">
                          <span className={'status ' + (booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled')}>
                            {booking.status === 'confirmed' ? t("Confirmado") : booking.status === 'cancelled' ? t("Cancelado") : booking.status}
                          </span>
                          <strong>{booking.service_name}</strong>
                          <span>{formatDateTime(booking.starts_at, activeBusiness?.timezone || 'America/Sao_Paulo', locale)}</span>
                          <small>{t("Cliente #")}{booking.customer_id} · {formatPrice(booking.price, locale)}</small>
                        </article>
                      ))}</div>}
                    {calendar.length === 100 && <p className="tiny">{t("Exibidas apenas as primeiras 100 reservas. Consulte a API para mais páginas.")}</p>}
                    <button type="button" className="btn btn-outline btn-full" onClick={() => setDetailRev((value) => value + 1)}
                      disabled={saving || detailLoading}>{t("Atualizar agenda")}</button>
                  </>
                )}
              </section>
            </>
          ) : (
            <section className="owner-panel owner-side-placeholder">
              <span className="owner-placeholder-icon" aria-hidden="true">▦</span>
              <h2>{t("Organize os seus atendimentos")}</h2>
              <p>{t("Selecione ou cadastre um estabelecimento e um profissional para configurar horários, serviços e reservas.")}</p>
            </section>
          )}
        </div>
      </div>
    </section>
  )
}
