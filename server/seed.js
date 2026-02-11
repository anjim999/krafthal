require('dotenv').config();
const sequelize = require('./src/config/database');
const User = require('./src/modules/user/model/user.model');
const Meeting = require('./src/modules/meeting/model/meeting.model');

// realistic meetings that look like a dev's actual calendar
const seedMeetings = [
  {
    title: 'Sprint Planning - Week 7',
    description: 'Go over backlog items and assign tasks for the upcoming sprint.',
    startTime: new Date('2026-02-11T10:00:00'),
    endTime: new Date('2026-02-11T11:00:00'),
  },
  {
    title: 'Design Review with Priya',
    description: 'Walk through the updated dashboard mockups and finalize color palette.',
    startTime: new Date('2026-02-11T14:00:00'),
    endTime: new Date('2026-02-11T14:45:00'),
  },
  {
    title: 'Backend Sync - API Contracts',
    description: 'Align on REST endpoints and request/response schemas before integration.',
    startTime: new Date('2026-02-12T09:30:00'),
    endTime: new Date('2026-02-12T10:15:00'),
  },
  {
    title: '1:1 with Manager',
    description: 'Monthly check-in to discuss progress, blockers, and career growth.',
    startTime: new Date('2026-02-12T16:00:00'),
    endTime: new Date('2026-02-12T16:30:00'),
  },
  {
    title: 'Client Demo - KraftCal MVP',
    description: 'Present the scheduling features to the client for initial feedback.',
    startTime: new Date('2026-02-13T11:00:00'),
    endTime: new Date('2026-02-13T12:00:00'),
  },
  {
    title: 'Coffee Chat with Arjun',
    description: 'Casual catch-up about the new microservices architecture.',
    startTime: new Date('2026-02-13T15:30:00'),
    endTime: new Date('2026-02-13T16:00:00'),
  },
  {
    title: 'Code Review Session',
    description: 'Review pull requests for the meeting conflict detection feature.',
    startTime: new Date('2026-02-14T10:00:00'),
    endTime: new Date('2026-02-14T11:00:00'),
  },
  {
    title: 'Team Standup',
    description: 'Quick daily sync - what did you do, what will you do, any blockers?',
    startTime: new Date('2026-02-14T09:00:00'),
    endTime: new Date('2026-02-14T09:15:00'),
  },
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    await sequelize.sync();
    console.log('Tables synced.');

    // find the user to attach meetings to
    const user = await User.findOne({
      where: { email: 'anjaneyulumandagiri@gmail.com' },
    });

    if (!user) {
      console.error('User not found. Please register first, then run this script.');
      process.exit(1);
    }

    console.log(`Found user: ${user.name} (${user.email})`);

    // check if meetings already exist
    const existingCount = await Meeting.count({ where: { userId: user.id } });
    if (existingCount > 0) {
      console.log(`User already has ${existingCount} meetings. Skipping seed.`);
      process.exit(0);
    }

    // insert all meetings
    for (const meeting of seedMeetings) {
      await Meeting.create({
        ...meeting,
        userId: user.id,
      });
      console.log(`  Created: ${meeting.title}`);
    }

    console.log(`\nDone! Inserted ${seedMeetings.length} meetings for ${user.name}.`);
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
}

seed();
