const pool = require("../Config/database");

// Monta uma busca no banco de acordo com os filtros escolhidos.
async function buscarQuestoes(nomet, instituicao, nomed, nomea) {
    let sql = `
        SELECT * FROM filtragem
        WHERE 1=1
    `;

    let valores = [];
    let contador = 1;

    if (nomet) {
        sql += ` AND nomet ILIKE $${contador}`;
        valores.push(`%${nomet}%`);
        contador++;
    }

    if (instituicao) {
        sql += ` AND instituicao ILIKE $${contador}`;
        valores.push(`%${instituicao}%`);
        contador++;
    }

    if (nomed) {
        sql += ` AND nomed ILIKE $${contador}`;
        valores.push(`%${nomed}%`);
        contador++;
    }

    if (nomea) {
        sql += ` AND nomea ILIKE $${contador}`;
        valores.push(`%${nomea}%`);
    }

    const result = await pool.query(sql, valores);
    return result.rows;
}

async function buscarFiltros(nomea) {
    const result = await pool.query(`
        SELECT
            COALESCE(
                array_agg(DISTINCT nomet ORDER BY nomet)
                    FILTER (WHERE nomet IS NOT NULL AND nomet <> ''),
                '{}'
            ) AS temas,
            COALESCE(
                array_agg(DISTINCT instituicao ORDER BY instituicao)
                    FILTER (WHERE instituicao IS NOT NULL AND instituicao <> ''),
                '{}'
            ) AS bancas,
            COALESCE(
                array_agg(DISTINCT nomed ORDER BY nomed)
                    FILTER (WHERE nomed IS NOT NULL AND nomed <> ''),
                '{}'
            ) AS dificuldades
        FROM filtragem
        WHERE $1::text IS NULL OR nomea ILIKE $1
    `, [nomea ? `%${nomea}%` : null]);

    return result.rows[0];
}

module.exports = {
    buscarQuestoes,
    buscarFiltros
};