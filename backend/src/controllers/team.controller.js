const teamService = require('../services/team.service');
const { success, created, paginated, error } = require('../utils/response');

const getTeamMembers = async (req, res, next) => {
  try {
    const { members, pagination } = await teamService.getTeamMembers(
      req.user.organizationId,
      req.query
    );
    return paginated(res, members, pagination);
  } catch (err) {
    next(err);
  }
};

const getTeamStats = async (req, res, next) => {
  try {
    const stats = await teamService.getTeamStats(req.user.organizationId);
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

const inviteMember = async (req, res, next) => {
  try {
    const member = await teamService.inviteMember(req.body, req.user);
    return created(res, member, 'Member invited successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const updateMemberRole = async (req, res, next) => {
  try {
    const member = await teamService.updateMemberRole(req.params.id, req.body.role, req.user);
    return success(res, member, 'Role updated successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

const updateMemberStatus = async (req, res, next) => {
  try {
    const member = await teamService.updateMemberStatus(req.params.id, req.body.status, req.user);
    return success(res, member, 'Status updated successfully.');
  } catch (err) {
    if (err.statusCode) return error(res, err.message, err.statusCode);
    next(err);
  }
};

module.exports = { getTeamMembers, getTeamStats, inviteMember, updateMemberRole, updateMemberStatus };
