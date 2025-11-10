-- Script para listar todas as tabelas e seus dados

-- Função para listar todas as tabelas no schema público
SELECT 
    table_name
FROM 
    information_schema.tables 
WHERE 
    table_schema = 'public' 
    AND table_type = 'BASE TABLE'
ORDER BY 
    table_name;

-- Para cada tabela, vamos criar uma consulta dinâmica para listar os dados
DO $$
DECLARE
    r RECORD;
    query text;
    row_count integer;
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'DADOS DAS TABELAS DO BANCO DE DADOS';
    RAISE NOTICE '========================================';
    
    -- Para cada tabela no schema público
    FOR r IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
    LOOP
        -- Verifica se a tabela tem dados
        EXECUTE format('SELECT COUNT(*) FROM public.%I', r.table_name) INTO row_count;
        
        RAISE NOTICE '';
        RAISE NOTICE 'TABELA: % (Registros: %)', r.table_name, row_count;
        RAISE NOTICE '----------------------------------------';
        
        IF row_count > 0 THEN
            -- Se a tabela tiver dados, exibe as primeiras 50 linhas
            BEGIN
                -- Usando EXECUTE para executar a consulta dinâmica
                FOR query IN EXECUTE format('SELECT jsonb_pretty(to_jsonb(array_agg(t))) FROM (SELECT * FROM public.%I LIMIT 50) t', r.table_name)
                LOOP
                    RAISE NOTICE '%', query;
                END LOOP;
            EXCEPTION WHEN OTHERS THEN
                -- Se houver erro ao exibir os dados (por exemplo, tipos de dados não suportados)
                RAISE NOTICE 'Não foi possível exibir os dados desta tabela: %', SQLERRM;
            END;
        ELSE
            RAISE NOTICE 'A tabela está vazia.';
        END IF;
    END LOOP;
    
    RAISE NOTICE '========================================';
    RAISE NOTICE 'FIM DO RELATÓRIO';
    RAISE NOTICE '========================================';
END $$;
