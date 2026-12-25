export default async function authRepository(fastify) {
  const findUserByUsernameOrEmail = async (identifier) => {
    const result = await fastify.db.query(
      `
        SELECT
          id,
          username,
          email,
          password_hash,
          full_name,
          role,
          status,
          created_at
        FROM users
        WHERE username = $1 OR email = $1
        LIMIT 1
      `,
      [identifier]
    );

    return result.rows[0] ?? null;
  };
//identifier là thông tin định danh dùng để xác định tài khoản người dùng.
//identifier giúp một ô đăng nhập hỗ trợ cả hai cách.
  const findExistingUser = async (username, email) => {
    const result = await fastify.db.query(
      `
        SELECT id, username, email
        FROM users
        WHERE username = $1 OR email = $2
        LIMIT 1
      `,
      [username, email]
    );

    return result.rows[0] ?? null;
  };

  const createUser = async ({
    username,
    email,
    passwordHash,
    fullName,
  }) => {
    const result = await fastify.db.query(
      `
        INSERT INTO users (
          username,
          email,
          password_hash,
          full_name,
          role,
          status
        )
        VALUES ($1, $2, $3, $4, 'user', 'active')
        RETURNING
          id,
          username,
          email,
          full_name,
          role,
          status,
          created_at
      `,
      [username, email, passwordHash, fullName]
    );

    return result.rows[0];
  };


  const getAllUser = async () => {
    const result = await fastify.db.query(`
      SELECT 
        id,
        username,
        email,
        full_name,
        role,
        status,
        created_at
      FROM users
      ORDER BY id ASC
    `)

    return result.rows
  }
  const deleteUserById = async (id) => {
  const result = await fastify.db.query(
    `
      DELETE FROM users
      WHERE id = $1
      RETURNING id, username, email
    `,
    [id]
  );

  return result.rows[0];
};
// TÌM NGƯỜI DÙNG THEO ID
const findUserById = async (id) => {
  const result = await fastify.db.query(
    `SELECT id, username, email, full_name, role, status
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] || null;
};

// CẬP NHẬT NGƯỜI DÙNG
const updateUser = async (id, data) => {
  const result = await fastify.db.query(
    `UPDATE users
     SET
       username = $1,
       email = $2,
       full_name = $3,
       status = $4,
       password_hash = COALESCE($5, password_hash)
     WHERE id = $6
     RETURNING id, username, email, full_name, role, status, created_at`,
    [
      data.username,
      data.email,
      data.full_name,
      data.status,
      data.password || null,
      id,
    ]
  );

  return result.rows[0] || null;
};

  return {
    findUserByUsernameOrEmail,
    findExistingUser,
    createUser,
    getAllUser,
    deleteUserById,
    findUserById,
    updateUser
  };
}

