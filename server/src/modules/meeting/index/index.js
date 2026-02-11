const Meeting = require('../model/meeting.model');
const MeetingService = require('../service/meeting.service');
const MeetingRoutes = require('../routes/meeting.routes');
const MeetingDTO = require('../dto/meeting.dto');

module.exports = {
  Meeting,
  MeetingService,
  MeetingRoutes,
  MeetingDTO
};
