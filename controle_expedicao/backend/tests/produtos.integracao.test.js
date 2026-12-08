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

it('lista um array vazio sem produtos', async () => {
    const resposta = await request(app).get('/produtos')

    expect(resposta.status).toBe(200)
    expect(resposta.body).toEqual([])
})

it('lista produtos em ordem de ID' , async () => {
    const primeiro = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 8,
        estoqueMinimo: 2
    });

    const segundo = await Produto.create({
        nome: 'Lubrificante',
        codigo: 'LUB-001',
        estoque: 5,
        estoqueMinimo: 1
    });
    const resposta = await request(app).get('/produtos')

    expect(resposta.status).toBe(200)
    expect(Array.isArray(resposta.body)).toBe(true)
    expect(resposta.body).toHaveLength(2)
    expect(resposta.body[0].id).toBe(primeiro.id)
    expect(resposta.body[1].id).toBe(segundo.id)
})

it('busca um produto existente pelo ID', async () => {
    const produto = await Produto.create({
        nome: 'Aruela',
        codigo: 'TESTE-01',
        estoque: 9,
        estoqueMinimo: 2
    });
    const resposta = await request(app).get(`/produtos/${produto.id}`)

    expect(resposta.status).toBe(200)
    expect(resposta.body.id).toBe(produto.id)
    expect(resposta.body.codigo).toBe(produto.codigo)
})

it('retorna 404 ao buscar um produto inexistente', async () => {
    const produto = await Produto.create({
        nome: 'Porca',
        codigo: 'TESTE-02',
        estoque: 6,
        estoqueMinimo: 1
    });
    await produto.destroy()
    
    const resposta = await request(app).get(`/produtos/${produto.id}`)
    expect(resposta.status).toBe(404)
})

it('retorna 400 ao buscar um produto com ID inválido', async () => {
    const resposta = await request(app).get(`/produtos/abc`)
    expect(resposta.status).toBe(400)
})

it('atualiza os dados de um produto' , async () => {
    const produto = await Produto.create({
        nome: 'Parafuso',
        codigo: 'TESTE-03',
        estoque: 10,
        estoqueMinimo: 2
    });

    const dadosAtualizados = {
        nome: 'Parafuso Atualizado',
        codigo: 'TESTE-03-ATUALIZADO',
        descricao: 'Descrição atualizada',
        estoqueMinimo: 4
    }
    console.log('Produto antes da atualização:', produto.toJSON());
    
    const resposta = await request(app)
    .put(`/produtos/${produto.id}`)
    .send(dadosAtualizados)
    
    console.log('Produto após a atualização:', resposta.body);
    
    expect(resposta.status).toBe(200)
    const salvo = await Produto.findByPk(produto.id)
    expect(salvo.nome).toBe(dadosAtualizados.nome)
    expect(salvo.codigo).toBe(dadosAtualizados.codigo)
    expect(salvo.descricao).toBe(dadosAtualizados.descricao)
    expect(salvo.estoqueMinimo).toBe(dadosAtualizados.estoqueMinimo)
    expect(salvo.estoque).toBe(produto.estoque) // O estoque não deve ser alterado
})

it('exclui um produto existente', async () => {
    const produto = await Produto.create({
        nome: 'Anel',
        codigo: 'TESTE-DELETE',
        estoque: 5,
        estoqueMinimo: 1
    });
    const resposta = await request(app).delete(`/produtos/${produto.id}`)

    expect(resposta.status).toBe(204)
    expect(resposta.text).toBe('')
    const excluido = await Produto.findByPk(produto.id)
    expect(excluido).toBeNull()
})