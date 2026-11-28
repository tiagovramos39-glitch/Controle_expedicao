import { DataTypes } from "sequelize";
import { sequelize } from "../database.js";

export const Produto = sequelize.define('Produto', {
    nome: DataTypes.STRING,
    codigo: DataTypes.STRING,
    descricao: DataTypes.STRING,
    estoque:DataTypes.INTEGER,
    estoqueMinimo:DataTypes.INTEGER
}, { tableName: 'produtos'})