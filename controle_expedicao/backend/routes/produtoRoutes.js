import { Router } from "express";
import { cadastrarProduto, buscarPorId, listarProdutos, deletarProduto, atualizarProduto } from "../controllers/produtoController.js";

export const produtoRoutes = Router()

produtoRoutes.post('/', cadastrarProduto)
produtoRoutes.get('/', listarProdutos)
produtoRoutes.get('/:id', buscarPorId)
produtoRoutes.get('/:id', deletarProduto)
produtoRoutes.get('/:id', atualizarProduto)