const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { OAuth2Client } = require('google-auth-library');

const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Register a new user and create their organization
 */
const register = async ({ firstName, lastName, email, password, organizationName }) => {
  // Check if email already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw Object.assign(new Error('Email already registered.'), { statusCode: 409 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  // Create organization and user in a transaction
  const result = await prisma.$transaction(async (tx) => {
    const organization = await tx.organization.create({
      data: { name: organizationName },
    });

    const user = await tx.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role: 'ADMIN', // First user of an org is Admin
        organizationId: organization.id,
      },
    });

    return { user, organization };
  });

  const token = generateToken(result.user.id);

  return {
    token,
    user: {
      id: result.user.id,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      email: result.user.email,
      role: result.user.role,
      organization: {
        id: result.organization.id,
        name: result.organization.name,
      },
    },
  };
};

/**
 * Login with email and password
 */
const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      organization: { select: { id: true, name: true } },
    },
  });

  if (!user || !user.password) {
    throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
  }

  if (user.status === 'INACTIVE') {
    throw Object.assign(new Error('Account is deactivated. Contact your admin.'), { statusCode: 403 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
  }

  const token = generateToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      organization: user.organization,
    },
  };
};

/**
 * Google OAuth login/register
 */
const googleAuth = async (credential) => {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { sub: googleId, email, given_name: firstName, family_name: lastName, picture: avatar } = payload;

  // Check if user exists
  let user = await prisma.user.findUnique({
    where: { googleId },
    include: { organization: { select: { id: true, name: true } } },
  });

  if (!user) {
    // Check if email exists without google
    const existingByEmail = await prisma.user.findUnique({ where: { email } });

    if (existingByEmail) {
      // Link Google account to existing user
      user = await prisma.user.update({
        where: { email },
        data: { googleId, avatar },
        include: { organization: { select: { id: true, name: true } } },
      });
    } else {
      // Create new org + user
      const result = await prisma.$transaction(async (tx) => {
        const organization = await tx.organization.create({
          data: { name: `${firstName}'s Organization` },
        });

        const newUser = await tx.user.create({
          data: {
            firstName: firstName || '',
            lastName: lastName || '',
            email,
            googleId,
            avatar,
            role: 'ADMIN',
            organizationId: organization.id,
          },
        });

        return { user: newUser, organization };
      });

      user = { ...result.user, organization: result.organization };
    }
  }

  if (user.status === 'INACTIVE') {
    throw Object.assign(new Error('Account is deactivated.'), { statusCode: 403 });
  }

  const token = generateToken(user.id);

  return {
    token,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      organization: user.organization,
    },
  };
};

/**
 * Get current user profile
 */
const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
      avatar: true,
      createdAt: true,
      organization: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  }

  return user;
};

module.exports = { register, login, googleAuth, getProfile, generateToken };
