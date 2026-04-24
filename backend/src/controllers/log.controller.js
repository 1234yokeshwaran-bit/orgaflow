const auditService = require('../services/audit.service');
const { paginated } = require('../utils/response');

const getLogs = async (req, res, next) => {
  try {
    const { logs, pagination } = await auditService.getLogs(
      req.user.organizationId,
      req.query
    );
    return paginated(res, logs, pagination);
  } catch (err) {
    next(err);
  }
};

module.exports = { getLogs };
