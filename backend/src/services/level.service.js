export default async function LevelService(fastify) {
  const getAllLevels = async () => {
    const levels = await fastify.levelRepository.getAllLevels()
    return levels
  }

  const getLevelsBySectorId = async (sectorId) => {
    const levels = await fastify.levelRepository.getLevelsBySectorId(sectorId)
    return levels
  }

  const createError = (message, statusCode) => {
    const error = new Error(message)
    error.statusCode = statusCode
    return error
  }

  // "Bậc Mở Mắt" -> "bac-mo-mat"
  const toSlug = (text) =>
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  const cleanLevel = (data) => {
    const { name, sector_id, slug, description, sort_order } = data || {}
    const cleanName = typeof name === 'string' ? name.trim() : ''
    const sectorId = Number(sector_id)
    const sortOrder = Number(sort_order ?? 0)

    if (!cleanName) {
      throw createError('Vui lòng nhập tên bậc học', 400)
    }

    if (!Number.isInteger(sectorId) || sectorId <= 0) {
      throw createError('Vui lòng chọn ngành học', 400)
    }

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      throw createError('Thứ tự phải là số nguyên từ 0 trở lên', 400)
    }

    return {
      name: cleanName,
      sector_id: sectorId,
      slug: toSlug((typeof slug === 'string' && slug.trim()) || cleanName),
      description: typeof description === 'string' ? description.trim() : '',
      sort_order: sortOrder,
    }
  }

  // Đổi lỗi của PostgreSQL thành thông báo dễ hiểu
  const save = async (action) => {
    try {
      return await action()
    } catch (error) {
      if (error.code === '23505') {
        throw createError('Tên hoặc slug bậc học đã tồn tại', 409)
      }

      if (error.code === '23503') {
        throw createError('Ngành học không tồn tại', 400)
      }

      throw error
    }
  }

  const createLevel = async (data) => {
    const level = cleanLevel(data)
    return save(() => fastify.levelRepository.createLevel(level))
  }

  const updateLevel = async (id, data) => {
    const level = cleanLevel(data)
    const updated = await save(() =>
      fastify.levelRepository.updateLevel(id, level)
    )

    if (!updated) throw createError('Không tìm thấy bậc học', 404)

    return updated
  }

  const deleteLevel = async (id) => {
    const deleted = await fastify.levelRepository.deleteLevel(id)

    if (deleted) return deleted

    if (await fastify.levelRepository.levelExists(id)) {
      throw createError('Bậc học đang có đề thi nên không thể xóa', 409)
    }

    throw createError('Không tìm thấy bậc học', 404)
  }

  return {
    getAllLevels,
    getLevelsBySectorId,
    createLevel,
    updateLevel,
    deleteLevel,
  }
}