const Meeting = require('../model/meeting.model');
const { Op } = require('sequelize');
const sequelize = require('../../../config/database');

class MeetingService {
  // checks if a new/updated meeting overlaps with any existing meeting for the same user
  // conflict rule: existing.start < new.end AND existing.end > new.start
  async checkConflict(startTime, endTime, userId, excludeId = null) {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const whereClause = {
      userId,
      [Op.and]: [
        { startTime: { [Op.lt]: end } },
        { endTime: { [Op.gt]: start } }
      ]
    };

    // exclude current meeting when updating so it doesn't conflict with itself
    if (excludeId) {
      whereClause.id = { [Op.ne]: excludeId };
    }

    const conflict = await Meeting.findOne({ where: whereClause });
    return !!conflict;
  }

  // creates a meeting inside a transaction to prevent race conditions
  async createMeeting(meetingData) {
    return await sequelize.transaction(async (t) => {
      const { startTime, endTime, userId } = meetingData;

      if (new Date(startTime) >= new Date(endTime)) {
        const error = new Error('startTime must be before endTime');
        error.statusCode = 400;
        throw error;
      }

      const hasConflict = await this.checkConflict(startTime, endTime, userId);
      if (hasConflict) {
        const error = new Error('Time slot already booked');
        error.statusCode = 400;
        throw error;
      }

      return await Meeting.create(meetingData, { transaction: t });
    });
  }

  // list meetings with optional filters and pagination
  async listMeetings(query) {
    const { userId, startDate, endDate, page = 1, limit = 10 } = query;
    const where = {};

    if (userId) where.userId = userId;

    if (startDate && endDate) {
      where.startTime = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Meeting.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['startTime', 'ASC']],
      include: [{
        association: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });

    return {
      meetings: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    };
  }

  async getMeetingById(id) {
    return await Meeting.findByPk(id, {
      include: [{
        association: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });
  }

  async updateMeeting(id, updateData, userId) {
    const meeting = await Meeting.findByPk(id);

    if (!meeting) {
      const error = new Error('Meeting not found');
      error.statusCode = 404;
      throw error;
    }

    if (meeting.userId !== userId) {
      const error = new Error('Unauthorized to update this meeting');
      error.statusCode = 403;
      throw error;
    }

    const startTime = updateData.startTime || meeting.startTime;
    const endTime = updateData.endTime || meeting.endTime;

    if (new Date(startTime) >= new Date(endTime)) {
      const error = new Error('startTime must be before endTime');
      error.statusCode = 400;
      throw error;
    }

    // check conflict but exclude current meeting id
    const hasConflict = await this.checkConflict(startTime, endTime, userId, id);
    if (hasConflict) {
      const error = new Error('Time slot already booked');
      error.statusCode = 400;
      throw error;
    }

    return await meeting.update(updateData);
  }

  async deleteMeeting(id, userId) {
    const meeting = await Meeting.findByPk(id);

    if (!meeting) {
      const error = new Error('Meeting not found');
      error.statusCode = 404;
      throw error;
    }

    if (meeting.userId !== userId) {
      const error = new Error('Unauthorized to delete this meeting');
      error.statusCode = 403;
      throw error;
    }

    return await meeting.destroy(); // soft delete because paranoid is on
  }
}

module.exports = new MeetingService();
