const User = require('../model/user.model');
const bcrypt = require('bcryptjs');

class UserService {
  async createUser(userData) {
    return await User.create(userData);
  }

  async getUserById(id) {
    return await User.findByPk(id, {
      attributes: { exclude: ['password'] }
    });
  }

  async getUserByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  // generates a 6 digit OTP and saves it with 10 min expiry
  async generateOtp(userId) {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await User.update({ otp, otpExpires }, { where: { id: userId } });
    return otp;
  }

  async verifyOtp(email, otp) {
    const user = await User.findOne({ where: { email, otp } });

    if (!user) {
      throw { statusCode: 400, message: 'Invalid OTP' };
    }

    if (user.otpExpires < new Date()) {
      throw { statusCode: 400, message: 'OTP has expired' };
    }

    return user;
  }

  async resetPassword(email, otp, newPassword) {
    const user = await this.verifyOtp(email, otp);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await user.update({
      password: hashedPassword,
      otp: null,
      otpExpires: null
    });

    return true;
  }
}

module.exports = new UserService();
