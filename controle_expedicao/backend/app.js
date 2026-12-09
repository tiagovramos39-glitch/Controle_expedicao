import express from 'express';
import { produtoRoutes } from './routes/produtoRoutes.js';
import { expedicaoRoutes } from './routes/expedicaoRoutes.js';

export const app = express();

app.use(express.json());

app.use('/produtos', produtoRoutes);
app.use('/expedicoes', expedicaoRoutes);