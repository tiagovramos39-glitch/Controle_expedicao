import { Produto } from "../models/Produto.js";

export async function cadastrarProduto(req, res) {
    const produto = {
        nome: req.body.nome,
        codigo: req.body.codigo,
        descricao: req.body.descricao,
        estoque: req.body.estoque,
        estoqueMinimo: req.body.estoqueMinimo
    }

    if (typeof produto.nome !== "string" || !produto.nome.trim() || produto.nome.trim().length > 255) { return res.status(400).json({ "mensagem": "Nome é obrigatório. Informe-o com até 255 caracteres." }) }
    if (typeof produto.codigo !== "string" || !produto.codigo.trim() || produto.codigo.trim().length > 255) { return res.status(400).json({ "mensagem": "Código inválido. Informe-o com até 255 caracteres." }) }
    if (produto.descricao != null && (typeof produto.descricao !== "string" || !produto.descricao.trim() || produto.descricao.trim().length > 255)) { return res.status(400).json({ "mensagem": "A descrição é opcional. Se for informa-la, faça-a em menos de 255 caracteres." }) }
    if (!produto.estoque || produto.estoque < 0 || !Number.isInteger(produto.estoque)) { return res.status(400).json({ "mensagem": "Quantidade inválida." }) }
    if (!produto.estoqueMinimo || produto.estoqueMinimo < 0 || !Number.isInteger(produto.estoqueMinimo)) { return res.status(400).json({ "mensagem": "Quantidade mínima inválida." }) }
    
    try {
        produto.nome = produto.nome.trim();
        produto.codigo = produto.codigo.trim();
        produto.descricao = produto.descricao ?? null;

        const produtoExistente = await Produto.findOne({
            where: { codigo: produto.codigo }
        });

        if (produtoExistente) {
            return res.status(409).json({ mensagem: 'Código de produto já cadastrado.' });
        }

        const produtoCadastrado = await Produto.create(produto)
        res.status(201).json(produtoCadastrado)
    } catch (erro) {
        res.status(500).send("Erro ao cadastrar produto")
    }
}

export async function listarProdutos(req, res) {
    
    try {
        const produtos = await Produto.findAll()
        res.status(200).json(produtos)
    } catch (erro) {
        res.status(500).send("Erro ao listar produtos")
    }
}

export async function buscarPorId(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    }
    try {
        const produto = await Produto.findByPk(id);

        if (!produto) {
            return res.status(404).json({ 'mensagem': 'Produto não encontrado' })
        }

        res.status(200).json(produto)
    } catch (erro) {
        res.status(404).send('Erro ao buscar produto')
    }
}

export async function deletarProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    }
    try {
        const produto = await Produto.findByPk(req.params.id)

        if (!produto) {
            return res.status(404).json({ 'mensagem': 'Produto não encontrado' })
        }

        await produto.destroy()
        res.status(204).send()
    } catch (erro) {
        res.status(500).send('Erro ao excluir produto')
    }
}

export async function atualizarProduto(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ mensagem: 'ID de produto inválido.' });
    }

    const dadosAtualizados = {
        nome: req.body.nome,
        codigo: req.body.codigo,
        descricao: req.body.descricao,
        estoqueMinimo: req.body.estoqueMinimo
    }

    if (!dadosAtualizados.nome.trim() || typeof dadosAtualizados.nome !== "string" || dadosAtualizados.nome.trim().length > 255) { return res.status(400).json({ "mensagem": "Nome é obrigatório. Informe-o com até 255 caracteres." }) }
    if (!dadosAtualizados.codigo.trim() || typeof dadosAtualizados.codigo !== "string" || dadosAtualizados.codigo.trim().length > 255) { return res.status(400).json({ "mensagem": "Código inválido. Informe-o com até 255 caracteres." }) }
    if (dadosAtualizados.descricao != null && !dadosAtualizados.descricao.trim() || typeof dadosAtualizados.descricao !== "string" || dadosAtualizados.descricao.trim().length > 255) { return res.status(400).json({ "mensagem": "A descrição é opcional. Se for informa-la, faça-a em menos de 255 caracteres." }) } 
    if (!dadosAtualizados.estoqueMinimo.trim() || dadosAtualizados.estoqueMinimo < 0 || !Number.isInteger(dadosAtualizados.estoqueMinimo)) { return res.status(400).json({ "mensagem": "Quantidade mínima inválida" }) }

   dadosAtualizados.nome = req.body.nome.trim();
   dadosAtualizados.codigo = req.body.codigo.trim();
   dadosAtualizados.descricao = req.body.descricao ?? null;


    try {
        const produto = await Produto.findByPk(req.params.id)

        if (!produto) {
            return res.status(404).json({ 'mensagem': 'Produto não encontrado' })
        }

        const produtoExistente = await Produto.findOne({
            where: { codigo: produto.codigo }
        });

        if (produtoExistente && produtoExistente.id !== id) {
            return res.status(409).json({
                mensagem: 'Código de produto já cadastrado'
            })
        }

        await produto.update(dadosAtualizados)

        res.status(200).json(produto)

    } catch (erro) {
        res.status(500).send('Erro ao atualizar produto')
    }
}