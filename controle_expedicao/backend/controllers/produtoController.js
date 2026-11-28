import { Produto } from "../models/Produto.js";

export async function cadastrarProduto(req, res) {
    const produto = {
            nome: req.body.nome,
            codigo: req.body.codigo,
            descricao: req.body.descricao,
            estoque: req.body.estoque,
            estoqueMinimo: req.body.estoqueMinimo
        }
    
        if (!produto.nome.trim()) {return res.status(400).json({ "mensagem": "Nome é obrigatório" })}
        if (!produto.codigo.trim()) {return res.status(400).json({ "mensagem": "Código inválido" })}
        if (!produto.estoque.trim()||produto.estoque < 0||!Number.isInteger(estoque)) {return res.status(400).json({ "mensagem": "Quantidade inválida" })}
        if (!produto.estoqueMinimo.trim()||produto.estoqueMinimo < 0||!Number.isInteger(estoqueMinimo)) {return res.status(400).json({ "mensagem": "Quantidade mínima inválida" })}
    
        try{
        const produtoCadastrado = await Produto.create(produto)
        res.status(201).json(produtoCadastrado)
        } catch (erro) {
            res.status(500).send("Erro ao cadastrar produto")
        }
}

export async function listarProdutos(req, res) {
    try{
        const produtos = await Produto.findAll()
        res.status(200).json(produtos)
    } catch (erro){
        res.status(500).send("Erro ao listar produtos")
    }
}

export async function buscarPorId(req, res) {
    try{
            const produto = await Produto.findByPk(req.params.id)
    
            if(!produto) {
                return res.status(400).json({'mensagem': 'Produto não encontrado'})
            }
    
            res.status(200).json(produto)
        } catch (erro) {
            res.status(404).send('Erro ao buscar produto')
        }
}

export async function deletarProduto(req, res) {
    try{
        const produto = await Produto.findByPk(req.params.id)

        if (!produto) {
            return res.status(404).json({'mensagem': 'Produto não encontrado'})
        }

        await produto.destroy()
        res.status(204).send()
    } catch (erro) {
        res.status(500).send('Erro ao excluir produto')
    }
}

export async function atualizarProduto(req, res) {
    const dadosAtualizados = {
        nome: req.body.nome,
        codigo: req.body.codigo,
        descricao: req.body.descricao,
        estoque: req.body.estoque,
        estoqueMinimo: req.body.estoqueMinimo
    }

    if (!dadosAtualizados.nome) {return res.status(400).json({"mensagem": "Nome é obrigatório"})}
    if (!dadosAtualizados.codigo.trim()) {return res.status(400).json({ "mensagem": "Código é obrigatório" })}
    if (!dadosAtualizados.estoque.trim()||produto.estoque < 0||!Number.isInteger(estoque)) {return res.status(400).json({ "mensagem": "Quantidade inválida" })}
    if (!dadosAtualizados.estoqueMinimo.trim()||produto.estoqueMinimo < 0||!Number.isInteger(estoqueMinimo)) {return res.status(400).json({ "mensagem": "Quantidade mínima inválida" })}

    try {
        const produto = await Produto.findByPk(req.params.id)

        if(!produto) {
            return res.status(404).json({ 'mensagem': 'Produto não encontrado'})
        }
        await produto.update(dadosAtualizados)
        res.status(200).json(produto)
    } catch (erro) {
        res.status(500).send('Erro ao atualizar produto')
    }
}