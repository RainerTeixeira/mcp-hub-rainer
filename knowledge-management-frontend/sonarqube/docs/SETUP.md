# Configuração do SonarQube

## 🚀 Início Rápido

### 1. Iniciar SonarQube com Docker

```bash
cd sonarqube
docker-compose -f docker-compose.sonarqube.yml up -d
```

Acesse: [http://localhost:9000](http://localhost:9000)

**Credenciais padrão:**
- Username: `admin`
- Password: `admin`

### 2. Criar Token de Acesso

1. Faça login no SonarQube
2. Vá em **My Account → Security → Generate Tokens**
3. Crie um token com nome `knowledge-management-frontend`
4. Copie o token gerado

### 3. Executar Análise

```bash
# Instalar sonar-scanner globalmente
npm install -g sonarqube-scanner

# Executar análise
cd ..
npm run sonar
```

Ou manualmente:

```bash
sonar-scanner \
  -Dsonar.projectKey=knowledge-management-frontend \
  -Dsonar.sources=. \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.login=YOUR_TOKEN_HERE
```

## 📊 Métricas Monitoradas

- **Code Smells**: Problemas de manutenibilidade
- **Bugs**: Erros potenciais no código
- **Vulnerabilities**: Problemas de segurança
- **Duplications**: Código duplicado
- **Coverage**: Cobertura de testes

## 🛠️ Configuração Avançada

### Quality Gates

Configure quality gates personalizados em:
**Administration → Quality Gates → Create**

Critérios recomendados:
- Coverage > 80%
- Duplicated Lines < 3%
- Maintainability Rating = A
- Reliability Rating = A
- Security Rating = A

### Integração CI/CD

Adicione ao seu pipeline:

```yaml
# GitHub Actions example
- name: SonarQube Scan
  uses: sonarsource/sonarqube-scan-action@master
  env:
    SONAR_TOKEN: ${{ secrets.SONAR_TOKEN }}
    SONAR_HOST_URL: ${{ secrets.SONAR_HOST_URL }}
```

## 📝 Boas Práticas

1. Execute análises localmente antes de commits
2. Revise relatórios do SonarQube regularmente
3. Corrija Code Smells e Bugs identificados
4. Mantenha coverage de testes acima de 80%
5. Não faça merge com Quality Gate falhando

## 🔗 Links Úteis

- [Documentação SonarQube](https://docs.sonarqube.org/)
- [SonarScanner for JavaScript](https://docs.sonarqube.org/latest/analysis/scan/sonarscanner/)
