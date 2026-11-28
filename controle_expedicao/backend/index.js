import express from 'express'
import { sequelize } from './database.js'

const app = express()

app.use(express.json())

app.get('/', (req,res) => {
    res.send("Funcionando")
})

async function iniciar() {
    try {
        await sequelize.sync()

        app.listen(3000, () => {
            console.log("Servidor rodando em http://localhost:3000")
        })
    } catch (erro) {
        console.error('Falha ao iniciar a API', erro.message)
    }
}

iniciar()