'use client'

import { useState } from 'react'
import { Mail, Send, Inbox, User, MessageSquare, Clipboard, Sparkles, Check, CheckCheck } from 'lucide-react'
import { enviarMensaje, marcarMensajeLeido } from '../actions'

type Props = {
  inicialRecibidos: any[]
  inicialEnviados: any[]
  contactos: {
    barberos: any[]
    clientes: any[]
    administradores: any[]
  }
  idUsuarioActual: number
  esBarberoSolo?: boolean
}

export default function MensajesClient({ inicialRecibidos, inicialEnviados, contactos, idUsuarioActual, esBarberoSolo = false }: Props) {
  const [activeTab, setActiveTab] = useState<'recibidos' | 'enviados' | 'nuevo'>('recibidos')
  const [recibidos, setRecibidos] = useState(inicialRecibidos)
  const [enviados, setEnviados] = useState(inicialEnviados)
  
  // Form State
  const [destinatarioTipo, setDestinatarioTipo] = useState<'barbero' | 'cliente' | 'admin'>(esBarberoSolo ? 'admin' : 'barbero')
  const [idReceptor, setIdReceptor] = useState('')
  const [mensajeTexto, setMensajeTexto] = useState('')
  const [template, setTemplate] = useState('custom')
  const [objetoOlvidado, setObjetoOlvidado] = useState('')
  const [envioModo, setEnvioModo] = useState<'manual' | 'automatico'>('manual')
  
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Filtrar lista de receptores
  const receptoresDisponibles = 
    destinatarioTipo === 'barbero' ? contactos.barberos :
    destinatarioTipo === 'cliente' ? contactos.clientes : contactos.administradores

  // Manejar el cambio de plantilla
  function handleTemplateChange(tipoTemplate: string) {
    setTemplate(tipoTemplate)
    if (tipoTemplate === 'custom') {
      setMensajeTexto('')
    } else if (tipoTemplate === 'corte') {
      setMensajeTexto('¡Hola! Esperamos que estés de lo mejor. Ya pasaron 15 días desde tu último corte de cabello en EL CARTEL y queremos recordarte que ya toca renovar tu estilo. ¡Reserva tu cita hoy mismo!')
    } else if (tipoTemplate === 'limpieza') {
      setMensajeTexto('Estimado barbero, te escribimos de la administración de EL CARTEL para recordarte que hoy te toca realizar la limpieza general de tu estación y de la sucursal al finalizar la jornada. Muchas gracias por mantener el estándar de calidad.')
    } else if (tipoTemplate === 'olvido') {
      setMensajeTexto(`¡Hola! Te escribimos de la barbería EL CARTEL. Olvidaste tu ${objetoOlvidado || 'objeto personal'} en nuestro local. Pasa a recogerlo cuando gustes en el horario de atención habitual. ¡Te esperamos!`)
    }
  }

  // Actualizar texto si cambia el input de objeto olvidado
  function handleObjetoChange(valor: string) {
    setObjetoOlvidado(valor)
    if (template === 'olvido') {
      setMensajeTexto(`¡Hola! Te escribimos de la barbería EL CARTEL. Olvidaste tu ${valor || 'objeto personal'} en nuestro local. Pasa a recogerlo cuando gustes en el horario de atención habitual. ¡Te esperamos!`)
    }
  }

  async function handleMarcarLeido(id: number) {
    // Actualizar localmente
    setRecibidos(prev => prev.map(m => m.id_mensaje === id ? { ...m, leido: true } : m))
    await marcarMensajeLeido(id)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg('')
    setSuccessMsg('')

    if (!idReceptor || !mensajeTexto) {
      setErrorMsg('Faltan campos obligatorios')
      setIsLoading(false)
      return
    }

    const formData = new FormData()
    formData.append('id_receptor', idReceptor)
    
    const finalMsg = envioModo === 'automatico' 
      ? `[AUTOMÁTICO - ENVIAR CADA 15 DÍAS] ${mensajeTexto}` 
      : mensajeTexto
    formData.append('mensaje', finalMsg)

    const result = await enviarMensaje(formData)
    setIsLoading(false)

    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      setSuccessMsg('✅ Mensaje enviado correctamente')
      
      // Agregar al estado enviado de forma optimista
      const selectedContact = receptoresDisponibles.find(r => r.id_usuario === parseInt(idReceptor))
      const nuevoMensaje = {
        id_mensaje: Date.now(),
        mensaje: finalMsg,
        fecha_envio: new Date().toISOString(),
        leido: false,
        receptor: {
          nombre: selectedContact?.nombre || 'Destinatario',
          email: selectedContact?.email || ''
        }
      }
      setEnviados(prev => [nuevoMensaje, ...prev])

      // Limpiar formulario
      setIdReceptor('')
      setMensajeTexto('')
      setTemplate('custom')
      setObjetoOlvidado('')
      
      setTimeout(() => {
        setSuccessMsg('')
        setActiveTab('enviados')
      }, 1500)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex items-center justify-between mt-2">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Mail className="w-7 h-7 text-red-500" />
            Mensajería Personalizada
          </h1>
          <p className="text-sm text-brand-white/50 mt-1">
            Envía avisos de objetos olvidados, recordatorios de cortes y tareas al equipo
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-brand-plomo border border-brand-plomo-light rounded-xl p-1 max-w-md">
        <button
          onClick={() => setActiveTab('recibidos')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'recibidos' ? 'bg-brand-black text-white shadow-md' : 'text-brand-white/40 hover:text-white'
          }`}
        >
          <Inbox className="w-4 h-4" />
          Bandeja de Entrada
        </button>
        <button
          onClick={() => setActiveTab('enviados')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'enviados' ? 'bg-brand-black text-white shadow-md' : 'text-brand-white/40 hover:text-white'
          }`}
        >
          <Send className="w-4 h-4" />
          Enviados
        </button>
        <button
          onClick={() => setActiveTab('nuevo')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === 'nuevo' ? 'bg-brand-black text-white shadow-md' : 'text-brand-white/40 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Redactar Mensaje
        </button>
      </div>

      {/* Content */}
      <div className="bg-brand-plomo border border-brand-plomo-light rounded-2xl p-6 shadow-sm min-h-[400px]">
        
        {/* TAB 1: RECIBIDOS */}
        {activeTab === 'recibidos' && (
          <div className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Inbox className="w-4 h-4 text-brand-white/60" /> Mensajes Recibidos
            </h2>
            
            {recibidos.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-brand-white/30 gap-2">
                <Mail className="w-12 h-12 opacity-20" />
                <p>No tienes mensajes recibidos</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {recibidos.map((m: any) => (
                  <div 
                    key={m.id_mensaje} 
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                      m.leido 
                        ? 'bg-brand-black/30 border-brand-plomo-light/30 opacity-70' 
                        : 'bg-brand-black/85 border-red-500/20 text-white'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-white">
                          Remitente: {m.emisor?.nombre} {m.emisor?.apellido}
                        </span>
                        <span className="text-[10px] text-brand-white/40">({m.emisor?.email})</span>
                        {!m.leido && (
                          <span className="text-[9px] font-black uppercase bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                            Nuevo
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-brand-white/80 mt-2 leading-relaxed whitespace-pre-wrap">{m.mensaje}</p>
                      <p className="text-[10px] text-brand-white/40 mt-3 font-semibold">
                        Enviado el: {new Date(m.fecha_envio).toLocaleDateString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long'
                        })}
                      </p>
                    </div>

                    {!m.leido && (
                      <button 
                        onClick={() => handleMarcarLeido(m.id_mensaje)}
                        className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white rounded-lg text-xs font-bold text-emerald-400 transition-all shrink-0 cursor-pointer"
                      >
                        Marcar Leído
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ENVIADOS */}
        {activeTab === 'enviados' && (
          <div className="flex flex-col gap-4">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Send className="w-4 h-4 text-brand-white/60" /> Mensajes Enviados
            </h2>
            
            {enviados.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-brand-white/30 gap-2">
                <Send className="w-12 h-12 opacity-20" />
                <p>No has enviado ningún mensaje aún</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {enviados.map((m: any) => (
                  <div key={m.id_mensaje} className="p-4 bg-brand-black/30 border border-brand-plomo-light/30 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-brand-white/10 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-black text-brand-white/70">
                          Para: {m.receptor?.nombre}
                        </span>
                        <span className="text-[10px] text-brand-white/40">({m.receptor?.email})</span>
                      </div>
                      <p className="text-sm text-brand-white/80 mt-2 leading-relaxed whitespace-pre-wrap">{m.mensaje}</p>
                      <p className="text-[10px] text-brand-white/40 mt-3 font-semibold flex items-center gap-1.5">
                        Enviado el: {new Date(m.fecha_envio).toLocaleDateString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit',
                          day: 'numeric',
                          month: 'short'
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs shrink-0 font-bold">
                      {m.leido ? (
                        <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                          <CheckCheck className="w-4 h-4" /> Leído
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-brand-white/50 bg-brand-black border border-brand-plomo-light px-2.5 py-1 rounded-full">
                          <Check className="w-4 h-4" /> Recibido
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: NUEVO MENSAJE */}
        {activeTab === 'nuevo' && (
          <form onSubmit={handleSubmit} className="max-w-xl flex flex-col gap-5">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Redactar Nuevo Mensaje
            </h2>

            {errorMsg && (
              <div className="p-3 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-3 text-sm text-green-200 bg-green-900/50 border border-green-500/50 rounded-lg">
                {successMsg}
              </div>
            )}

            {/* Tipo de Destinatario */}
            {!esBarberoSolo && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider">Tipo de Destinatario</label>
                <div className="flex bg-brand-black border border-brand-plomo-light rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => { setDestinatarioTipo('barbero'); setIdReceptor(''); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                      destinatarioTipo === 'barbero' ? 'bg-brand-plomo text-white shadow' : 'text-brand-white/40 hover:text-white'
                    }`}
                  >
                    Barberos
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDestinatarioTipo('cliente'); setIdReceptor(''); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                      destinatarioTipo === 'cliente' ? 'bg-brand-plomo text-white shadow' : 'text-brand-white/40 hover:text-white'
                    }`}
                  >
                    Clientes Registrados
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDestinatarioTipo('admin'); setIdReceptor(''); }}
                    className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${
                      destinatarioTipo === 'admin' ? 'bg-brand-plomo text-white shadow' : 'text-brand-white/40 hover:text-white'
                    }`}
                  >
                    Administración
                  </button>
                </div>
              </div>
            )}

            {/* Seleccionar Destinatario */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Seleccionar Destinatario
              </label>
              <select
                value={idReceptor}
                onChange={e => setIdReceptor(e.target.value)}
                required
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold cursor-pointer"
              >
                <option value="">Selecciona una persona...</option>
                {receptoresDisponibles.map(r => (
                  <option key={r.id_usuario} value={r.id_usuario}>
                    {r.nombre} ({r.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Modo de Envío */}
            {!esBarberoSolo && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider">Modo de Envío</label>
                <select
                  value={envioModo}
                  onChange={e => setEnvioModo(e.target.value as 'manual' | 'automatico')}
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold cursor-pointer"
                >
                  <option value="manual">📩 Envío Manual Único (Inmediato)</option>
                  <option value="automatico">🤖 Envío Automático Programado (Cada 15 Días)</option>
                </select>
                {envioModo === 'automatico' && (
                  <p className="text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-lg animate-in fade-in duration-200">
                    ℹ️ Modo Automático Activo: El sistema enviará automáticamente este recordatorio al cliente cada 15 días hábiles a partir de hoy.
                  </p>
                )}
              </div>
            )}

            {/* Selección de Plantillas */}
            {!esBarberoSolo && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider flex items-center gap-1.5">
                  <Clipboard className="w-3.5 h-3.5" /> Plantillas Predefinidas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleTemplateChange('custom')}
                    className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                      template === 'custom'
                        ? 'bg-brand-black border-brand-white/20 text-white shadow-lg'
                        : 'bg-brand-black/30 border-brand-plomo-light/30 text-brand-white/50 hover:border-brand-plomo-light/80 hover:text-brand-white'
                    }`}
                  >
                    ✍️ Texto Libre
                  </button>
                  {destinatarioTipo === 'cliente' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleTemplateChange('olvido')}
                        className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                          template === 'olvido'
                            ? 'bg-brand-black border-brand-white/20 text-white shadow-lg'
                            : 'bg-brand-black/30 border-brand-plomo-light/30 text-brand-white/50 hover:border-brand-plomo-light/80 hover:text-brand-white'
                        }`}
                      >
                        🧥 Objeto Olvidado
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTemplateChange('corte')}
                        className={`p-3 text-xs font-bold rounded-xl border text-center transition-all col-span-2 ${
                          template === 'corte'
                            ? 'bg-brand-black border-brand-white/20 text-white shadow-lg'
                            : 'bg-brand-black/30 border-brand-plomo-light/30 text-brand-white/50 hover:border-brand-plomo-light/80 hover:text-brand-white'
                        }`}
                      >
                        ✂️ Recordatorio de Corte (15 días)
                      </button>
                    </>
                  )}
                  {destinatarioTipo === 'barbero' && (
                    <button
                      type="button"
                      onClick={() => handleTemplateChange('limpieza')}
                      className={`p-3 text-xs font-bold rounded-xl border text-center transition-all col-span-2 ${
                        template === 'limpieza'
                          ? 'bg-brand-black border-brand-white/20 text-white shadow-lg'
                          : 'bg-brand-black/30 border-brand-plomo-light/30 text-brand-white/50 hover:border-brand-plomo-light/80 hover:text-brand-white'
                      }`}
                    >
                      🧹 Tarea de Limpieza
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Input Extra para Objeto Olvidado */}
            {template === 'olvido' && (
              <div className="flex flex-col gap-2 animate-in fade-in-50 duration-200">
                <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider">¿Qué objeto se olvidó?</label>
                <input
                  type="text"
                  value={objetoOlvidado}
                  onChange={e => handleObjetoChange(e.target.value)}
                  placeholder="Ej. gorra azul, abrigo negro, llaves"
                  required
                  className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-brand-white/20 transition-all"
                />
              </div>
            )}

            {/* Mensaje */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-brand-white/60 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Mensaje
              </label>
              <textarea
                value={mensajeTexto}
                onChange={e => setMensajeTexto(e.target.value)}
                required
                rows={5}
                placeholder="Escribe el contenido del aviso aquí..."
                className="w-full px-4 py-3 bg-brand-black/50 border border-brand-plomo-light/50 rounded-xl text-white text-sm placeholder-brand-white/20 focus:outline-none focus:ring-2 focus:ring-brand-white/20 resize-none leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !idReceptor || !mensajeTexto}
              className="w-full py-3.5 bg-white text-brand-black font-extrabold rounded-xl hover:bg-emerald-500 hover:text-white transition-all duration-300 shadow-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-45"
            >
              {isLoading ? 'Enviando...' : 'Enviar Mensaje'}
            </button>

          </form>
        )}

      </div>
    </div>
  )
}
