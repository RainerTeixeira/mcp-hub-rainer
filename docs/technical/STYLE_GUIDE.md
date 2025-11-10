# Guia de Estilo

## Introdução

Este guia de estilo define os padrões de codificação para o projeto Rainer Global MCP Knowledge HUB. Seguir estes padrões é essencial para manter a consistência, legibilidade e manutenibilidade do código.

## Formatação de Código

### Indentação e Espaçamento

- Use **2 espaços** para indentação (não use tabs)
- Limite as linhas a **100 caracteres**
- Use uma linha em branco para separar blocos lógicos de código
- Não use múltiplas linhas em branco consecutivas
- Adicione uma linha em branco no final de cada arquivo

### Chaves e Parênteses

- Abra chaves na mesma linha da declaração
- Feche chaves em uma nova linha, exceto para declarações de uma linha
- Use espaços após palavras-chave (`if`, `for`, `while`, etc.)
- Não use espaços após parênteses de função ou dentro de parênteses

```typescript
// Correto
if (condition) {
  doSomething();
}

// Correto para declarações de uma linha
if (condition) { doSomething(); }

// Incorreto
if(condition){
  doSomething();
}
```

### Ponto e Vírgula

- Use ponto e vírgula no final de cada declaração
- Não use ponto e vírgula após declarações de bloco (funções, classes, etc.)

```typescript
// Correto
const foo = 'bar';
function baz() {
  return foo;
}

// Incorreto
const foo = 'bar'
function baz() {
  return foo
};
```

## Convenções de Nomenclatura

### Arquivos

- Use **kebab-case** para nomes de arquivos
- Nomeie arquivos de acordo com seu conteúdo principal
- Use sufixos para indicar o tipo de arquivo

```
user.entity.ts
user.controller.ts
user.service.ts
user.repository.ts
user.dto.ts
```

### Variáveis e Funções

- Use **camelCase** para variáveis e funções
- Use nomes descritivos que indiquem o propósito
- Evite abreviações, exceto as muito comuns (ex: `id`, `url`)

```typescript
// Correto
const userName = 'John';
function calculateTotalPrice() { /* ... */ }

// Incorreto
const u = 'John';
function calcPrice() { /* ... */ }
```

### Classes e Interfaces

- Use **PascalCase** para classes, interfaces, tipos e enums
- Use substantivos para classes e interfaces
- Prefixe interfaces com `I` quando necessário para distinguir de classes

```typescript
// Classes
class UserService { /* ... */ }
class AuthController { /* ... */ }

// Interfaces
interface IUserRepository { /* ... */ }
interface UserResponse { /* ... */ }

// Enums
enum UserRole { /* ... */ }
```

### Constantes

- Use **UPPER_SNAKE_CASE** para constantes
- Declare constantes no nível mais alto possível

```typescript
// Constantes globais
const MAX_RETRY_ATTEMPTS = 3;

// Constantes de classe
class Config {
  static readonly API_URL = 'https://api.example.com';
}
```

## Estrutura de Código

### Imports

- Organize imports em grupos separados por uma linha em branco:
  1. Imports de bibliotecas externas
  2. Imports de módulos da aplicação
  3. Imports de tipos e interfaces
- Ordene imports alfabeticamente dentro de cada grupo

```typescript
// Bibliotecas externas
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

// Módulos da aplicação
import { UserRepository } from './user.repository';
import { ConfigService } from '../config/config.service';

// Tipos e interfaces
import { User } from './user.entity';
import { IAuthResponse } from './auth.interface';
```

### Classes

- Organize membros de classe na seguinte ordem:
  1. Propriedades estáticas
  2. Propriedades de instância
  3. Construtor
  4. Métodos estáticos
  5. Métodos de instância
- Agrupe métodos por funcionalidade

```typescript
class UserService {
  // Propriedades estáticas
  static readonly USER_ROLES = ['admin', 'user', 'guest'];
  
  // Propriedades de instância
  private readonly logger = new Logger(UserService.name);
  
  // Construtor
  constructor(private readonly userRepository: UserRepository) {}
  
  // Métodos estáticos
  static validateRole(role: string): boolean {
    return UserService.USER_ROLES.includes(role);
  }
  
  // Métodos de instância - CRUD
  async findById(id: string): Promise<User> { /* ... */ }
  async create(data: CreateUserDto): Promise<User> { /* ... */ }
  
  // Métodos de instância - Autenticação
  async validateCredentials(email: string, password: string): Promise<boolean> { /* ... */ }
}
```

## Comentários e Documentação

### JSDoc

- Use JSDoc para documentar classes, métodos e funções públicas
- Inclua descrição, parâmetros, retorno e exceções
- Mantenha comentários atualizados com o código

```typescript
/**
 * Autentica um usuário com email e senha
 * 
 * @param email - Email do usuário
 * @param password - Senha do usuário
 * @returns Token JWT se autenticação for bem-sucedida
 * @throws UnauthorizedException se credenciais forem inválidas
 */
async login(email: string, password: string): Promise<string> {
  // Implementação
}
```

### Comentários Inline

- Use comentários inline para explicar código complexo
- Evite comentários óbvios que apenas repetem o código
- Prefira código legível a comentários extensos

```typescript
// Correto - Explica a lógica não óbvia
// Aplica exponential backoff para evitar sobrecarga do servidor
const delay = Math.pow(2, retryCount) * 1000;

// Incorreto - Apenas repete o código
// Incrementa o contador
counter++;
```

## TypeScript

### Tipos

- Sempre defina tipos para parâmetros de função e retornos
- Use interfaces para objetos complexos
- Evite `any` sempre que possível, prefira `unknown` quando necessário
- Use tipos de união e interseção quando apropriado

```typescript
// Correto
function processUser(user: User): UserResponse {
  // Implementação
}

// Incorreto
function processUser(user): any {
  // Implementação
}
```

### Generics

- Use generics para criar componentes reutilizáveis
- Nomeie parâmetros de tipo de forma descritiva (T, K, V para simples; TEntity, TKey para complexos)

```typescript
// Correto
async function findById<T extends Entity>(id: string): Promise<T | null> {
  // Implementação
}

// Repositório genérico
class Repository<TEntity> {
  async findAll(): Promise<TEntity[]> {
    // Implementação
  }
}
```

## Testes

### Nomenclatura

- Nomeie arquivos de teste com o sufixo `.spec.ts` ou `.test.ts`
- Nomeie suites de teste de forma descritiva
- Use verbos para descrever o comportamento esperado

```typescript
// user.service.spec.ts
describe('UserService', () => {
  describe('findById', () => {
    it('should return a user when valid id is provided', () => {
      // Teste
    });
    
    it('should throw NotFoundException when user does not exist', () => {
      // Teste
    });
  });
});
```

### Estrutura

- Organize testes em blocos `describe` aninhados
- Use `beforeEach` para configuração comum
- Isole testes para evitar dependências entre eles

## Linting e Formatação

- Use ESLint para verificar problemas de código
- Use Prettier para formatação consistente
- Execute linting e formatação antes de cada commit

## Conclusão

Este guia de estilo é um documento vivo que evolui com o projeto. Sugestões de melhorias são bem-vindas através de pull requests.

Lembre-se: código consistente é mais fácil de ler, entender e manter. Siga estas diretrizes para contribuir para a qualidade do projeto.