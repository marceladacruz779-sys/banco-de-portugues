const filtroModel = require("../Models/filtragemModel");

// Recebe os filtros enviados pela página e devolve as questões encontradas.
async function buscarQuestoes(req, res){
    try{
        // Os filtros são enviados pela URL.
        const { nomet, instituicao, nomed, nomea } = req.query;

        // Busca as questões no banco usando os filtros informados.
        const resultado = await filtroModel.buscarQuestoes(
            nomet,
            instituicao,
            nomed,
            nomea
        );

        res.status(200).json(resultado);
    } catch(erro) {
        res.status(500).json({
            mensagem: "Erro ao buscar questões",
            erro: erro.message
        });
    }
}

async function buscarFiltros(req, res) {
    try {
        const { nomea } = req.query;
        const resultado = await filtroModel.buscarFiltros(nomea);

        res.status(200).json(resultado);
    } catch (erro) {
        res.status(500).json({
            mensagem: "Erro ao buscar filtros",
            erro: erro.message
        });
    }
}

module.exports = {
    buscarQuestoes,
    buscarFiltros
};