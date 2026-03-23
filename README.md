# 🏎️ F1 Speed Data: High-Performance Write-Behind Caching

## 📝 Sobre o Projeto
Este projeto simula uma linha de chegada de Fórmula 1 para demonstrar como lidar com rajadas de dados (*data bursts*) em tempo real. O desafio central é capturar a telemetria de múltiplos carros cruzando a linha em milissegundos, sem causar gargalos ou perda de dados no banco de dados principal.

## 🏗️ Arquitetura (Write-Behind Caching)
Para resolver o problema de latência, o sistema utiliza a estratégia de **Write-Behind**:

1.  **Ingestão**: O Front-end envia os tempos de volta via API para o endpoint `/registrar-chegada`.
2.  **Buffer (Fast Layer)**: O Node.js grava instantaneamente no **Redis Cloud** (Memória RAM). A resposta ao usuário é extremamente rápida (< 5ms).
3.  **Persistência (Storage Layer)**: Quando o 5º carro cruza a linha (limite configurado), o sistema consolida os dados do Redis e realiza um **Batch Insert** no **Supabase** (PostgreSQL). Isso reduz significativamente o IOPS no banco de dados relacional.

## 🛠️ Tecnologias
- **Front-end**: HTML5, CSS3 (Animations), Vanilla JavaScript.
- **Back-end**: Node.js, Express.
- **Cache/Buffer**: Redis Stack (via Cloud ou Docker).
- **Banco de Dados**: Supabase (PostgreSQL).
- **Infraestrutura**: Docker & Docker Compose.

## 🚀 Guia de Instalação

Siga os passos abaixo para configurar e rodar o projeto em seu ambiente local:

### 1. Clonar o Repositório
```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

### 2. Instalar Dependências (Opcional se usar Docker)
Embora o Docker cuide das dependências dentro do container, é recomendável instalá-las localmente para suporte do editor (IntelliSense):
```bash
npm install
```

### 3. Configuração do Banco de Dados (Supabase)
1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard).
2. Crie um novo projeto ou use um existente.
3. No **SQL Editor**, execute o seguinte comando para criar a tabela necessária:

```sql
CREATE TABLE resultados_corrida (
    id bigint primary key generated always as identity,
    carro_id int8,
    nome_piloto text,
    tempo_volta text,
    created_at timestamptz DEFAULT now()
);
```

### 4. Configurar Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto e preencha com suas credenciais do **Redis Cloud** e **Supabase**:

```env
REDIS_URL=redis://default:SUA_SENHA@seu-host-redis:porta
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_KEY=sua-chave-anon-public
```

### 5. Executar com Docker
Certifique-se de que o Docker está rodando e execute:

```bash
# Construir e subir os containers
docker-compose up -d --build

# Acompanhar os logs da API para ver os registros em tempo real
docker logs -f f1-api
```

Acesse o projeto em `http://localhost:3000` (ou abra o arquivo `index.html` diretamente no navegador).

## 📊 Demonstração
Ao clicar em **"ACELERAR"**, os carros percorrem a pista.
1. O Front-end dispara requisições POST para a API.
2. A API salva cada tempo de volta no **Redis** instantaneamente.
3. Ao atingir o 5º carro, a API realiza um **Batch Insert** no **Supabase** e limpa o cache do Redis.
4. Você pode monitorar o Redis em tempo real com o comando: `redis-cli -u <SUA_URL_REDIS> MONITOR`.

---
Desenvolvido por **Otacilio Neto**
