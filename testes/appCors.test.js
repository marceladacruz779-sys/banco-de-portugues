
// Importa o módulo HTTP do Node.js.
// Ele permite realizar requisições diretamente ao servidor.
const http = require('http');

// Guarda a URL original do frontend configurada no ambiente.
const originalFrontendUrl = process.env.FRONTEND_URL;

// Define temporariamente qual frontend será considerado autorizado.
process.env.FRONTEND_URL = 'https://banco-de-portugues.vercel.app';

// Importa a aplicação backend, que contém as configurações de rotas e CORS.
const app = require('../BackEnd/app');

// Restaura a variável FRONTEND_URL ao valor original.
// Isso evita alterações permanentes na configuração do ambiente.
if (originalFrontendUrl === undefined) {
    delete process.env.FRONTEND_URL;
} else {
    process.env.FRONTEND_URL = originalFrontendUrl;
}

// Variável que armazenará o servidor HTTP utilizado no teste.
let server;

// Função responsável por verificar se uma origem está autorizada pelo CORS.
function getAllowedOrigin(origin) {

    // Retorna uma Promise, que permite aguardar a resposta da requisição.
    return new Promise((resolve, reject) => {

        // Cria uma requisição HTTP para o servidor local.
        const request = http.request({

            // Endereço local onde o servidor está sendo executado.
            hostname: '127.0.0.1',

            // Utiliza a porta que foi atribuída ao servidor.
            port: server.address().port,

            // Rota do backend utilizada para realizar o teste.
            path: '/api/auth/login',

            // Utiliza OPTIONS para verificar as permissões do CORS.
            method: 'OPTIONS',

            // Cabeçalhos enviados na requisição.
            headers: {

                // Informa qual frontend está tentando acessar a API.
                Origin: origin,

                // Informa que o frontend pretende utilizar o método POST.
                'Access-Control-Request-Method': 'POST',

                // Informa que a requisição pretende enviar conteúdo JSON.
                'Access-Control-Request-Headers': 'content-type'
            }

        // Executa esta função quando o servidor envia uma resposta.
        }, response => {

            // Descarta o conteúdo da resposta, pois o teste só precisa dos cabeçalhos.
            response.resume();

            // Aguarda o término da resposta HTTP.
            response.on('end', () => {

                // Obtém o cabeçalho que informa qual origem foi autorizada.
                // Se ele não existir, retorna null.
                resolve(response.headers['access-control-allow-origin'] || null);
            });
        });

        // Caso aconteça algum erro na requisição, rejeita a Promise.
        request.on('error', reject);

        // Finaliza e envia a requisição HTTP.
        request.end();
    });
}

// Executa antes de todos os testes.
// Inicializa o servidor em uma porta disponível.
beforeAll(async () => {
    await new Promise(resolve => {

        // Inicia a aplicação e aguarda o servidor ficar disponível.
        // O valor 0 permite que o sistema escolha uma porta livre.
        server = app.listen(0, resolve);
    });
});

// Executa depois de todos os testes.
// Fecha o servidor para liberar os recursos utilizados.
afterAll(async () => {
    await new Promise((resolve, reject) => {

        // Fecha o servidor.
        server.close(error => error ? reject(error) : resolve());
    });
});

// Executa o mesmo teste para cada origem informada na lista.
test.each([

    // Frontend executado localmente pelo endereço localhost.
    'http://localhost:8081',

    // Frontend executado localmente pelo endereço IPv4.
    'http://127.0.0.1:8081',

    // Frontend publicado na plataforma Vercel.
    'https://banco-de-portugues.vercel.app'

// Verifica se cada origem autorizada é aceita pelo CORS.
])('allows the configured frontend origin %s', async origin => {

    // Confirma que o servidor retorna a própria origem enviada.
    await expect(getAllowedOrigin(origin)).resolves.toBe(origin);
});

// TESTE: Verifica se uma origem não configurada é bloqueada.
test('does not allow an unconfigured origin', async () => {

    // Envia uma origem que não está na lista de permitidas.
    // O resultado esperado é null, indicando ausência de autorização.
    await expect(
        getAllowedOrigin('https://not-allowed.example')
    ).resolves.toBeNull();
});
