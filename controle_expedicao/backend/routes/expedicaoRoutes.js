import { Router } from 'express';
import {cadastrarExpedicao, 
    listarExpedicoes, 
    buscarExpedicao,
    atualizarExpedicao,
    atualizarStatusExpedicao,
    excluirExpedicao
} from '../controllers/expedicaoController.js';

export const expedicaoRoutes = Router()

expedicaoRoutes.post('/', cadastrarExpedicao)
expedicaoRoutes.get('/', listarExpedicoes)
expedicaoRoutes.get('/:id', buscarExpedicao)
expedicaoRoutes.put('/:id', atualizarExpedicao)
expedicaoRoutes.delete('/:id', excluirExpedicao)
expedicaoRoutes.patch('/:id/status', atualizarStatusExpedicao);