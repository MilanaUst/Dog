const jwt = require('jsonwebtoken');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

describe('auth middleware', () => {
  it('should reject missing authorization header', () => {
    const req = { headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Токен не найден' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should reject invalid token', () => {
    const req = { headers: { authorization: 'Bearer invalid.token' } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: 'Неверный токен' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should set userId and userRole from valid token', () => {
    const token = jwt.sign({ userId: '123', role: 'owner' }, 'test-secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    process.env.JWT_SECRET = 'test-secret';
    authMiddleware(req, res, next);

    expect(req.userId).toBe('123');
    expect(req.userRole).toBe('owner');
    expect(next).toHaveBeenCalled();
  });
});

describe('role middleware', () => {
  it('should deny access for unauthorized role', () => {
    const middleware = roleMiddleware(['owner', 'admin']);
    const req = { userRole: 'user' };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ message: 'Доступ запрещён' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should allow access for permitted role', () => {
    const middleware = roleMiddleware(['owner', 'admin']);
    const req = { userRole: 'owner' };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    const next = jest.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
