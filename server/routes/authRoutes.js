const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const fs = require('fs')
const path = require('path')

const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

const usersFile = path.join(__dirname, '../data/users.json')

const getUsers = () => {
    const data = fs.readFileSync(usersFile, 'utf8')
    return JSON.parse(data)
}

const saveUsers = (users) => {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2))
}

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ message: 'Email и пароль обязательны' })
        }

        const users = getUsers()
        const existingUser = users.find((user) => user.email === email)

        if (existingUser) {
            return res.status(409).json({ message: 'Пользователь уже существует' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = {
            id: Date.now().toString(),
            email,
            password: hashedPassword,
        }

        users.push(newUser)
        saveUsers(users)

        const token = jwt.sign({ id: newUser.id }, process.env.JWT_SECRET, { expiresIn: '1d' })

        res.status(201).json({
            message: 'Регистрация успешна',
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
            },
        })
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' })
    }
})

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body

        const users = getUsers()
        const user = users.find((user) => user.email === email)

        if (!user) {
            return res.status(401).json({ message: 'Неверный email или пароль' })
        }

        const isPasswordValid = await bcrypt.compare(password, user.password)

        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Неверный email или пароль' })
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' })

        res.json({
            message: 'Вход выполнен успешно',
            token,
            user: {
                id: user.id,
                email: user.email,
            },
        })
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' })
    }
})
router.get('/me', authMiddleware, (req, res) => {
    res.json({
        message: 'Вы авторизованы',
        user: req.user,
    })
})
module.exports = router
