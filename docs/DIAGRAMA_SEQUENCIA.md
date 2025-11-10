# 📊 Diagramas de Sequência - Fluxos Principais

## 1. Fluxo de Login Completo

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as Axios Interceptor
    participant B as Backend
    participant DB as PostgreSQL

    U->>F: Preenche formulário de login
    U->>F: Submete formulário
    F->>F: Valida com Zod schema
    F->>A: POST /api/auth/login
    A->>B: { email, password }
    B->>B: Valida DTO (class-validator)
    B->>DB: Busca usuário por email
    DB-->>B: Dados do usuário
    B->>B: Verifica senha (bcrypt)
    B->>B: Gera JWT tokens
    B->>DB: Salva refresh token
    B-->>A: { accessToken, refreshToken, user }
    A->>A: Armazena tokens no localStorage
    A->>F: Retorna dados do usuário
    F->>F: Atualiza estado (React Query)
    F->>U: Redireciona para dashboard
```

## 2. Fluxo de Refresh Token Automático

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as Axios Interceptor
    participant B as Backend
    participant DB as PostgreSQL

    F->>A: Requisição autenticada
    A->>A: Adiciona Authorization header
    A->>B: GET /api/users/me
    B->>B: Valida JWT token
    B-->>A: 401 Unauthorized (token expirado)
    A->>A: Detecta erro 401
    A->>A: Busca refreshToken do localStorage
    A->>B: POST /api/auth/refresh
    Note over A,B: { refreshToken }
    B->>B: Valida refresh token
    B->>DB: Verifica token no banco
    DB-->>B: Token válido
    B->>B: Gera novos tokens
    B->>DB: Atualiza refresh token
    B-->>A: { accessToken, refreshToken }
    A->>A: Atualiza tokens no localStorage
    A->>A: Retry requisição original
    A->>B: GET /api/users/me
    B-->>A: 200 OK { user }
    A-->>F: Dados do usuário
```

## 3. Fluxo de Criação de Workflow

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant V as Zod Validator
    participant A as Axios
    participant B as Backend
    participant DB as PostgreSQL

    U->>F: Preenche formulário de workflow
    U->>F: Submete formulário
    F->>V: Valida dados (Zod)
    V-->>F: Dados válidos
    F->>A: POST /api/workflows
    Note over A: Authorization: Bearer <token>
    A->>B: { name, description, type, steps }
    B->>B: Performance Interceptor (início)
    B->>B: Logging Interceptor (x-request-id)
    B->>B: JWT Guard (valida token)
    B->>B: ValidationPipe (class-validator)
    B->>B: Extrai userId do token
    B->>DB: CREATE workflow
    Note over B,DB: userId, name, type, status=DRAFT
    B->>DB: CREATE workflow_steps
    DB-->>B: Workflow criado com ID
    B->>B: Performance Interceptor (fim)
    Note over B: X-Response-Time: 150ms
    B-->>A: 201 Created { workflow }
    A-->>F: Dados do workflow
    F->>F: Atualiza cache (React Query)
    F->>U: Exibe workflow criado
```

## 4. Fluxo de Busca

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as Axios
    participant B as Backend
    participant DB as PostgreSQL

    U->>F: Digita termo de busca
    F->>F: Debounce (500ms)
    F->>A: GET /api/search?q=termo&limit=10
    Note over A: Authorization: Bearer <token>
    A->>B: Requisição
    B->>B: JWT Guard
    B->>B: Extrai userId
    B->>DB: SELECT FROM search_index
    Note over B,DB: WHERE content ILIKE '%termo%'
    DB-->>B: Resultados
    B->>DB: INSERT INTO search_history
    Note over B,DB: userId, query, resultCount
    B-->>A: { items, total, limit, offset }
    A-->>F: Resultados
    F->>F: Atualiza UI com resultados
    F->>U: Exibe resultados
```

## 5. Fluxo de Análise de Código (IA)

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as Axios
    participant B as Backend
    participant AI as AI Service
    participant DB as PostgreSQL

    U->>F: Submete código para análise
    F->>F: Valida com analyzeCodeSchema
    F->>A: POST /api/ai/analyze
    Note over A: Authorization: Bearer <token>
    A->>B: { code, language }
    B->>B: ValidationPipe
    B->>B: JWT Guard
    B->>AI: Analisa código
    AI->>AI: Calcula métricas
    Note over AI: linhas, complexidade, etc.
    AI->>AI: Gera sugestões
    AI-->>B: { metrics, suggestions }
    B->>DB: CREATE code_analysis
    B->>DB: CREATE metrics (bulk)
    DB-->>B: IDs criados
    B-->>A: { id, metrics, suggestions }
    A-->>F: Resultado da análise
    F->>F: Renderiza gráficos de métricas
    F->>U: Exibe análise completa
```

## 6. Fluxo de Tratamento de Erro

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as Axios
    participant B as Backend
    participant E as Exception Filter

    F->>A: Requisição
    A->>B: POST /api/workflows
    B->>B: ValidationPipe
    B->>B: ❌ Dados inválidos
    B->>E: Lança BadRequestException
    E->>E: Captura exceção
    E->>E: Formata resposta
    E-->>A: 400 { statusCode, message, timestamp, path }
    A->>A: Interceptor detecta erro
    A->>A: handleApiError()
    A->>A: Extrai mensagem
    A-->>F: Error: "Validation failed"
    F->>F: Exibe erro na UI
    Note over F: Toast/Alert com mensagem
```

## 7. Fluxo de Rate Limiting

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as Axios
    participant B as Backend
    participant R as Rate Limiter

    F->>A: Múltiplas requisições rápidas
    loop 101 requisições
        A->>B: Requisição
        B->>R: Verifica limite
        alt Limite não excedido
            R-->>B: Permite
            B-->>A: 200 OK
        else Limite excedido
            R-->>B: Bloqueia
            B-->>A: 429 Too Many Requests
        end
    end
    A->>A: Detecta 429
    A-->>F: Erro de rate limit
    F->>F: Exibe mensagem ao usuário
    Note over F: "Muitas requisições. Aguarde um momento."
```

---

## 📝 Legenda

- **F**: Frontend (Next.js)
- **A**: Axios Client com Interceptors
- **B**: Backend (NestJS)
- **DB**: PostgreSQL Database
- **U**: Usuário Final
- **V**: Validador (Zod)
- **E**: Exception Filter
- **R**: Rate Limiter
- **AI**: AI Service

---

Estes diagramas ilustram os principais fluxos de comunicação entre as camadas da aplicação.

