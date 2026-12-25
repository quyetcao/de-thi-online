
export default async function levelRepository(fastify) {
  // Hàm 1: Lấy tất cả bậc học
  const getAllLevels = async () => {
    const result = await fastify.db.query(`
      SELECT
        id,
        name,
        sector_id,
        slug,
        description,
        sort_order
      FROM levels
      ORDER BY sector_id ASC, sort_order ASC, id ASC
    `)

    return result.rows
  }

  // Hàm 2: Lấy bậc học theo ID ngành
  const getLevelsBySectorId = async (sectorId) => {
    const result = await fastify.db.query(
      `
        SELECT
          id,
          name,
          sector_id,
          slug,
          description,
          sort_order
        FROM levels
        WHERE sector_id = $1
        ORDER BY sort_order ASC, id ASC
      `,
      [sectorId]
    )

    return result.rows
  }

  const createLevel = async (data) => {
    const result = await fastify.db.query(
      `
        INSERT INTO levels (name, sector_id, slug, description, sort_order)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, sector_id, slug, description, sort_order
      `,
      [data.name, data.sector_id, data.slug, data.description, data.sort_order]
    )

    return result.rows[0]
  }

  const updateLevel = async (id, data) => {
    const result = await fastify.db.query(
      `
        UPDATE levels
        SET name = $1, sector_id = $2, slug = $3, description = $4, sort_order = $5
        WHERE id = $6
        RETURNING id, name, sector_id, slug, description, sort_order
      `,
      [data.name, data.sector_id, data.slug, data.description, data.sort_order, id]
    )

    return result.rows[0] ?? null
  }

  // Chỉ xóa khi bậc học không còn đề thi, để không mất đề và điểm
  const deleteLevel = async (id) => {
    const result = await fastify.db.query(
      `
        DELETE FROM levels
        WHERE id = $1
          AND NOT EXISTS (SELECT 1 FROM exams WHERE level_id = $1)
        RETURNING id
      `,
      [id]
    )

    return result.rows[0] ?? null
  }

  const levelExists = async (id) => {
    const result = await fastify.db.query(
      'SELECT 1 FROM levels WHERE id = $1',
      [id]
    )

    return result.rowCount > 0
  }

  // Công khai các hàm để Service sử dụng
  return {
    getAllLevels,
    getLevelsBySectorId,
    createLevel,
    updateLevel,
    deleteLevel,
    levelExists,
  }
}
