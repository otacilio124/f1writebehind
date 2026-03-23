require('dotenv').config();
const express = require('express');
const cors = require('cors');
const redis = require('redis');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// CONFIGURAÇÃO REDIS
const redisClient = redis.createClient({
    url: 'redis://default:k1hWsj6q7oSIESJhams4QIO3TJOdfSDB@redis-16639.crce278.sa-east-1-2.ec2.cloud.redislabs.com:16639'
});

redisClient.on('error', err => console.log('❌ Erro no Redis:', err));

redisClient.connect().then(() => {
    console.log('✅ Conectado ao Redis Cloud com sucesso!');
}).catch(err => {
    console.error('❌ Falha na conexão:', err);
});

// CONFIGURAÇÃO SUPABASE
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const TOTAL_CARROS = 5;
const KEY_REDIS = 'corrida:atual';

app.post('/registrar-chegada', async (req, res) => {
    const { carro_id, nome_piloto, tempo_volta } = req.body;

    try {
        // 1. GRAVAÇÃO RELÂMPAGO NO REDIS
        await redisClient.hSet(KEY_REDIS, `carro:${carro_id}`, JSON.stringify({ nome_piloto, tempo_volta }));

        const count = await redisClient.hLen(KEY_REDIS);
        console.log(`🏎️  ${nome_piloto} chegou! (${count}/${TOTAL_CARROS})`);

        // 2. SE FOR O ÚLTIMO, SINCRONIZA COM SUPABASE (BATCH)
        if (count === TOTAL_CARROS) {
            const dados = await redisClient.hGetAll(KEY_REDIS);
            const batch = Object.values(dados).map(d => {
                const item = JSON.parse(d);
                return { carro_id, nome_piloto: item.nome_piloto, tempo_volta: item.tempo_volta };
            });

            const { error } = await supabase.from('resultados_corrida').insert(batch);

            if (!error) {
                console.log('🚀 Dados persistidos no Supabase e limpando Redis!');
                await redisClient.del(KEY_REDIS);
            }
        }

        res.json({ status: 'Ok no Redis!' });
    } catch (e) {
        res.status(500).send(e.message);
    }
});

app.listen(3000, () => console.log('🏁 Servidor F1 rodando na porta 3000'));