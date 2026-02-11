const express = require('express');
const router = express.Router();
const meetingController = require('../interface/meeting.interface');
const auth = require('../../../middlewares/auth.middleware');

// all meeting routes need authentication
router.post('/', auth, meetingController.createMeeting);
router.get('/', auth, meetingController.listMeetings);
router.get('/:id', auth, meetingController.getMeetingById);
router.put('/:id', auth, meetingController.updateMeeting);
router.delete('/:id', auth, meetingController.deleteMeeting);

module.exports = router;
