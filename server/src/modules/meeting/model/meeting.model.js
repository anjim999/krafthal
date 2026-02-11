const { DataTypes } = require('sequelize');
const sequelize = require('../../../config/database');
const User = require('../../user/model/user.model');

const Meeting = sequelize.define('Meeting', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
}, {
  timestamps: true,
  paranoid: true, // enables soft delete
  indexes: [
    { fields: ['startTime', 'endTime'] }, // faster conflict queries
    { fields: ['userId'] },
  ],
});

// one user can have many meetings
User.hasMany(Meeting, { foreignKey: 'userId', as: 'meetings' });
Meeting.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = Meeting;
