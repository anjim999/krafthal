const meetingService = require('../service/meeting.service');
const MeetingDTO = require('../dto/meeting.dto');
const { successResponse, errorResponse } = require('../../../utils/response.util');
const logger = require('../../../utils/logger.util');

class MeetingController {
  // POST /meetings
  async createMeeting(req, res, next) {
    try {
      const validation = MeetingDTO.validate(req.body);
      if (!validation.isValid) {
        return errorResponse(res, validation.errors.join(', '), 400);
      }

      const { title, startTime, endTime, description } = req.body;

      const meeting = await meetingService.createMeeting({
        title,
        startTime,
        endTime,
        description,
        userId: req.user.id,
      });

      logger.info(`Meeting created: ${meeting.id} by user ${req.user.id}`);
      successResponse(res, 'Meeting scheduled successfully', meeting, 201);
    } catch (error) {
      next(error);
    }
  }

  // GET /meetings - lists current user's meetings with optional date filters
  async listMeetings(req, res, next) {
    try {
      const { page, limit, startDate, endDate } = req.query;

      const result = await meetingService.listMeetings({
        userId: req.user.id,
        startDate,
        endDate,
        page,
        limit,
      });

      successResponse(res, 'Meetings retrieved successfully', result);
    } catch (error) {
      next(error);
    }
  }

  // GET /meetings/:id
  async getMeetingById(req, res, next) {
    try {
      const meeting = await meetingService.getMeetingById(req.params.id);

      if (!meeting) {
        return errorResponse(res, 'Meeting not found', 404);
      }

      successResponse(res, 'Meeting retrieved successfully', meeting);
    } catch (error) {
      next(error);
    }
  }

  // PUT /meetings/:id
  async updateMeeting(req, res, next) {
    try {
      const meeting = await meetingService.updateMeeting(
        req.params.id,
        req.body,
        req.user.id
      );

      logger.info(`Meeting updated: ${req.params.id} by user ${req.user.id}`);
      successResponse(res, 'Meeting updated successfully', meeting);
    } catch (error) {
      next(error);
    }
  }

  // DELETE /meetings/:id
  async deleteMeeting(req, res, next) {
    try {
      await meetingService.deleteMeeting(req.params.id, req.user.id);

      logger.info(`Meeting deleted: ${req.params.id} by user ${req.user.id}`);
      successResponse(res, 'Meeting deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MeetingController();
