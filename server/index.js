const express = require('express')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/authRoutes')

const app = express()

app.use(
    cors({
        origin: 'http://localhost:5173',
    }),
)

app.use(express.json())

app.use('/api/auth', authRoutes)

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
