import { Expedicao } from '../models/Expedicao.js';
import { Produto } from '../models/Produto.js';

export async function cadastrarExpedicao(req, res) {
    const hoje = new Date().toLocaleDateString('sv-SE', {
        timeZone: 'America/Sao_Paulo'
    });

    const expedicao = {
        produtoId: req.body.produtoId,
        destinatario: req.body.destinatario,
        quantidade: req.body.quantidade,
        dataSolicitacao: hoje,
        observacao: req.body.observacao
    };

    if (typeof expedicao.destinatario !== "string" || !expedicao.destinatario.trim() || expedicao.destinatario.trim().length > 255) { return res.status(400).json({ "mensagem": "Destinatário é obrigatório. Informe-o com até 255 caracteres." }) }
    if (!expedicao.quantidade || expedicao.quantidade < 1 || !Number.isInteger(expedicao.quantidade)) { return res.status(400).json({ "mensagem": "Quantidade inválida." }) }
    if (expedicao.observacao != null && (typeof expedicao.observacao !== "string" || !expedicao.observacao.trim() || expedicao.observacao.trim().length > 255)) { return res.status(400).json({ "mensagem": "A observação é opcional. Se for informa-la, faça-a em menos de 255 caracteres." }) }

    if (!Number.isInteger(expedicao.produtoId)
        || expedicao.produtoId < 1) {
        return res.status(400).json({
            mensagem: 'ID de produto inválido.'
        });
    } try {
        const produto = await Produto.findByPk(expedicao.produtoId);
        if (!produto) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }

        const criada = await Expedicao.create(expedicao);
        res.status(201).json(criada);
    } catch (erro) {
        return res.status(400).json({
            mensagem: 'Confira os dados da expedição.',
        });
    }
    return res.status(500).json({
        mensagem: 'Erro ao cadastrar expedição.'
    });
}

export async function listarExpedicoes(req, res) {
    try {
        const expedicoes = await Expedicao.findAll({
            include: {
                model: Produto,
                as: 'produto'
            }
        });
        res.status(200).json(expedicoes);
    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao listar expedições.'
        });
    }
}

export async function buscarExpedicao(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de expedição inválido.'
        });
    }
    try {
        const expedicao = await Expedicao.findByPk(id, {
            include: { model: Produto, as: 'produto' }
        });
        if (!expedicao) {
            return res.status(404).json({
                mensagem: 'Expedição não encontrada.'
            });
        }
        res.status(200).json(expedicao);
    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao buscar expedição.'
        });
    }
}

export async function atualizarExpedicao(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de expedição inválido.'
        });
    }
    const dados = {
        produtoId: req.body.produtoId,
        destinatario: req.body.destinatario,
        quantidade: req.body.quantidade,
        observacao: req.body.observacao,
    };
    if (!Number.isInteger(dados.produtoId) || dados.produtoId < 1) {
        return res.status(400).json({
            mensagem: 'ID de produto inválido.'
        });
    }
    if (typeof dados.destinatario !== 'string'
        || !dados.destinatario.trim()
        || !Number.isInteger(dados.quantidade)
        || dados.quantidade < 1) {
        return res.status(400).json({
            mensagem: 'Confira destinatário e quantidade.'
        });
    }
    try {
        const expedicao = await Expedicao.findByPk(id);
        if (!expedicao) {
            return res.status(404).json({
                mensagem: 'Expedição não encontrada.'
            });
        }
        const produto = await Produto.findByPk(dados.produtoId);
        if (!produto) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }
        await expedicao.update(dados);
        res.status(200).json(expedicao);

    } catch (erro) {
        if (erro.name === 'SequelizeValidationError') {
            return res.status(400).json({
                mensagem: 'Confira os dados da expedição.'
            });
        }
        return res.status(500).json({
            mensagem: 'Erro ao atualizar expedição.'
        });
    }
}

export async function excluirExpedicao(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de expedição inválido.'
        });
    }
    try {
        const removidas = await Expedicao.destroy({
            where: { id: id }
        });
        if (removidas === 0) {
            return res.status(404).json({
                mensagem: 'Expedição não encontrada.'
            });
        }
        res.status(204).send();
    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao excluir expedição.'
        });
    }
}

export async function atualizarStatusExpedicao(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            mensagem: 'ID de expedição inválido.'
        });
    }

    const status = req.body.status;
    const statusesValidos = ['PENDENTE', 'EXPEDIDO', 'CONCLUIDA', 'CANCELADO'];
    if (!statusesValidos.includes(status)) {
        return res.status(400).json({
            mensagem: 'Informe um status válido.'
        });
    }

    try {
        const expedicao = await Expedicao.findByPk(id);
        if (!expedicao) {
            return res.status(404).json({
                mensagem: 'Expedição não encontrada.'
            });
        }

        const produto = await Produto.findByPk(expedicao.produtoId);
        if (!produto) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }

        if (expedicao.quantidade > produto.estoque) {
            return res.status(400).json({
                mensagem: 'Quantidade solicitada maior que o estoque disponível.'
            });
        }
        
        const dados = { status: status };
        if (status === 'EXPEDIDO' && !expedicao.dataExpedicao) {
            dados.dataExpedicao = new Date().toLocaleDateString('sv-SE', {
                timeZone: 'America/Sao_Paulo'
            });
        }

        if (expedicao.status === 'CANCELADO' && status === 'PENDENTE') {
            return res.status(400).json({
                mensagem: 'Não é possível reativar uma expedição cancelada.'
            });
        }

        if (expedicao.status === 'CANCELADO' && status === 'EXPEDIDO') {
            return res.status(400).json({
                mensagem: 'Não é possível expedir uma expedição cancelada.'
            });
        }

        if (expedicao.status === 'EXPEDIDO' && status === 'PENDENTE') {
            return res.status(400).json({
                mensagem: 'Não é possível reverter uma expedição expedida para pendente.'
            });
        }

        if (status === 'CANCELADO') {
            if (expedicao.status === 'EXPEDIDO') {
                const produto = await Produto.findByPk(expedicao.produtoId);
                if (!produto) {
                    return res.status(404).json({
                        mensagem: 'Produto não encontrado.'
                    });
                }
                await produto.update({ estoque: produto.estoque + expedicao.quantidade });
            }
        await expedicao.update({
            status: 'CANCELADO',
            dataExpedicao: null
        });
    }
        res.status(200).json(expedicao);
    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao atualizar status da expedição.'
        });
    }
}