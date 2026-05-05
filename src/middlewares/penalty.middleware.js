const { query } = require('../config/database');

const checkPenalty = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const sql = `SELECT penalty_until FROM students WHERE id = $1;`;
    const result = await query(sql, [userId]);
    const penaltyUntil = result.rows[0]?.penalty_until;

    if (penaltyUntil && new Date(penaltyUntil) > new Date()) {
      const remainingMs = new Date(penaltyUntil) - new Date();
      const days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((remainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      return res.status(403).json({
        success: false,
        message: `Estás penalizado. Tiempo restante: ${days}d ${hours}h ${minutes}m. No puedes realizar esta acción.`
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = checkPenalty;
