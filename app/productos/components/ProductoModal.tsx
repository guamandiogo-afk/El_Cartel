'use client'

import { useState, useRef, useEffect } from 'react'
import { X, Package, DollarSign, Archive, FileText, Plus, Pencil, Upload } from 'lucide-react'
import { crearProducto, editarProducto } from '../actions'

type Props = {
  isOpen: boolean
  onClose: () => void
  productoEditar?: any
}

export default function ProductoModal({ isOpen, onClose, productoEditar }: Props) {
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [enPromocion, setEnPromocion] = useState(productoEditar?.en_promocion ?? false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(productoEditar?.imagen_url || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setPreviewUrl(productoEditar?.imagen_url || null)
    }
  }, [isOpen, productoEditar])

  const PREDEFINED_PROMOS = [
    "Toda la semana",
    "Solo Lunes",
    "Solo Martes",
    "Solo Miércoles",
    "Solo Jueves",
    "Solo Viernes",
    "Solo Sábado",
    "Solo Domingo",
    "Solo Fines de Semana"
  ]

  const currentDesc = productoEditar?.descripcion_promocion || ''
  const isPredefined = PREDEFINED_PROMOS.includes(currentDesc) || currentDesc === ''

  const [tipoPromo, setTipoPromo] = useState(
    currentDesc === '' ? "Toda la semana" : (isPredefined ? currentDesc : "Personalizado")
  )
  const [customPromo, setCustomPromo] = useState(isPredefined ? "" : currentDesc)

  if (!isOpen) return null

  const isEdit = !!productoEditar
  const currentStock = isEdit ? (productoEditar.inventario_producto?.[0]?.cantidad ?? 0) : 0

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setErrorMsg('')

    const result = isEdit
      ? await editarProducto(productoEditar.id_producto, formData)
      : await crearProducto(formData)

    setIsLoading(false)
    if (result?.error) {
      setErrorMsg(result.error)
    } else {
      onClose()
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-brand-plomo w-full max-w-md rounded-2xl shadow-2xl border border-brand-plomo-light overflow-hidden">

        <div className="flex items-center justify-between p-5 border-b border-brand-plomo-light">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            {isEdit ? <Pencil className="w-5 h-5 text-yellow-400" /> : <Plus className="w-5 h-5 text-green-400" />}
            {isEdit ? 'Editar Producto' : 'Nuevo Producto'}
          </h2>
          <button onClick={onClose} className="p-2 text-brand-white/60 hover:text-white hover:bg-brand-plomo-light rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form action={handleSubmit} className="p-6 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 text-sm text-red-200 bg-red-900/50 border border-red-500/50 rounded-lg">{errorMsg}</div>
          )}

          {/* Foto del Producto */}
          <div className="flex flex-col items-center gap-3">
            <div 
              className="w-32 h-32 rounded-xl bg-brand-black border-2 border-brand-plomo-light flex items-center justify-center overflow-hidden relative group cursor-pointer shadow-inner shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Vista previa del producto" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-brand-white/40 group-hover:text-white transition-colors">
                  <Upload className="w-6 h-6" />
                  <span className="text-[10px] font-medium">Subir Imagen</span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="text-white text-xs font-semibold">Cambiar Foto</span>
              </div>
            </div>
            <input 
              type="file" 
              name="foto" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          {/* O pegar URL de imagen */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-medium text-brand-white/50">
              O pega un enlace de imagen (URL)
            </label>
            <input
              type="text"
              name="imagen_url"
              defaultValue={isEdit ? (productoEditar.imagen_url || '') : ''}
              placeholder="Ej. https://url-de-la-foto.com/imagen.jpg"
              onChange={(e) => setPreviewUrl(e.target.value || productoEditar?.imagen_url || null)}
              className="w-full px-4 py-2.5 bg-brand-black border border-brand-plomo-light rounded-lg text-white text-sm placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <Package className="w-4 h-4" /> Nombre del Producto
            </label>
            <input
              name="nombre_producto"
              required
              defaultValue={isEdit ? productoEditar.nombre_producto : ''}
              placeholder="Ej. Cera Mate, Shampoo Anticaída, Minoxidil..."
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Descripción (opcional)
            </label>
            <textarea
              name="descripcion"
              rows={2}
              defaultValue={isEdit ? (productoEditar.descripcion || '') : ''}
              placeholder="Ej. Cera fijadora extra fuerte, efecto mate..."
              className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Precio Regular (Bs.)
              </label>
              <input
                name="precio"
                type="number"
                step="0.01"
                min="0"
                required
                defaultValue={isEdit ? productoEditar.precio : ''}
                placeholder="Ej. 60"
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                <Archive className="w-4 h-4" /> Stock Inicial (Unidades)
              </label>
              <input
                name="stock"
                type="number"
                min="0"
                required
                defaultValue={isEdit ? currentStock : ''}
                placeholder="Ej. 10"
                className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
              />
            </div>
          </div>

          {/* Promoción Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-brand-black border border-brand-plomo-light rounded-xl">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white">¿Ofrecer Promoción / Descuento?</span>
              <span className="text-xs text-brand-white/40 mt-0.5 font-normal">Establece un precio especial temporal</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={enPromocion} 
                onChange={(e) => setEnPromocion(e.target.checked)}
                className="sr-only peer" 
              />
              <div className="w-11 h-6 bg-brand-plomo-light rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
            </label>
          </div>
          
          <input 
            type="hidden" 
            name="en_promocion" 
            value={enPromocion ? "true" : "false"} 
          />

          {enPromocion && (
            <div className="grid grid-cols-1 gap-4 p-4 bg-brand-black/30 border border-brand-plomo-light/30 rounded-xl flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" /> Precio Promocional (Bs.)
                </label>
                <input
                  name="precio_promocion"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  defaultValue={isEdit ? (productoEditar.precio_promocion || '') : ''}
                  placeholder="Ej. 45"
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-brand-white/80 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Aplicación / Etiqueta de la Promoción
                </label>
                <select
                  value={tipoPromo}
                  onChange={(e) => setTipoPromo(e.target.value)}
                  className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-brand-white/20 appearance-none font-semibold text-sm"
                >
                  <option value="Toda la semana">📅 Toda la semana</option>
                  <option value="Solo Lunes">🔹 Solo Lunes</option>
                  <option value="Solo Martes">🔹 Solo Martes</option>
                  <option value="Solo Miércoles">🔹 Solo Miércoles</option>
                  <option value="Solo Jueves">🔹 Solo Jueves</option>
                  <option value="Solo Viernes">🔹 Solo Viernes</option>
                  <option value="Solo Sábado">🔸 Solo Sábado</option>
                  <option value="Solo Domingo">🔸 Solo Domingo</option>
                  <option value="Solo Fines de Semana">🎉 Solo Fines de Semana (Sáb y Dom)</option>
                  <option value="Personalizado">✏️ Otro (Escribir personalizado...)</option>
                </select>
              </div>

              {tipoPromo === "Personalizado" && (
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-brand-white/80">
                    Escribe tu promoción personalizada
                  </label>
                  <input
                    type="text"
                    value={customPromo}
                    onChange={(e) => setCustomPromo(e.target.value)}
                    required
                    placeholder="Ej. Descuento Especial..."
                    className="w-full px-4 py-3 bg-brand-black border border-brand-plomo-light rounded-lg text-white placeholder-brand-white/30 focus:outline-none focus:ring-2 focus:ring-brand-white/20"
                  />
                </div>
              )}

              <input 
                type="hidden" 
                name="descripcion_promocion" 
                value={tipoPromo === "Personalizado" ? customPromo : tipoPromo} 
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg text-brand-white/80 hover:text-white hover:bg-brand-plomo-light transition-colors font-medium font-bold">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-6 py-2.5 rounded-lg bg-white text-brand-black font-bold hover:bg-white/90 shadow-lg transition-colors disabled:opacity-50">
              {isLoading ? 'Guardando...' : (isEdit ? 'Guardar Cambios' : 'Crear Producto')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
