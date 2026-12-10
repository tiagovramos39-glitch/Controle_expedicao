import { expect, it, beforeAll, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { sequelize } from '../database.js'
import { app } from '../app.js'
import { Expedicao } from '../models/Expedicao.js'
import { Produto } from '../models/Produto.js'

beforeAll(async () => {
    await sequelize.sync()
})

beforeEach(async () => {
    await Expedicao.destroy({ where: {} })
    await Produto.destroy({ where: {} })
})

afterAll(async () => {
    await Expedicao.destroy({ where: {} })
    await Produto.destroy({ where: {} })
    await sequelize.close()
})

it('POST/expedicoes retorna 201 ao cadastrar uma expedição', async function () {
    const produto = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 10,
        estoqueMinimo: 0
    });
    const expedicao = {
        produtoId: produto.id,
        destinatario: 'Empresa ABC',
        quantidade: 5,
        observacao: 'Entrega prioritária'
    };
    const resposta = await request(app)
        .post('/expedicoes')
        .send(expedicao)

        const salva = await Expedicao.findByPk(resposta.body.id)

    expect(resposta.status).toBe(201)
    expect(salva).not.toBeNull();
    expect(salva.produtoId).toBe(expedicao.produtoId);
    expect(salva.destinatario).toBe(expedicao.destinatario);
    expect(salva.quantidade).toBe(expedicao.quantidade);
    expect(salva.observacao).toBe(expedicao.observacao);
    expect(salva.status).toBe('pendente');
    expect(salva.dataSolicitacao).not.toBeNull();
    expect(salva.dataExpedicao).toBeNull();
});

it('GET /expedicoes retorna 200 com a lista todas as expedições', async function () {
    const produto = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 100,
        estoqueMinimo: 10
    });
    const expedicao = await Expedicao.create({
        produtoId: produto.id,
        destinatario: 'Empresa ABC',
        quantidade: 10,
        dataSolicitacao: '2026-12-01'
    });
    const resposta = await request(app).get('/expedicoes')

    expect(resposta.status).toBe(200)
    expect(resposta.body.length).toBe(1)
    expect(resposta.body[0].id).toBe(expedicao.id)
    expect(resposta.body[0].produtoId).toBe(expedicao.produtoId)
    expect(resposta.body[0].destinatario).toBe(expedicao.destinatario)
    expect(resposta.body[0].quantidade).toBe(expedicao.quantidade)
    expect(resposta.body[0].dataSolicitacao).toBe(expedicao.dataSolicitacao)
});

it('GET /expedicoes/:id retorna 200 quando a expedição existe', async function () {
    const produto = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 100,
        estoqueMinimo: 10
    });
    const expedicao = await Expedicao.create({
        produtoId: produto.id,
        destinatario: 'Empresa ABC',
        quantidade: 10,
        dataSolicitacao: '2026-12-01',
        observacao: 'Entrega prioritária'
    });
    const resposta = await request(app).get(`/expedicoes/' + expedicao.id`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.id).toBe(expedicao.id);
    expect(resposta.body.produtoId).toBe(expedicao.produtoId);
    expect(resposta.body.destinatario).toBe(expedicao.destinatario);
    expect(resposta.body.quantidade).toBe(expedicao.quantidade);
    expect(resposta.body.observacao).toBe(expedicao.observacao);
    expect(resposta.body.status).toBe('PENDENTE');
    expect(resposta.body.produto.nome).toBe(produto.nome);
});

it('PUT /expedicoes/:id retorna 200 ao atualizar uma expedição', async function () {
    const produto = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 100,
        estoqueMinimo: 10
    });
    const expedicao = await Expedicao.create({
        produtoId: produto.id,
        destinatario: 'Empresa ABC',
        quantidade: 10,
        dataSolicitacao: '2026-12-01',
        observacao: 'Entrega prioritária'
    });
    const novosDados = {
        produtoId: produto.id,
        destinatario: 'Empresa XYZ',
        quantidade: 20,
        observacao: 'Nova observação'
    };
    const resposta = await request(app)
        .put('/expedicoes/' + expedicao.id)
        .send(novosDados);

    const consulta = await request(app)
    .get('/expedicoes/' + expedicao.id);

    expect(resposta.status).toBe(200);
    expect(consulta.status).toBe(200);
    expect(consulta.body.produtoId).toBe(novosDados.produtoId);
    expect(consulta.body.destinatario).toBe(novosDados.destinatario);
    expect(consulta.body.quantidade).toBe(novosDados.quantidade);
    expect(consulta.body.observacao).toBe(novosDados.observacao);
    expect(consulta.body.dataSolicitacao).toBe(expedicao.dataSolicitacao);
    expect(consulta.body.status).toBe(expedicao.status);
    expect(consulta.body.dataExpedicao).toBe(expedicao.dataExpedicao);
});

it('DELETE /expedicoes/:id retorna 204 quando a expedição é excluída', async function () {
    const produto = await Produto.create({
        nome: 'Rolamento',
        codigo: 'ROL-001',
        estoque: 100,
        estoqueMinimo: 10
    });
    const expedicao = await Expedicao.create({
        produtoId: produto.id,
        destinatario: 'Empresa ABC',
        quantidade: 10,
        dataSolicitacao: '2026-12-01'
    });
    const resposta = await request(app)
    .delete('/expedicoes/' + expedicao.id);

    const consulta = await request(app)
    .get('/expedicoes/' + expedicao.id);

    expect(resposta.status).toBe(204);
    expect(resposta.text).toBe('');
    expect(consulta.status).toBe(404);
    expect(consulta.body.mensagem).toBe('Expedição não encontrada.');
});