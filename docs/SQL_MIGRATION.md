# Guia de Migração: JSON para PostgreSQL 🚀

Este guia descreve os passos necessários para migrar o **Sales Forecast CRM** de um armazenamento baseado em arquivos JSON para um banco de dados relacional **PostgreSQL**, garantindo escalabilidade e integridade dos dados.

## 1. Pré-requisitos

- Instância do PostgreSQL (v14 ou superior recomendada).
- Variáveis de ambiente configuradas no seu arquivo `.env`:

```bash
# Modo de operação
DATABASE_MODE=sql

# URL de conexão (Substitua pelos seus dados)
DATABASE_URL=postgresql://usuario:senha@host:5432/nome_do_banco
```

## 2. Estrutura de Tabelas (DDL)

Execute o script abaixo no seu console SQL para criar a estrutura compatível com os tipos definidos no sistema. Utilizamos `JSONB` para campos de arrays dinâmicos e configurações complexas.

```sql
-- -----------------------------------------------------
-- 1. Tabela de Usuários
-- -----------------------------------------------------
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 2. Tabela de Clientes
-- -----------------------------------------------------
CREATE TABLE clients (
    id VARCHAR(50) PRIMARY KEY,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(20) UNIQUE NOT NULL,
    inscricao_estadual VARCHAR(50),
    inscricao_municipal VARCHAR(50),
    endereco TEXT NOT NULL,
    telefone VARCHAR(50),
    email VARCHAR(255),
    responsaveis JSONB NOT NULL DEFAULT '[]', -- Lista de Responsavel[]
    area_atuacao VARCHAR(100),
    vendedor_responsavel_id VARCHAR(50) REFERENCES users(id),
    representante_vinculado_id VARCHAR(50),
    observacoes TEXT,
    tags JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 3. Tabela de Fornecedores
-- -----------------------------------------------------
CREATE TABLE suppliers (
    id VARCHAR(50) PRIMARY KEY,
    razao_social VARCHAR(255) NOT NULL,
    nome_fantasia VARCHAR(255) NOT NULL,
    cpf_cnpj VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255),
    telefone VARCHAR(50),
    endereco TEXT,
    categoria VARCHAR(100),
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 4. Tabela de Produtos
-- -----------------------------------------------------
CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    cost NUMERIC(15, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20),
    ncm VARCHAR(20),
    cfop VARCHAR(20),
    delivery_time VARCHAR(100),
    last_quoted_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 5. Tabela de Serviços
-- -----------------------------------------------------
CREATE TABLE services (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cost NUMERIC(15, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20),
    service_type VARCHAR(20) DEFAULT 'padrão', -- 'padrão' ou 'derivado'
    percentage NUMERIC(5, 2),
    derived_from_ids JSONB DEFAULT '[]',
    service_code VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 6. Tabela de Despesas
-- -----------------------------------------------------
CREATE TABLE expenses (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cost NUMERIC(15, 2) NOT NULL DEFAULT 0,
    unit VARCHAR(20),
    is_derived BOOLEAN DEFAULT FALSE,
    percentage NUMERIC(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 7. Tabelas de Impostos e Prazos
-- -----------------------------------------------------
CREATE TABLE taxes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    percentage NUMERIC(5, 2) NOT NULL
);

CREATE TABLE tax_groups (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    tax_ids JSONB NOT NULL -- Lista de IDs de impostos
);

CREATE TABLE payment_terms (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    installments JSONB NOT NULL, -- Lista de {days, percentage}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 8. Tabela de Orçamentos (Budgets)
-- -----------------------------------------------------
CREATE TABLE budgets (
    id VARCHAR(50) PRIMARY KEY,
    os VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    internal_notes TEXT,
    client_id VARCHAR(50) NOT NULL REFERENCES clients(id),
    salesperson_id VARCHAR(50) NOT NULL REFERENCES users(id),
    estimator_id VARCHAR(50) NOT NULL REFERENCES users(id),
    status VARCHAR(20) NOT NULL DEFAULT 'Pendente',
    value NUMERIC(15, 2) NOT NULL,
    cost NUMERIC(15, 2) NOT NULL,
    items JSONB NOT NULL,        -- Snapshot completo dos itens na criação
    taxes JSONB DEFAULT '[]',    -- Snapshot dos impostos aplicados
    commissions JSONB DEFAULT '[]', -- Snapshot das comissões
    payment_term_id VARCHAR(50),
    discount NUMERIC(5, 2) DEFAULT 0,
    tags JSONB DEFAULT '[]',
    project_status VARCHAR(50),
    billing_status VARCHAR(50),
    invoice_number VARCHAR(50),
    sent_date TIMESTAMP WITH TIME ZONE,
    closed_date TIMESTAMP WITH TIME ZONE,
    delivery_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 9. Tabelas de Histórico e Alertas
-- -----------------------------------------------------
CREATE TABLE contact_history (
    id VARCHAR(50) PRIMARY KEY,
    client_id VARCHAR(50) NOT NULL REFERENCES clients(id),
    contacted_person VARCHAR(255),
    type VARCHAR(50),
    subject TEXT,
    contact_date TIMESTAMP WITH TIME ZONE NOT NULL,
    follow_up_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id VARCHAR(50) PRIMARY KEY,
    client_id VARCHAR(50) NOT NULL REFERENCES clients(id),
    type VARCHAR(50),
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- 10. Tabelas de Receitas (Templates)
-- -----------------------------------------------------
CREATE TABLE recipes (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE recipe_items (
    id VARCHAR(50) PRIMARY KEY,
    recipe_id VARCHAR(50) NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    item_id VARCHAR(50) NOT NULL,
    item_type VARCHAR(20) NOT NULL, -- 'Produto', 'Serviço', 'Despesa'
    quantity NUMERIC(10, 2) NOT NULL DEFAULT 1
);

-- -----------------------------------------------------
-- 11. Auditoria e Configurações
-- -----------------------------------------------------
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

CREATE TABLE system_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    man_hour_cost NUMERIC(15, 2) DEFAULT 0,
    default_discount NUMERIC(5, 2) DEFAULT 0,
    company_data JSONB, -- Razão Social, CNPJ, etc.
    appearance_data JSONB, -- Cores, Logo, Radius
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## 3. Estratégia de Migração de Dados

Para migrar os dados do `db.json` atual para o novo banco SQL:

1.  **Backup**: Faça uma cópia de segurança do seu `src/data/db.json`.
2.  **Script de Ingestão**: Recomenda-se criar um script temporário em Node.js que leia o JSON, itere sobre as coleções e execute `INSERT` nas tabelas correspondentes.
3.  **Sequência de Importação**:
    - Primeiro: `users`, `system_settings`.
    - Segundo: `clients`, `suppliers`, `products`, `services`, `expenses`, `taxes`.
    - Terceiro: `tax_groups`, `payment_terms`, `recipes`.
    - Quarto: `budgets`, `contact_history`, `notifications`, `recipe_items`.
    - Quinto: `activity_logs`.

## 4. Atualização das Server Actions

Após configurar o banco, você precisará atualizar as funções em `src/lib/db.ts` (dentro de `sqlAdapter`) para realizar as queries via `pool.query()`.

Exemplo de transição de leitura de usuários:
```typescript
// De:
const users = db.users;

// Para:
const result = await pool.query('SELECT * FROM users ORDER BY name ASC');
const users = result.rows;
```

---
*Este documento serve como referência técnica. Certifique-se de testar os scripts em ambiente de staging antes de aplicá-los em produção.*
