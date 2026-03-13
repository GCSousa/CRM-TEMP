# Sales Forecast CRM 🚀

Sistema empresarial avançado para gestão de orçamentos técnicos, controle de custos industriais e faturamento.

## 🛠️ Arquitetura de Produção (Full-Stack Next.js)

O sistema utiliza o **Next.js 15 App Router** como um framework full-stack. Não há um backend separado; as comunicações com o banco de dados ocorrem via **Server Actions**, que são funções seguras que rodam apenas no servidor.

### Camada de Persistência
- **Desenvolvimento**: Utiliza arquivos JSON locais (`src/data/db.json`) para agilidade.
- **Produção**: Conecta-se a um banco de dados **PostgreSQL** via um Pool de conexões centralizado em `src/lib/db.ts`.

### Configuração de Ambiente (.env)
```bash
# Define o modo de dados: 'json' ou 'sql'
DATABASE_MODE=sql

# URL de conexão com o banco real (Ex: PostgreSQL)
DATABASE_URL=postgresql://user:password@host:5432/database

# Segurança
NEXTAUTH_SECRET=sua_chave_secreta_aqui
```

### Esquema de Banco de Dados (SQL)
Execute este script no seu servidor PostgreSQL para criar as tabelas compatíveis com as tipagens do sistema:

```sql
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clients (
    id VARCHAR(50) PRIMARY KEY,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(20) UNIQUE NOT NULL,
    inscricao_estadual VARCHAR(50),
    inscricao_municipal VARCHAR(50),
    endereco TEXT NOT NULL,
    vendedor_responsavel_id VARCHAR(50) REFERENCES users(id),
    responsaveis JSONB NOT NULL DEFAULT '[]',
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE budgets (
    id VARCHAR(50) PRIMARY KEY,
    os VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    client_id VARCHAR(50) REFERENCES clients(id),
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente',
    value NUMERIC(15, 2) NOT NULL,
    cost NUMERIC(15, 2) NOT NULL,
    items JSONB NOT NULL, -- Snapshot fiscal e técnico
    taxes JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE activity_logs (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50),
    user_name VARCHAR(255),
    action VARCHAR(100),
    entity_type VARCHAR(50),
    entity_id VARCHAR(50),
    details TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Segurança e Middleware
O arquivo `src/middleware.ts` gerencia interceptações globais de requisições, permitindo implementar auditoria de tráfego e proteção de rotas antes mesmo do carregamento dos componentes.

© 2024 Sales Forecast CRM.
