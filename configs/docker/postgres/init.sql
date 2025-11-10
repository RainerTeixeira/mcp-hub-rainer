-- Criação de extensões úteis
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Criação de roles específicas para a aplicação
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mcp_app') THEN
        CREATE ROLE mcp_app WITH NOLOGIN NOSUPERUSER INHERIT NOCREATEDB NOCREATEROLE NOREPLICATION;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mcp_migration') THEN
        CREATE ROLE mcp_migration WITH LOGIN PASSWORD 'migration_pass' NOSUPERUSER INHERIT NOCREATEDB NOCREATEROLE NOREPLICATION;
    END IF;
END
$$;

-- Criação do esquema da aplicação
CREATE SCHEMA IF NOT EXISTS mcp_hub AUTHORIZATION mcp_app;

-- Permissões para o esquema
GRANT USAGE ON SCHEMA mcp_hub TO mcp_app;
GRANT CREATE ON SCHEMA mcp_hub TO mcp_migration;

-- Configuração do search_path para os usuários
ALTER ROLE mcp_app SET search_path = mcp_hub, public;
ALTER ROLE mcp_migration SET search_path = mcp_hub, public;

-- Comentários
COMMENT ON SCHEMA mcp_hub IS 'Esquema principal da aplicação MCP Hub';

-- Configuração para permitir conexões locais sem senha (apenas para desenvolvimento)
-- ATENÇÃO: Não use em produção!
ALTER USER postgres WITH PASSWORD 'postgres';

-- Criação de um usuário para a aplicação
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mcp_application') THEN
        CREATE USER mcp_application WITH PASSWORD 'mcp_application_pass';
        GRANT mcp_app TO mcp_application;
    END IF;
END
$$;
