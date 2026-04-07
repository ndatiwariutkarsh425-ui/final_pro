const dotenv = require('dotenv');
dotenv.config();                        // ← MUST be first, before anything else

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

connectDB();                            // ← now process.env.MONGO_URI is available

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/attendance', require('./routes/attendance'));

app.get('/', (req, res) => {
  res.json({ message: 'Attendance System API is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
