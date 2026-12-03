import { expect, it, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { app } from '../app.js'
import { Produto } from '../models/Produto.js'
import { sequelize } from '../database.js'

beforeAll(async () => {
    await sequelize.sync()
})

afterAll(async () => {
    await Produto.destroy({ where: {} })
    await sequelize.close()
})

it(
    'POST/produtos retorna 400 quando o estoque é negativo',
    async function () {
        const produto = {
            nome: 'Rolamento',
            codigo: 'ROL-001',
            estoque: -1,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Quantidade inválida.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando o nome é inválido',
    async function () {
        const produto = {
            nome: '',
            codigo: 'ROL-001',
            estoque: 5,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Nome é obrigatório. Informe-o com até 255 caracteres.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando o nome é inválido',
    async function () {
        const produto = {
            codigo: 'ROL-001',
            estoque: 5,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Nome é obrigatório. Informe-o com até 255 caracteres.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando o nome é inválido',
    async function () {
        const produto = {
            nome: 'A'.repeat(256),
            codigo: 'ROL-001',
            estoque: 5,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Nome é obrigatório. Informe-o com até 255 caracteres.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando a descrição é inválida',
    async function () {
        const produto = {
            nome: 'Xibabode',
            codigo: 'ROL-001',
            descricao: 'A'.repeat(256),
            estoque: 5,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'A descrição é opcional. Se for informa-la, faça-a em menos de 255 caracteres.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando o código é inválido',
    async function () {
        const produto = {
            nome: 'Lub',
            codigo: '',
            estoque: 5,
            estoqueMinimo: 0
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Código inválido. Informe-o com até 255 caracteres.'
        )
    }
)

it(
    'POST/produtos retorna 400 quando o estoque mínimo é negativo',
    async function () {
        const produto = {
            nome: 'Lub',
            codigo: 'gheihef',
            estoque: 5,
            estoqueMinimo: -5
        }
        const resposta = await request(app)
            .post('/produtos')
            .send(produto)

        expect(resposta.status).toBe(400)
        expect(resposta.body.mensagem).toBe(
            'Quantidade mínima inválida.'
        )
    }
)