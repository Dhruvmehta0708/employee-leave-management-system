// Ye middleware har protected route se pehle chalega.
// Kaam: check karna ki request ke saath valid JWT token aaya hai ya nahi.

const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  // Token "Authorization: Bearer <token>" header mein aata hai
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded payload ko request pe attach kar diya, aage ke controllers use kar sakte hain
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}

// Ye function check karta hai ki logged-in user ka role allowed hai ya nahi
// Usage: allowRoles('manager') ya allowRoles('employee', 'manager')
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Access denied for this role' });
    }
    next();
  };
}

module.exports = { verifyToken, allowRoles };
