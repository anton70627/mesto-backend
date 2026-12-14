import dotenv from 'dotenv'
import express, { json } from 'express'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import cors from 'cors'
import { errorsHandler } from './middlewares/errorsHandler'
import { notFoundHandler } from './middlewares/notFoundHandler'
import { createUserValidate, loginValidate } from './validators/authValidate'
import { createUser, login } from './controllers/users'
import { auth } from './middlewares/auth'
import { errorLogger, requestLogger } from './middlewares/logger'
import routes from './routes'

dotenv.config()
mongoose.connect('mongodb://localhost:27017/mestodb')

const app = express()

app.use(cors({
  origin: [
    'http://http://mesto.app.nomorepartiessite.ru',
    'https://http://mesto.app.nomorepartiessite.ru',
    'http://localhost:3000',
  ],
  credentials: true, // нужно, если используете куки
}))

app.use(json())
app.use(cookieParser())
app.use(requestLogger)

app.get('/crash-test', () => {
  setTimeout(() => {
    throw new Error('Сервер сейчас упадёт')
  }, 0)
})

// Роуты, не требующие авторизации
app.post('/signin', loginValidate, login)
app.post('/signup', createUserValidate, createUser)

app.use(auth)

// Роуты, которым необходима авторизация
app.use(routes)
app.use(notFoundHandler)

app.use(errorLogger)
app.use(errorsHandler)

app.listen(3000)
