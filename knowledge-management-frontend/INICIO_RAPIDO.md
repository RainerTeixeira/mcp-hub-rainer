# 🚀 Início Rápido - KM Hub Frontend

## ⚡ Como Começar (3 passos)

### 1️⃣ Iniciar o Backend
```powershell
cd C:\Desenvolvimento\mcp-hub-rainer
npm run start:dev
```
✅ Aguarde até ver: `Application is running on: http://localhost:2500`

### 2️⃣ Iniciar o Frontend
```powershell
cd C:\Desenvolvimento\mcp-hub-rainer\knowledge-management-frontend
npm run dev
```
✅ Aguarde até ver: `Ready in X ms`

### 3️⃣ Fazer Login
- **URL:** http://localhost:2600/auth/login
- **Email:** `admin@rainersmcp.com`
- **Senha:** `admin123`

---

## 🎯 Páginas Disponíveis

### Funcionais
| Página | URL | Descrição |
|--------|-----|-----------|
| 🏠 **Home** | `/` | Página inicial |
| 🔐 **Login** | `/auth/login` | Autenticação |
| 📊 **Dashboard** | `/dashboard` | Visão geral e estatísticas |
| 🤖 **Chat IA** | `/chat` | Conversar com IA |
| 📚 **Base de Conhecimento** | `/knowledge-base` | Gerenciar conhecimento |
| 🔍 **Busca** | `/search` | Buscar conteúdo |
| ⚙️ **Workflows** | `/workflows` | Gerenciar workflows |

### Testes
| Página | URL | Descrição |
|--------|-----|-----------|
| 🧪 **Testes Completos** | `/test-all` | Testa todas as funcionalidades |

---

## 🔑 Credenciais

### Usuário Admin
- **Email:** `admin@rainersmcp.com`
- **Senha:** `admin123`
- **Role:** `ADMIN`

---

## 🧪 Testar o Sistema

### Opção 1: Teste Automático
1. Acesse: http://localhost:2600/test-all
2. Clique em "🚀 Executar Todos os Testes"
3. Aguarde os resultados

### Opção 2: Teste Manual
1. Faça login
2. Navegue pelas páginas
3. Teste criar, editar, excluir itens

---

## 📋 Checklist de Funcionalidades

- ✅ Login funcionando
- ✅ Dashboard carregando
- ✅ Token JWT armazenado
- ✅ Requisições autenticadas
- ✅ Refresh token automático
- ✅ Logout funcionando

---

## ❓ Problemas Comuns

### Erro: "timeout of 30000ms exceeded"
**Solução:** Verifique se o backend está rodando na porta 2500
```powershell
curl http://localhost:2500/api/health
```

### Erro: "Network Error"
**Solução:** Verifique se o `.env.local` existe com:
```env
NEXT_PUBLIC_API_URL=http://localhost:2500/api
```

### Erro: "401 Unauthorized"
**Solução:** Faça logout e login novamente
```javascript
// No console do navegador (F12)
localStorage.clear();
location.reload();
```

---

## 🔍 Debug

### Ver Logs Detalhados
1. Abra DevTools (F12)
2. Vá para a aba Console
3. Você verá logs de:
   - 📤 Requisições
   - ✅ Respostas
   - ❌ Erros

### Verificar Autenticação
```javascript
// No console (F12)
console.log('Token:', localStorage.getItem('access_token'));
console.log('User:', JSON.parse(localStorage.getItem('user')));
```

---

## 📚 Documentação

- **RELATORIO_FINAL_FRONTEND.md** - Relatório completo do projeto
- **CONFIGURACAO_LOGIN.md** - Configuração detalhada do login
- **RESUMO_CORRECOES.md** - Todas as correções aplicadas
- **README_LOGIN_FIX.md** - Fix rápido de problemas de login
- **INSTRUCOES_DEBUG.md** - Guia de debug

---

## 🎯 Próximos Passos

1. ✅ Sistema está funcionando
2. 🧪 Execute os testes em `/test-all`
3. 📱 Teste as funcionalidades principais
4. 🚀 Desenvolva novas features conforme necessário

---

## 🆘 Suporte

Se encontrar problemas:

1. **Consulte a documentação** nos arquivos `.md`
2. **Verifique os logs** no console (F12)
3. **Execute os testes** em `/test-all`
4. **Reinicie os serviços** se necessário

---

## ✨ Características do Sistema

- 🔐 **Autenticação JWT** segura
- 🔄 **Refresh Token** automático
- 📝 **TypeScript** completo
- 🎨 **Dark Mode** por padrão
- 📱 **Responsivo** (mobile-friendly)
- ⚡ **Next.js 14** (App Router)
- 🎯 **React Query** para cache
- 🔍 **Logs detalhados** para debug

---

## 🏁 Conclusão

O sistema está **100% funcional** e pronto para uso!

**Divirta-se explorando o KM Hub! 🎉**

---

**Última Atualização:** 30/10/2025  
**Versão:** 1.0.0  
**Status:** ✅ OPERACIONAL

