import * as React from 'react'
import { useState } from 'react'
import authApi from '../api/authApi'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import FormLabel from '@mui/material/FormLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'

type SignUpProps = {
    onRegistered: () => void
}

export default function SignUp({ onRegistered }: SignUpProps) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        try {
            const response = await authApi.post('/register', {
                name,
                email,
                password,
            })

            localStorage.setItem('token', response.data.token)
            localStorage.setItem('user', JSON.stringify(response.data.user))

            onRegistered()
        } catch (error) {
            console.error(error)
            alert('Ошибка регистрации. Возможно, такой пользователь уже существует.')
        }
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 2,
            }}
        >
            <Card
                variant="outlined"
                sx={{
                    width: '100%',
                    maxWidth: 450,
                    padding: 4,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                }}
            >
                <Typography component="h1" variant="h4">
                    Sign up
                </Typography>

                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                    }}
                >
                    <FormControl>
                        <FormLabel>Full name</FormLabel>
                        <TextField
                            required
                            fullWidth
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Your name"
                        />
                    </FormControl>

                    <FormControl>
                        <FormLabel>Email</FormLabel>
                        <TextField
                            required
                            fullWidth
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="your@email.com"
                        />
                    </FormControl>

                    <FormControl>
                        <FormLabel>Password</FormLabel>
                        <TextField
                            required
                            fullWidth
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Password"
                            slotProps={{
                                htmlInput: {
                                    minLength: 6,
                                },
                            }}
                        />
                    </FormControl>

                    <FormControlLabel
                        control={<Checkbox />}
                        label="I want to receive updates via email."
                    />

                    <Button type="submit" fullWidth variant="contained">
                        Sign up
                    </Button>
                </Box>
            </Card>
        </Box>
    )
}
