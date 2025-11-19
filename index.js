const mongoose = require('mongoose');                                    // Imports the Mongoose library - used to connect to MongoDB
require('dotenv').config();                                 // Loads environment variables from .env, parses key value pairs into process.env

const express = require('express');                                      // Store the express module
const app = express();                                                   // Create an express application instance

const cors = require('cors');                                           // This allows the backend to take methods from the frontend

app.use(cors({
  origin: "*",                                                          // Temporary, secure later
  methods: ["GET", "POST", "PUT", "DELETE"],
}));


// Makes the PORT dynamic, if running locally, give PORT number 3000
const PORT = process.env.PORT || 3000;                                   // Define the port number the server will listen on

app.use(express.json());                                                 // Take any raw JSON data sent in an HTTP request and convert into a usable JS object
 
app.get('/', (req, res) => {                                             // Define a GET route at the root url (http://localhost:3000/)
  res.send('Server is running!');                                          // In plain text, respond "Server is running!"
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)                                  // Now pull the MONGO_URI key's value from process.env and connect to it
  .then(() => console.log('✅ Connected to MongoDB'))                     // If successful 
  .catch(err => console.error('❌ MongoDB connection error:', err));      // If not 
//


app.listen(PORT, () => console.log(`Server running on port ${PORT}`));   // Start the server, listen fr requests, once running, log message  


const users = [                                                          // Define an array of users
  { id: 1, name: 'Alice' },                                                
  { id: 2, name: 'Bob' },
];

// ----Mongo DB Array----

const User = require('./models/users');  // Import Mongoose Model (Schema) for the User collection
const auth = require('./middleware/Auth'); // Middleware JWT checking
//──────────────────────────────────────────────────────────────────────── Express.js GET Route ────────────────────────────────────────────────────────────────────────

app.get('/users', (req, res) => {                                        // When someone requests user data:
  res.json(users);                                                         // Takes the array, converts into JSON format, and responds with it
});
app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) {
    return res.status(404).send('User not found');
  }
  res.json(user);
});

//──────────────────────────────────────────────────────────────────────── MongoDB GET Route ────────────────────────────────────────────────────────────────────────

app.get('/db-users', async (req, res) => {                    // GET Route to fetch all users from MongoDB
  try {
    const users = await User.find();                          // Await all of the User documents are received from the user collection
    res.json(users);                                            // Send the array of users as a JSON response
  } catch (err) {                                               // In an error occurs during the DB query
    res.status(500).json({ error: err.message });             // Set HTTP error code, and respond "error" with a message
  }
});

//──────────────────────────────────────────────────────────────────────── Express.js POST Route ────────────────────────────────────────────────────────────────────────

app.post('/users', (req, res) => {                                       // Define a post route at users

    // Checks if name is missing
    if (!req.body.name) return res.status(400).send('Name is required');
    
    // Checks if name is a duplicate
    else if (users.some(u => u.name === req.body.name)) return res.status(500).send('Cannot create duplicates')
        
    const newUser = {                                                      // Creates a new user object to be added to the array
        id: users.length + 1,                                                // Assigns an ID to said user, that is equal to the last id+1
        name: req.body.name,                                                 // Set the name to the name sent in the body of the request
    };                                                                     // End of the new user aspect of the Call-back function
    users.push(newUser);                                                   // Append the new user to the users array
    res.status(201).json(newUser);                                    // HTTP status code 201 (created) + send the newUser to client in JSON format
});
// This is easiest to test via tools such as Hopsscotch or Postman, but can also be done via VScode

//──────────────────────────────────────────────────────────────────────── Mongo DB Post Route ────────────────────────────────────────────────────────────────────────

app.post('/db-users', async (req, res) => {                              // POST route to update Mongo DB collection
                                                                           // Marked as async co we can use await for database functions
  try {                                      
    if (!req.body.name) return res.status(400).send('Name is required'); // If the request body does not contain a name
                                                                           // Return a bad request response and a message 
    const newUser = new User({ name: req.body.name });       // Create newUser document instance using the mongoose model, initialise with name
    await newUser.save();                                    // Save it and don't move on until the save is complete

    res.status(201).json(newUser);                           // Respond with a successful POST status code and return the saved user as JSON
  } catch (err) {                                              // If any error occurs
    res.status(500).json({ error: err.message });                // Return "error": "Whatever the error message is"
  }
});

//──────────────────────────────────────────────────────────────────────── Mongo DB Update Route ───────────────────────────────────────────────────────────────────────

app.put('/db-users/:id', async (req, res) => {                   // Define a put route, ':id' part will be dynamic (: tells us)
  try {
    const { id } = req.params;                                   // Assigns id a value 
    const { name } = req.body;                                   // Extract the name field from the request body

    if (!name) return res.status(400).send('Name is required');  // If no name...

    const updatedUser = await User.findByIdAndUpdate(            // Search the User model which points to the User collection by document id

      id,                                                        // id to search for 
      { name },                                                  // The update operation: set name to new value
      { new: true }                                              // Option: return the updated document instead of the old one
    );

    if (!updatedUser) return res.status(404).send('User not found'); // If no document matched the id
    res.json(updatedUser);                                       // If successful, respond with the updatedUser in JSON 
  } catch (err) {                                                // Catch-all and error message print
    res.status(500).json({ error: err.message });
  }
});

//──────────────────────────────────────────────────────────────────────── Mongo DB Delete Route ──────────────────────────────────────────────────────────────────────

app.delete('/db-users/:id', async (req, res) => {                // Define a delete route, again we know id is dynamic

  try {                                                      
    const { id } = req.params;                                   // Assign id value (id) parameter)
    const deletedUser = await User.findByIdAndDelete(id);        // Again, search the model -> collection by document id

    if (!deletedUser) return res.status(404).send('User not found');  // If no document matched the id
    res.json({ message: 'User deleted successfully' });               // <- Else
  } catch (err) {                                                     // Error Catchall
    res.status(500).json({ error: err.message });
  }
});


//
//────────────────────────────────────────────────────────────────────────────To-Do App Routes────────────────────────────────────────────────────────────────────────

//────────────────────────────────────
// Import task model Schema
//────────────────────────────────────
const Task = require('./models/todo'); 

//────────────────────────────────────
// GET all tasks:
//────────────────────────────────────
app.get('/db-tasks', auth, async (req,res) => {
  try {
    console.log("User ID:", req.user.id);
    // Fetch all tasks from the database
    const tasks = await Task.find({ userId: req.user.id });
    // Return tasks in JSON format
    res.json(tasks);
  } catch (err) {
    // Handle database errors
    res.status(500).json({ error: err.message});
  }
});

//────────────────────────────────────
// POST a new task: 
//────────────────────────────────────

app.post('/db-tasks', auth, async (req, res) => {

  const { text } = req.body;
  const userId = req.user.id;

  try {
    if (!req.body.text) return res.status(400).send('Task input is required');
    
    // Create a new Task instance with the provided text
    const newTask = new Task({ 
      text,
      user: userId
    });

    console.log("Creating task for userId:", req.user.id);
    // Wait for the new task to be saved to the DB
    await newTask.save();

    res.status(201).json(newTask);
  } catch (err) {
    console.error("🔥 TASK CREATION ERROR:", err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

//────────────────────────────────────
// UPDATE task by ID:
//────────────────────────────────────

app.put('/db-tasks/:id', auth, async (req, res) => {

  try {

    // Find task by ID and update with request body
    // This is quicker than previous where I assigned :id and req.body to variables
    if (!req.body) return res.status(404).send('invalid task');

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true} );  // <-- Give me back the updated

    if (!updatedTask) return res.status(404).send('Task not found');

    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//────────────────────────────────────
// DELETE task by ID:
//────────────────────────────────────

app.delete('/db-tasks/:id', auth, async (req, res) => {

  try {

    // Find task by ID and update with request body
    // This is quicker than previous where I assigned :id and req.body to variables
    const deletedTask = await Task.findByIdAndDelete(req.params.id, req.body, { new: true} );

    if (!deletedTask) return res.status(404).send('Task not found');

    res.json({ message: "Task deleted"});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//───────────────────────────────────────────────────────────────── Sign-up & login routes ~ Authentication ───────────────────────────────────────────────────────────────────────

const bcrypt = require('bcryptjs');             // 👈 import bcrypt (Hasher)
const jwt = require('jsonwebtoken');            // 👈 import JWT
const AuthUser = require('./models/authUser');  // 👈 import model

//────────────────────────────
// SIGNUP
//────────────────────────────

// Handles POST requests to /signup, async is used to enable use of await for DB operations
app.post('/signup', async (req, res) => {
  try {
    
    // Expecting req.body to be an object containing an email and password item. Save these as a variable
    const { email, password } = req.body;

    // 1️⃣ Check if user exists

    // Search the Model for a matching email value -- ({ email }) is short for ({ email: email }). If there is an existing user, send a bad request code and message
    const existingUser = await AuthUser.findOne({ email });
    if (existingUser) return res.status(400).send('User already exists');

    // 2️⃣ Hash password

    // Hashes the plain text password with a salt round of 10 (2¹⁰ times (1024))
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3️⃣ Save new user

    // Create a new user, using the email and hashed password. Save it to the DB
    const newUser = new AuthUser({ email, password: hashedPassword });
    await newUser.save();

    // Now that it auto logs in after sign up, a JWT token is required for authorization
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token }).send("Signup successful!"); // ✅ sends token to frontend // ✅ both message and token // HTTP created
    // If any error occurs at all before this
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//────────────────────────────
// LOGIN
//────────────────────────────

// Define a post route for login, using an async function for performing DB operations with await
app.post('/login', async (req, res) => {

  try {

    // Destructuring the request body
    const { email, password } = req.body;

    // 1️⃣ Find user

    // Searching for the user via the email value, if it exists, store the document in the user variable
    // If there is no user (no existing email), return 'could not be found HTTP code' and message
    const user = await AuthUser.findOne({ email });
    if (!user) return res.status(404).send('User not found');

    // 2️⃣ Compare passwords

    // Compare the text input with the password stored under that user, bcrypt.compare handles the salting and hashing. 
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).send('Invalid credentials');

    // 3️⃣ Create token

    // jwt.sign creates a token. id is the payload, Secret key (stored in .env), log-in valid for 1 hour
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//─────────────────────────────────────────────────────────────────    Verifying JWTs ~ protecting routes ───────────────────────────────────────────────────────────────────────

// Protected route, retrieving a profiles details

// Adds auth as the first argument -- Express sees auth and automatically passes in the rest of the function as its callback (next())
app.get('/profile', auth, async (req, res) => {
  try{

    // By this line the auth has already ran and succeeded
    // Search the AuthUser Model collection for the id extracted from the JWT payload, don't include the password in the response
    const user = await AuthUser.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
  
    res.json(user);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});
