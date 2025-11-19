const jwt = require('jsonwebtoken');            // 👈 import JWT

// Next calls the next function, which may your HTTP request or may be another middleware function
function auth(req, res, next) {

  // Extract the authorization header from the request (Expected format: "Bearer<token>")
  const authHeader = req.headers.authorization;

  // If no header or the header does not start with Bearer:
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ error: 'No token provided' });

  // Split the header and take the 1st index (token)
  const token = authHeader.split(' ')[1];
  console.log("🔐 Token received:", token);

  try {

    // Built in Method to Verify the token using the secret key, if valid -> returns the payload, else -> throws an error
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the decoded user to the request object, so that downstream route handlers can access user attributes
    req.user = decoded;
    
    next(); // Proceed to next route handler
  } catch (err) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Make auth usable in different functions
module.exports = auth;
