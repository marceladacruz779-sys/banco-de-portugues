jest.mock('../BackEnd/src/Models/filtragemModel', () => ({
    buscarQuestoes: jest.fn(),
    buscarFiltros: jest.fn()
}));

// Esses testes verificam a comunicação entre o controller e o model.
const filtroModel = require('../BackEnd/src/Models/filtragemModel');
const filtroController = require('../BackEnd/src/Controllers/filtragemController');
const { buscarQuestoes } = filtroController;

// Simula a resposta HTTP devolvida pelo controller.
function criarResposta() {
    return {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };
}

beforeEach(() => {
    // Limpa chamadas anteriores para que cada teste comece isolado.
    jest.clearAllMocks();
});

// FIL01 - Buscar questões com filtros
test('Deve retornar questões encontradas', async () => {
    const questoes = [{ id: 1, nomet: 'Literatura' }];

    filtroModel.buscarQuestoes.mockResolvedValue(questoes);

    const req = {
        query: {
            nomet: 'Literatura',
            instituicao: 'ENEM',
            nomed: 'Fácil',
            nomea: 'Gramática'
        }
    };

    const res = criarResposta();

    await buscarQuestoes(req, res);

    expect(filtroModel.buscarQuestoes).toHaveBeenCalledWith(
        'Literatura',
        'ENEM',
        'Fácil',
        'Gramática'
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(questoes);
});

// FIL02 - Buscar sem filtros
test('Deve realizar consulta quando nenhum filtro for informado', async () => {
    filtroModel.buscarQuestoes.mockResolvedValue([]);

    const req = { query: {} };
    const res = criarResposta();

    await buscarQuestoes(req, res);

    expect(filtroModel.buscarQuestoes).toHaveBeenCalledWith(
        undefined,
        undefined,
        undefined,
        undefined
    );

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith([]);
});

test('Deve retornar opções de filtros da categoria', async () => {
    const filtros = {
        temas: ['Análise Sintática'],
        bancas: ['ENEM'],
        dificuldades: ['Baixa']
    };
    filtroModel.buscarFiltros.mockResolvedValue(filtros);

    const req = { query: { nomea: 'Gramática' } };
    const res = criarResposta();

    await filtroController.buscarFiltros(req, res);

    expect(filtroModel.buscarFiltros).toHaveBeenCalledWith('Gramática');
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(filtros);
});

// FIL03 - Erro durante a consulta
test('Deve retornar erro 500 quando a consulta falhar', async () => {
    filtroModel.buscarQuestoes.mockRejectedValue(
        new Error('Erro de conexão')
    );

    const req = { query: {} };
    const res = criarResposta();

    await buscarQuestoes(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
        mensagem: 'Erro ao buscar questões',
        erro: 'Erro de conexão'
    });
});

test('Deve retornar erro 500 quando a busca de filtros falhar', async () => {
    filtroModel.buscarFiltros.mockRejectedValue(new Error('Erro de conexão'));

    const req = { query: { nomea: 'Gramática' } };
    const res = criarResposta();

    await filtroController.buscarFiltros(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
        mensagem: 'Erro ao buscar filtros',
        erro: 'Erro de conexão'
    });
});