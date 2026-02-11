// validates required fields for creating/updating a meeting
class MeetingDTO {
  static validate(data) {
    const errors = [];

    if (!data.title) errors.push('Title is required');
    if (!data.startTime) errors.push('startTime is required');
    if (!data.endTime) errors.push('endTime is required');

    if (data.startTime && data.endTime) {
      if (new Date(data.startTime) >= new Date(data.endTime)) {
        errors.push('startTime must be before endTime');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

module.exports = MeetingDTO;
