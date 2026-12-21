const { getAuth } = require('../auth');

let fromNodeHeaders;

async function loadNodeHelpers() {
  if (!fromNodeHeaders) {
    ({ fromNodeHeaders } = await import('better-auth/node'));
  }
  return fromNodeHeaders;
}

async function getSessionFromRequest(req) {
  const headersFn = await loadNodeHelpers();
  const auth = getAuth();
  return auth.api.getSession({
    headers: headersFn(req.headers),
  });
}

async function requireAuth(req, res, next) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    req.session = session.session;
    req.user = session.user;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireAdmin(req, res, next) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    if (session.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    req.session = session.session;
    req.user = session.user;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  requireAuth,
  requireAdmin,
};
