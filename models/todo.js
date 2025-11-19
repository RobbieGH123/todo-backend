const mongoose = require ('mongoose');  


    // 'text' field must be a string and is required
const taskSchema = new mongoose.Schema({
    text: { type: String, required: true},

    // 'completed' field must be a Boolean and is default False
    completed: { type: Boolean, default: false},

    // Named field, which using the built in Date.now method as a default
    createdAt: { type: Date, default: Date.now },

    //↓ Field  ↓ Will store a Mongo ID            ↓ Reference      ↓ Every task must have a user
    user: { type: mongoose.Schema.Types.ObjectId, ref: "AuthUser", required: true }
});

// Export a module named 'Task' based on taskSchema
module.exports = mongoose.model('Task', taskSchema);




