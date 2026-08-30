const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');

const registerUser = async (userData) => {
  const { name, email, phone, password, role } = userData;

  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new ApiError(400, 'User with this email already exists');
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: role || 'student'
  });

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  User.addRefreshToken(user.id, refreshToken);

  return {
    user: {
      _id: user.id, // For backward compatibility with frontend, return as _id
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage
    },
    accessToken,
    refreshToken
  };
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email });

  if (!user || !(await User.matchPassword(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account is deactivated');
  }

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  User.addRefreshToken(user.id, refreshToken);
  await User.findByIdAndUpdate(user.id, { lastLogin: new Date() });

  return {
    user: {
      _id: user.id, // backward compatible
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage
    },
    accessToken,
    refreshToken
  };
};

const logoutUser = async (userId, token) => {
  User.removeRefreshToken(userId, token);
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser
};
