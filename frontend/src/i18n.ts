export type Language = 'en' | 'pt' | 'es'
export const languageKey = 'booking-language'
export const locales: Record<Language, string> = { en: 'en-US', pt: 'pt-BR', es: 'es-ES' }
const messages: Record<string, [string, string]> = {
"Agendamentos demonstrativos": ["Demo bookings","Reservas de prueba"],
"Agenda de demonstração: descubra profissionais, veja horários disponíveis e teste reservas simuladas.": ["Booking demo: discover professionals, check availability and try simulated bookings.","Demo de reservas: descubre profesionales, consulta la disponibilidad y prueba reservas simuladas."],
  "Página inicial Agenda": [
    "Agenda home",
    "Inicio de Agenda"
  ],
  "Navegação principal": [
    "Main navigation",
    "Navegación principal"
  ],
  "Explorar": [
    "Explore",
    "Explorar"
  ],
  "Meus horários": [
    "My appointments",
    "Mis citas"
  ],
  "Gestão": [
    "Management",
    "Gestión"
  ],
  "Olá,": [
    "Hello,",
    "Hola,"
  ],
  "Sair": [
    "Log out",
    "Cerrar sesión"
  ],
  "Entrar / cadastrar": [
    "Sign in / register",
    "Entrar / registrarse"
  ],
  "DEMONSTRAÇÃO DE AGENDAMENTO": [
    "BOOKING DEMO",
    "DEMOSTRACIÓN DE RESERVAS"
  ],
  "Seu próximo horário,": [
    "Your next appointment,",
    "Tu próxima cita,"
  ],
  "sem complicação.": [
    "without the hassle.",
    "sin complicaciones."
  ],
  "Encontre profissionais, veja horários reais do sistema e faça reservas demonstrativas em poucos passos.": [
    "Find professionals, check real availability and make demo bookings in a few steps.",
    "Encuentra profesionales, consulta la disponibilidad real y reserva citas de prueba en pocos pasos."
  ],
  "Escolha o serviço": [
    "Choose a service",
    "Elige el servicio"
  ],
  "Veja a disponibilidade": [
    "Check availability",
    "Consulta la disponibilidad"
  ],
  "Confirme online": [
    "Confirm online",
    "Confirma en línea"
  ],
  "Portfólio: agendamentos fictícios, sem cobrança ou atendimento real.": [
    "Portfolio: fictional bookings, no charges or real appointments.",
    "Portafolio: citas ficticias, sin cobros ni atención real."
  ],
  "Demonstração gratuita: a primeira abertura pode demorar. Notificações e lembretes automáticos não são processados neste servidor.": [
    "Free demo: the first visit may take a while. Automatic notifications and reminders are not processed on this server.",
    "Demo gratuita: la primera visita puede tardar. Las notificaciones y los recordatorios automáticos no se procesan en este servidor."
  ],
  "Seu tempo bem planejado": [
    "Your time, well planned",
    "Tu tiempo bien planificado"
  ],
  "Horário reservado": [
    "Appointment booked",
    "Cita reservada"
  ],
  "Prático e organizado": [
    "Simple and organized",
    "Práctico y organizado"
  ],
  "Fechar aviso": [
    "Dismiss notice",
    "Cerrar aviso"
  ],
  "Fechar erro": [
    "Dismiss error",
    "Cerrar error"
  ],
  "Gerencie seus atendimentos": [
    "Manage your appointments",
    "Gestiona tus citas"
  ],
  "Entre ou crie uma conta fictícia para cadastrar estabelecimentos, profissionais e serviços.": [
    "Sign in or create a demo account to add businesses, professionals and services.",
    "Entra o crea una cuenta de prueba para añadir negocios, profesionales y servicios."
  ],
  "Entrar para gerenciar": [
    "Sign in to manage",
    "Entrar para gestionar"
  ],
  "COMECE POR AQUI": [
    "START HERE",
    "EMPIEZA AQUÍ"
  ],
  "Agende do seu jeito": [
    "Book your way",
    "Reserva a tu manera"
  ],
  "Você escolhe o serviço. A disponibilidade vem diretamente da API.": [
    "Choose a service. Availability comes directly from the API.",
    "Elige el servicio. La disponibilidad viene directamente de la API."
  ],
  "3 etapas simples": [
    "3 simple steps",
    "3 pasos sencillos"
  ],
  "Escolha um estabelecimento": [
    "Choose a business",
    "Elige un negocio"
  ],
  "Explore os locais cadastrados.": [
    "Explore the listed businesses.",
    "Explora los negocios registrados."
  ],
  "Carregando estabelecimentos...": [
    "Loading businesses...",
    "Cargando negocios..."
  ],
  "Nenhum estabelecimento cadastrado ainda. Para experimentar localmente, inicie a API e execute o script demonstrativo explicado no README.": [
    "No businesses yet. To try locally, start the API and run the demo script described in the README.",
    "Todavía no hay negocios. Para probar en local, inicia la API y ejecuta el script de demostración del README."
  ],
  "Profissional e serviço": [
    "Professional and service",
    "Profesional y servicio"
  ],
  "Selecione quem vai atender e o que deseja agendar.": [
    "Choose your professional and the service you want to book.",
    "Elige el profesional y el servicio que deseas reservar."
  ],
  "Carregando profissionais...": [
    "Loading professionals...",
    "Cargando profesionales..."
  ],
  "Ainda não há profissionais disponíveis neste estabelecimento.": [
    "No professionals are available at this business yet.",
    "Todavía no hay profesionales disponibles en este negocio."
  ],
  "Ver serviços": [
    "View services",
    "Ver servicios"
  ],
  "Serviços disponíveis": [
    "Available services",
    "Servicios disponibles"
  ],
  "Carregando serviços...": [
    "Loading services...",
    "Cargando servicios..."
  ],
  "Nenhum serviço ativo foi cadastrado.": [
    "No active services have been added.",
    "No se han registrado servicios activos."
  ],
  "minutos": [
    "minutes",
    "minutos"
  ],
  "Encontre seu horário": [
    "Find your time",
    "Encuentra tu horario"
  ],
  "Escolha uma data e veja as vagas confirmadas pelo servidor.": [
    "Choose a date to see availability confirmed by the server.",
    "Elige una fecha y consulta los horarios confirmados por el servidor."
  ],
  "Dia do atendimento": [
    "Appointment date",
    "Fecha de la cita"
  ],
  "Exibindo horários no fuso:": [
    "Showing times in:",
    "Horarios en:"
  ],
  ". Reservas disponíveis para os próximos 90 dias.": [
    ". Bookings are available for the next 90 days.",
    ". Reservas disponibles para los próximos 90 días."
  ],
  "Hoje": [
    "Today",
    "Hoy"
  ],
  "Consultando a agenda...": [
    "Checking availability...",
    "Consultando la agenda..."
  ],
  "Nenhum horário disponível nesta data. Experimente outro dia.": [
    "No available times on this date. Try another day.",
    "No hay horarios disponibles en esta fecha. Prueba otro día."
  ],
  "Horários disponíveis": [
    "Available times",
    "Horarios disponibles"
  ],
  "SEU AGENDAMENTO": [
    "YOUR BOOKING",
    "TU RESERVA"
  ],
  "Resumo da reserva": [
    "Booking summary",
    "Resumen de la reserva"
  ],
  "Estabelecimento": [
    "Business",
    "Negocio"
  ],
  "Escolha um local": [
    "Choose a business",
    "Elige un negocio"
  ],
  "Profissional": [
    "Professional",
    "Profesional"
  ],
  "A definir": [
    "Not selected",
    "Por definir"
  ],
  "Serviço": [
    "Service",
    "Servicio"
  ],
  "Data e horário": [
    "Date and time",
    "Fecha y hora"
  ],
  "Escolha um horário": [
    "Choose a time",
    "Elige un horario"
  ],
  "Preço informado": [
    "Listed price",
    "Precio indicado"
  ],
  "Confirmando...": [
    "Confirming...",
    "Confirmando..."
  ],
  "Confirmar agendamento": [
    "Confirm booking",
    "Confirmar reserva"
  ],
  "Entrar para agendar": [
    "Sign in to book",
    "Entrar para reservar"
  ],
  "Sem pagamento. A vaga só será reservada quando a API confirmar o pedido. Preços são demonstrativos.": [
    "No payment. Your slot is reserved only when the API confirms the request. Prices are for demonstration.",
    "Sin pago. El horario se reserva solo cuando la API confirma la solicitud. Los precios son de demostración."
  ],
  "SUA AGENDA": [
    "YOUR SCHEDULE",
    "TU AGENDA"
  ],
  "Consulte e cancele reservas fictícias da sua conta.": [
    "View and cancel demo bookings in your account.",
    "Consulta y cancela reservas ficticias de tu cuenta."
  ],
  "Entre para ver seus agendamentos": [
    "Sign in to view your appointments",
    "Entra para ver tus citas"
  ],
  "Suas reservas são privadas e acessíveis apenas com a sua conta.": [
    "Your bookings are private and accessible only through your account.",
    "Tus reservas son privadas y solo accesibles desde tu cuenta."
  ],
  "Carregando agendamentos...": [
    "Loading appointments...",
    "Cargando citas..."
  ],
  "Sem agendamentos por enquanto": [
    "No appointments yet",
    "Todavía no tienes citas"
  ],
  "Explore os estabelecimentos e escolha seu primeiro horário.": [
    "Explore businesses and choose your first appointment.",
    "Explora los negocios y elige tu primera cita."
  ],
  "Explorar serviços": [
    "Explore services",
    "Explorar servicios"
  ],
  "Confirmado": [
    "Confirmed",
    "Confirmado"
  ],
  "Cancelado": [
    "Cancelled",
    "Cancelado"
  ],
  "Duração:": [
    "Duration:",
    "Duración:"
  ],
  "Exibido no horário local deste dispositivo.": [
    "Displayed in this device's local time.",
    "Se muestra en la hora local de este dispositivo."
  ],
  "Cancelar agendamento": [
    "Cancel appointment",
    "Cancelar cita"
  ],
  "Feito para demonstrar tecnologia.": [
    "Built to showcase technology.",
    "Creado para demostrar tecnología."
  ],
  "Projeto de portfólio · Nenhum agendamento ou cobrança real.": [
    "Portfolio project · No real appointments or charges.",
    "Proyecto de portafolio · Sin citas ni cobros reales."
  ],
  "Fechar autenticação": [
    "Close sign-in",
    "Cerrar acceso"
  ],
  "ACESSO SEGURO": [
    "SECURE ACCESS",
    "ACCESO SEGURO"
  ],
  "Crie sua conta": [
    "Create your account",
    "Crea tu cuenta"
  ],
  "Bem-vindo de volta": [
    "Welcome back",
    "Bienvenido de nuevo"
  ],
  "Use dados fictícios para testar o agendamento.": [
    "Use fictional data to test booking.",
    "Usa datos ficticios para probar las reservas."
  ],
  "Entre na sua conta de demonstração para continuar.": [
    "Sign in to your demo account to continue.",
    "Entra en tu cuenta de prueba para continuar."
  ],
  "Usuário": [
    "Username",
    "Usuario"
  ],
  "3 a 40 caracteres: letras minúsculas, números ou _.": [
    "3 to 40 characters: lowercase letters, numbers or _.",
    "De 3 a 40 caracteres: letras minúsculas, números o _."
  ],
  "Senha": [
    "Password",
    "Contraseña"
  ],
  "A API exige pelo menos 12 caracteres. Use uma senha exclusiva para testes.": [
    "The API requires at least 12 characters. Use a unique test password.",
    "La API exige al menos 12 caracteres. Usa una contraseña exclusiva de prueba."
  ],
  "Verificando...": [
    "Checking...",
    "Verificando..."
  ],
  "Criar conta e entrar": [
    "Create account and sign in",
    "Crear cuenta y entrar"
  ],
  "Entrar e continuar": [
    "Sign in and continue",
    "Entrar y continuar"
  ],
  "Primeira vez? Criar conta": [
    "First time? Create an account",
    "¿Primera vez? Crear cuenta"
  ],
  "Já tenho conta. Entrar": [
    "Already have an account? Sign in",
    "¿Ya tienes cuenta? Entra"
  ],
  "O token de acesso permanece apenas na memória desta aba e expira conforme o servidor.": [
    "The access token stays in this tab's memory only and expires according to server settings.",
    "El token de acceso permanece solo en la memoria de esta pestaña y caduca según el servidor."
  ],
  "Acesso à gestão liberado.": [
    "Management access granted.",
    "Acceso a gestión habilitado."
  ],
  "Conta conectada. Agora você pode confirmar seu agendamento.": [
    "Signed in. You can now confirm your appointment.",
    "Sesión iniciada. Ya puedes confirmar tu cita."
  ],
  "Sessão encerrada neste navegador.": [
    "Signed out of this browser.",
    "Sesión cerrada en este navegador."
  ],
  "Agendamento demonstrativo confirmado! Código:": [
    "Demo booking confirmed! Code:",
    "¡Reserva de prueba confirmada! Código:"
  ],
  "Cancelar este agendamento demonstrativo?": [
    "Cancel this demo appointment?",
    "¿Cancelar esta cita de prueba?"
  ],
  "Agendamento cancelado. A fila de espera poderá receber essa vaga.": [
    "Appointment cancelled. The waitlist may receive this slot.",
    "Cita cancelada. La lista de espera podría recibir este horario."
  ],
  "Não foi possível completar a solicitação.": [
    "Unable to complete the request.",
    "No se pudo completar la solicitud."
  ],
  "Não foi possível concluir a operação.": [
    "Unable to complete the operation.",
    "No se pudo completar la operación."
  ],
  "Sessão inválida ou expirada. Entre novamente.": [
    "Invalid or expired session. Please sign in again.",
    "Sesión inválida o caducada. Entra de nuevo."
  ],
  "Este horário não está mais disponível. Escolha outro.": [
    "This slot is no longer available. Choose another.",
    "Este horario ya no está disponible. Elige otro."
  ],
  "Muitas tentativas. Tente novamente mais tarde.": [
    "Too many attempts. Try again later.",
    "Demasiados intentos. Inténtalo más tarde."
  ],
  "O servidor não está disponível. Tente novamente mais tarde.": [
    "The server is unavailable. Try again later.",
    "El servidor no está disponible. Inténtalo más tarde."
  ],
  "Não foi possível concluir a solicitação.": [
    "Unable to complete the request.",
    "No se pudo completar la solicitud."
  ],
  "Falha de conexão. Confira se a API está disponível.": [
    "Connection failed. Check that the API is available.",
    "Error de conexión. Comprueba que la API esté disponible."
  ],
  "Segunda": [
    "Monday",
    "Lunes"
  ],
  "Terça": [
    "Tuesday",
    "Martes"
  ],
  "Quarta": [
    "Wednesday",
    "Miércoles"
  ],
  "Quinta": [
    "Thursday",
    "Jueves"
  ],
  "Sexta": [
    "Friday",
    "Viernes"
  ],
  "Sábado": [
    "Saturday",
    "Sábado"
  ],
  "Domingo": [
    "Sunday",
    "Domingo"
  ],
  "O limite é de 28 períodos de atendimento por profissional.": [
    "The limit is 28 working periods per professional.",
    "El límite es de 28 períodos de trabajo por profesional."
  ],
  "Cada período deve ter início antes do fim e usar intervalos de 15 minutos.": [
    "Each period must start before it ends and use 15-minute increments.",
    "Cada período debe comenzar antes de terminar y usar intervalos de 15 minutos."
  ],
  "Existem períodos sobrepostos. Ajuste os horários antes de salvar.": [
    "Periods overlap. Adjust the times before saving.",
    "Hay períodos superpuestos. Ajusta los horarios antes de guardar."
  ],
  "Estabelecimento criado. Agora adicione um profissional.": [
    "Business created. Now add a professional.",
    "Negocio creado. Ahora añade un profesional."
  ],
  "Profissional cadastrado.": [
    "Professional added.",
    "Profesional registrado."
  ],
  "A duração precisa ser um múltiplo de 15, entre 15 e 240 minutos.": [
    "Duration must be a multiple of 15, between 15 and 240 minutes.",
    "La duración debe ser múltiplo de 15, entre 15 y 240 minutos."
  ],
  "Informe um preço válido.": [
    "Enter a valid price.",
    "Introduce un precio válido."
  ],
  "Serviço cadastrado.": [
    "Service added.",
    "Servicio registrado."
  ],
  "Serviço desativado para novas reservas.": [
    "Service disabled for new bookings.",
    "Servicio desactivado para nuevas reservas."
  ],
  "Serviço reativado.": [
    "Service reactivated.",
    "Servicio reactivado."
  ],
  "Informe um valor válido para o serviço.": [
    "Enter a valid service price.",
    "Introduce un precio válido para el servicio."
  ],
  "Serviço atualizado. Reservas já existentes mantêm seus preços originais.": [
    "Service updated. Existing bookings retain their original prices.",
    "Servicio actualizado. Las reservas existentes conservan sus precios originales."
  ],
  "Limite de 28 períodos por profissional.": [
    "Limit of 28 periods per professional.",
    "Límite de 28 períodos por profesional."
  ],
  "Substituir toda a escala semanal deste profissional pelos períodos exibidos?": [
    "Replace this professional's entire weekly schedule with the displayed periods?",
    "¿Sustituir toda la agenda semanal de este profesional por los períodos mostrados?"
  ],
  "Agenda semanal salva. Os horários disponíveis foram atualizados.": [
    "Weekly schedule saved. Available times have been updated.",
    "Agenda semanal guardada. Se actualizaron los horarios disponibles."
  ],
  "PAINEL DO ESTABELECIMENTO": [
    "BUSINESS DASHBOARD",
    "PANEL DEL NEGOCIO"
  ],
  "Sua agenda, sob controle.": [
    "Your schedule, under control.",
    "Tu agenda, bajo control."
  ],
  "Cadastre profissionais, organize serviços e configure horários. Todas as alterações passam pela API, com as permissões da sua conta.": [
    "Add professionals, organize services and set working hours. All changes go through the API with your account permissions.",
    "Registra profesionales, organiza servicios y configura horarios. Todos los cambios pasan por la API con los permisos de tu cuenta."
  ],
  "Demonstração de portfólio · Sem atendimento comercial real": [
    "Portfolio demo · No real commercial appointments",
    "Demo de portafolio · Sin atención comercial real"
  ],
  "Fechar sucesso": [
    "Dismiss success message",
    "Cerrar mensaje de éxito"
  ],
  "Meus estabelecimentos": [
    "My businesses",
    "Mis negocios"
  ],
  "Somente locais vinculados à sua conta.": [
    "Only businesses linked to your account.",
    "Solo negocios vinculados a tu cuenta."
  ],
  "Buscando estabelecimentos...": [
    "Loading businesses...",
    "Cargando negocios..."
  ],
  "Seus estabelecimentos": [
    "Your businesses",
    "Tus negocios"
  ],
  "Você ainda não possui estabelecimentos. Comece criando um abaixo.": [
    "You have no businesses yet. Create one below.",
    "Todavía no tienes negocios. Crea uno abajo."
  ],
  "Adicionar estabelecimento": [
    "Add a business",
    "Añadir negocio"
  ],
  "Nome": [
    "Name",
    "Nombre"
  ],
  "Ex.: Meu estúdio": [
    "E.g. My studio",
    "Ej.: Mi estudio"
  ],
  "Fuso horário": [
    "Time zone",
    "Zona horaria"
  ],
  "Lisboa": [
    "Lisbon",
    "Lisboa"
  ],
  "Criar estabelecimento": [
    "Create business",
    "Crear negocio"
  ],
  "Equipe e profissionais": [
    "Team and professionals",
    "Equipo y profesionales"
  ],
  "Estabelecimento:": [
    "Business:",
    "Negocio:"
  ],
  "Profissionais para gerenciar": [
    "Professionals to manage",
    "Profesionales para gestionar"
  ],
  " (inativo)": [
    " (inactive)",
    " (inactivo)"
  ],
  "Nenhum profissional cadastrado.": [
    "No professionals added.",
    "No hay profesionales registrados."
  ],
  "Adicionar profissional": [
    "Add professional",
    "Añadir profesional"
  ],
  "Ex.: Camila Rocha": [
    "E.g. Camila Rocha",
    "Ej.: Camila Rocha"
  ],
  "Adicionar": [
    "Add",
    "Añadir"
  ],
  "Serviços e valores": [
    "Services and prices",
    "Servicios y precios"
  ],
  "Profissional:": [
    "Professional:",
    "Profesional:"
  ],
  "Carregando serviços e agenda...": [
    "Loading services and schedule...",
    "Cargando servicios y agenda..."
  ],
  "Nenhum serviço cadastrado. Adicione o primeiro abaixo.": [
    "No services yet. Add the first below.",
    "No hay servicios. Añade el primero abajo."
  ],
  "Ativo": [
    "Active",
    "Activo"
  ],
  "Inativo": [
    "Inactive",
    "Inactivo"
  ],
  "Preço (R$)": [
    "Price (BRL)",
    "Precio (BRL)"
  ],
  "Salvar alterações": [
    "Save changes",
    "Guardar cambios"
  ],
  "Descartar": [
    "Discard",
    "Descartar"
  ],
  "Editar nome e preço": [
    "Edit name and price",
    "Editar nombre y precio"
  ],
  "Desativar": [
    "Disable",
    "Desactivar"
  ],
  "Reativar": [
    "Enable",
    "Reactivar"
  ],
  "Novo serviço": [
    "New service",
    "Nuevo servicio"
  ],
  "Ex.: Aula individual": [
    "E.g. Private lesson",
    "Ej.: Clase individual"
  ],
  "Duração": [
    "Duration",
    "Duración"
  ],
  "Cadastrar serviço": [
    "Add service",
    "Registrar servicio"
  ],
  "Horários de trabalho": [
    "Working hours",
    "Horario de trabajo"
  ],
  "Períodos semanais do profissional.": [
    "Professional's weekly working periods.",
    "Períodos semanales del profesional."
  ],
  "Carregando horários...": [
    "Loading working hours...",
    "Cargando horarios..."
  ],
  "+ Período": [
    "+ Period",
    "+ Período"
  ],
  "Início ": [
    "Start ",
    "Inicio "
  ],
  "até": [
    "to",
    "hasta"
  ],
  "Fim ": [
    "End ",
    "Fin "
  ],
  "Remover período de ": [
    "Remove period for ",
    "Eliminar período de "
  ],
  "Sem expediente": [
    "Day off",
    "Sin jornada"
  ],
  "Alterar horários é bloqueado pela API quando há reservas futuras confirmadas para o profissional.": [
    "The API blocks schedule changes when the professional has confirmed future bookings.",
    "La API bloquea cambios de horario cuando hay reservas futuras confirmadas."
  ],
  "Salvar horário semanal": [
    "Save weekly schedule",
    "Guardar horario semanal"
  ],
  "Reservas recebidas": [
    "Received bookings",
    "Reservas recibidas"
  ],
  "Agenda privativa de": [
    "Private calendar for",
    "Agenda privada de"
  ],
  "Carregando reservas...": [
    "Loading bookings...",
    "Cargando reservas..."
  ],
  "Nenhum agendamento até agora.": [
    "No appointments yet.",
    "Todavía no hay citas."
  ],
  "Cliente #": [
    "Customer #",
    "Cliente #"
  ],
  "Exibidas apenas as primeiras 100 reservas. Consulte a API para mais páginas.": [
    "Only the first 100 bookings are shown. See the API for more pages.",
    "Solo se muestran las primeras 100 reservas. Consulta la API para más páginas."
  ],
  "Atualizar agenda": [
    "Refresh schedule",
    "Actualizar agenda"
  ],
  "Organize os seus atendimentos": [
    "Organize your appointments",
    "Organiza tus citas"
  ],
  "Selecione ou cadastre um estabelecimento e um profissional para configurar horários, serviços e reservas.": [
    "Select or add a business and professional to configure hours, services and bookings.",
    "Selecciona o añade un negocio y un profesional para configurar horarios, servicios y reservas."
  ]
}

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(languageKey)
    if (saved === 'en' || saved === 'pt' || saved === 'es') return saved
  } catch { /* Storage may be blocked. */ }
  return 'en'
}

const serverMessages: Record<string, [string, string]> = {
  "Invalid credentials.": [
    "Credenciais inválidas.",
    "Credenciales inválidas."
  ],
  "Dependencies unavailable.": [
    "Serviços indisponíveis. Tente novamente mais tarde.",
    "Servicios no disponibles. Inténtalo más tarde."
  ],
  "Business not found.": [
    "Estabelecimento não encontrado.",
    "Negocio no encontrado."
  ],
  "Service not found.": [
    "Serviço não encontrado.",
    "Servicio no encontrado."
  ],
  "Resolve future appointments before replacing working hours.": [
    "Resolva os agendamentos futuros antes de alterar os horários de trabalho.",
    "Resuelve las citas futuras antes de modificar el horario de trabajo."
  ],
  "Block would invalidate an existing booking.": [
    "O bloqueio invalidaria uma reserva existente.",
    "El bloqueo invalidaría una reserva existente."
  ],
  "Block not found.": [
    "Bloqueio não encontrado.",
    "Bloqueo no encontrado."
  ],
  "Only future confirmed bookings can be changed.": [
    "Apenas reservas futuras confirmadas podem ser alteradas.",
    "Solo se pueden modificar reservas futuras confirmadas."
  ],
  "Duplicate record or overlapping appointment.": [
    "Registro duplicado ou agendamento conflitante.",
    "Registro duplicado o cita superpuesta."
  ],
  "Database constraint failure.": [
    "Falha de validação no banco de dados.",
    "Error de validación en la base de datos."
  ]
}

export function translate(language: Language, text: string): string {
  if (!text) return text
  const server = serverMessages[text]
  if (server) return language === 'en' ? text : server[language === 'pt' ? 0 : 1]
  if (language === 'pt') return text
  const index = language === 'en' ? 0 : 1
  const exact = messages[text]
  if (exact) return exact[index]
  const prefix = 'Agendamento demonstrativo confirmado! Código:'
  if (text.startsWith(prefix)) return messages[prefix][index] + text.slice(prefix.length)
  return text
}
