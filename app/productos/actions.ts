'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function crearProducto(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre_producto = formData.get('nombre_producto') as string
  const descripcion = formData.get('descripcion') as string
  const precio = parseFloat(formData.get('precio') as string)
  const stock = parseInt(formData.get('stock') as string)
  const en_promocion = formData.get('en_promocion') === 'true'
  const precio_promocion_val = formData.get('precio_promocion') as string
  const precio_promocion = precio_promocion_val ? parseFloat(precio_promocion_val) : null
  const descripcion_promocion = formData.get('descripcion_promocion') as string
  const foto = formData.get('foto') as File
  let imagen_url = formData.get('imagen_url') as string || null

  if (!nombre_producto || isNaN(precio) || isNaN(stock)) {
    return { error: 'Faltan campos obligatorios (nombre, precio, stock)' }
  }

  // Subir foto si existe
  if (foto && foto.size > 0) {
    const fileExt = foto.name.split('.').pop()
    const fileName = `prod-${Date.now()}-${Math.random()}.${fileExt}`
    const { error: uploadError, data: uploadData } = await supabase.storage.from('perfiles').upload(fileName, foto)
    if (uploadError) {
      console.error('Supabase upload error:', uploadError)
      return { error: 'Error al subir imagen: ' + uploadError.message }
    }
    if (uploadData) {
      const { data: publicUrlData } = supabase.storage.from('perfiles').getPublicUrl(fileName)
      imagen_url = publicUrlData.publicUrl
    }
  }

  // 1. Insertar el producto
  const { data: prod, error: prodError } = await supabase
    .from('producto')
    .insert({
      nombre_producto,
      descripcion: descripcion || null,
      precio,
      en_promocion,
      precio_promocion: en_promocion ? precio_promocion : null,
      descripcion_promocion: en_promocion ? (descripcion_promocion || null) : null,
      imagen_url
    })
    .select('id_producto')
    .single()

  if (prodError || !prod) {
    return { error: 'Error al crear producto: ' + prodError?.message }
  }

  // 2. Vincular con stock inicial en la primera sucursal disponible
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (sucursal) {
    const { error: invError } = await supabase
      .from('inventario_producto')
      .insert({
        id_sucursal: sucursal.id_sucursal,
        id_producto: prod.id_producto,
        cantidad: stock,
        nivel_minimo: 3
      })
    if (invError) {
      console.error('Error al insertar inventario:', invError)
    }
  }

  revalidatePath('/productos')
  revalidatePath('/')
  revalidatePath('/ventas')
  return { success: true }
}

export async function editarProducto(id_producto: number, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const nombre_producto = formData.get('nombre_producto') as string
  const descripcion = formData.get('descripcion') as string
  const precio = parseFloat(formData.get('precio') as string)
  const stock = parseInt(formData.get('stock') as string)
  const en_promocion = formData.get('en_promocion') === 'true'
  const precio_promocion_val = formData.get('precio_promocion') as string
  const precio_promocion = precio_promocion_val ? parseFloat(precio_promocion_val) : null
  const descripcion_promocion = formData.get('descripcion_promocion') as string
  const foto = formData.get('foto') as File
  let imagen_url = formData.get('imagen_url') as string || null

  if (!nombre_producto || isNaN(precio) || isNaN(stock)) {
    return { error: 'Faltan campos obligatorios' }
  }

  // Subir foto si existe
  if (foto && foto.size > 0) {
    const fileExt = foto.name.split('.').pop()
    const fileName = `prod-${Date.now()}-${Math.random()}.${fileExt}`
    const { error: uploadError, data: uploadData } = await supabase.storage.from('perfiles').upload(fileName, foto)
    if (uploadError) {
      console.error('Supabase upload error:', uploadError)
      return { error: 'Error al subir imagen: ' + uploadError.message }
    }
    if (uploadData) {
      const { data: publicUrlData } = supabase.storage.from('perfiles').getPublicUrl(fileName)
      imagen_url = publicUrlData.publicUrl
    }
  }

  // 1. Actualizar producto
  const { error: prodError } = await supabase
    .from('producto')
    .update({
      nombre_producto,
      descripcion: descripcion || null,
      precio,
      en_promocion,
      precio_promocion: en_promocion ? precio_promocion : null,
      descripcion_promocion: en_promocion ? (descripcion_promocion || null) : null,
      imagen_url
    })
    .eq('id_producto', id_producto)

  if (prodError) return { error: 'Error al actualizar producto: ' + prodError.message }

  // 2. Actualizar o insertar inventario
  const { data: sucursal } = await supabase.from('sucursal').select('id_sucursal').limit(1).single()
  if (sucursal) {
    const { data: existing } = await supabase
      .from('inventario_producto')
      .select('id_inventario')
      .eq('id_producto', id_producto)
      .eq('id_sucursal', sucursal.id_sucursal)
      .single()

    if (existing) {
      await supabase
        .from('inventario_producto')
        .update({ cantidad: stock })
        .eq('id_inventario', existing.id_inventario)
    } else {
      await supabase
        .from('inventario_producto')
        .insert({
          id_sucursal: sucursal.id_sucursal,
          id_producto,
          cantidad: stock,
          nivel_minimo: 3
        })
    }
  }

  revalidatePath('/productos')
  revalidatePath('/')
  revalidatePath('/ventas')
  return { success: true }
}

export async function eliminarProducto(id_producto: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  // 1. Eliminar primero de inventario
  await supabase.from('inventario_producto').delete().eq('id_producto', id_producto)

  // 2. Eliminar producto
  const { error } = await supabase.from('producto').delete().eq('id_producto', id_producto)

  if (error) {
    return { error: 'No se puede eliminar: puede estar vinculado a ventas existentes.' }
  }

  revalidatePath('/productos')
  revalidatePath('/')
  revalidatePath('/ventas')
  return { success: true }
}
