jest.mock('../BackEnd/src/Config/database', () => ({
    query: jest.fn()
}));

const http = require('node:http');
const jwt = require('jsonwebtoken');
const pool = require('../BackEnd/src/Config/database');

process.env.JWT_SECRET = 'api_route_test_secret';
const app = require('../BackEnd/app');

let server;

function request(path, token) {
    return new Promise((resolve, reject) => {
        const req = http.request({
            hostname: '127.0.0.1',
            port: server.address().port,
            path,
            method: 'GET',
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        }, (res) => {
            let body = '';
            res.setEncoding('utf8');
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                resolve({
                    status: res.statusCode,
                    body: body ? JSON.parse(body) : null
                });
            });
        });

        req.on('error', reject);
        req.end();
    });
}

beforeAll(async () => {
    await new Promise(resolve => {
        server = app.listen(0, resolve);
    });
});

afterAll(async () => {
    await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
    });
});

beforeEach(() => {
    pool.query.mockReset();
});

test('filtra questões pela categoria nomea', async () => {
    const questoes = [{ idq: 1, nomea: 'Gramática' }];
    pool.query.mockResolvedValue({ rows: questoes });

    const response = await request('/api/questoes?nomea=Gram%C3%A1tica');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(questoes);
    expect(pool.query.mock.calls[0][0]).toContain('nomea ILIKE $1');
    expect(pool.query.mock.calls[0][1]).toEqual(['%Gramática%']);
});

test('retorna opções dos filtros por categoria', async () => {
    const filtros = {
        temas: ['Análise Sintática'],
        bancas: ['ENEM'],
        dificuldades: ['Baixa']
    };
    pool.query.mockResolvedValue({ rows: [filtros] });

    const response = await request('/api/questoes/filtros?nomea=Gram%C3%A1tica');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(filtros);
    expect(pool.query.mock.calls[0][1]).toEqual(['%Gramática%']);
});

test('valida o token na rota de sessão', async () => {
    const token = jwt.sign(
        { email: 'mobile@example.test' },
        process.env.JWT_SECRET
    );

    const response = await request('/api/auth/sessao', token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ email: 'mobile@example.test' });
});
