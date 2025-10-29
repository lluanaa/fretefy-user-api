# Fretefy - API de Usuários

API REST para gerenciamento de usuários com suporte a autenticação JWT e documentos internacionais.

## Características

- Autenticação JWT
- Suporte a usuários nacionais (CPF) e estrangeiros (Passaporte ou outro documento)
- CRUD completo de usuários
- Buscas por país e tipo de documento
- Senhas hasheadas, tokens JWT, proteção de rotas

## Tecnologias

- Node.js
- Express
- Sequelize (PostgreSQL)
- JWT para autenticação
- BCrypt para hash de senhas

## Configuração

1. Clone o repositório
2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente (crie um arquivo `.env`):
```env
PORT=3000
DATABASE_URL=sua_url_do_postgres
JWT_SECRET=seu_secret_jwt
```

4. Inicie o servidor:
```bash
npm run dev
```

## Rotas da API

### Autenticação

#### Registro de Usuário
```http
POST /auth/register
Content-Type: application/json

{
    "name": "Nome Usuário",
    "email": "usuario@email.com",
    "password": "senha123",
    "documentType": "CPF",
    "documentNumber": "123.456.789-00",
    "country": "BR",
    "phoneNumber": "11999999999"
}
```

- `documentType`: pode ser 'CPF', 'PASSPORT', 'RG', 'RNE', 'DNI' ou 'OTHER'
- `country`: código do país em maiúsculas (ex: 'BR', 'US')
- Todos os usuários devem fornecer um número de documento válido

#### Login
```http
POST /auth/login
Content-Type: application/json

{
    "email": "usuario@email.com",
    "password": "senha123"
}
```

### Rotas Protegidas (requer token JWT)

Para todas as rotas abaixo, inclua o header:
```http
Authorization: Bearer seu_token_jwt
```

#### Perfil do Usuário
```http
GET /users/me
```

#### Listar Usuários
```http
GET /users?page=1&limit=10
```

Parâmetros de query opcionais:
- `page`: página atual (default: 1)
- `limit`: itens por página (default: 10)
- `name`: filtrar por nome
- `email`: filtrar por email

#### Buscar por País
```http
GET /users/country/BR
```

#### Buscar por Tipo de Documento
```http
GET /users/document-type/CPF
```

#### Atualizar Usuário
```http
PUT /users/:id

{
    "name": "Novo Nome",
    "phoneNumber": "11988888888",
    "country": "BR"
}
```

#### Deletar Usuário
```http
DELETE /users/:id
```

## Validações

### Documentos
- CPF: deve seguir o formato XXX.XXX.XXX-XX (validação para documentos brasileiros)
- RG: documento de identidade brasileiro
- RNE: registro nacional de estrangeiros
- DNI: documento nacional de identidade (comum em países do Mercosul)
- PASSPORT: passaporte internacional
- OTHER: outros documentos válidos

Notas sobre documentação:
- CPF tem validação de formato específica
- Demais documentos são flexíveis no formato
- Número do documento é obrigatório para todos os tipos
- Sistema adaptado para realidade internacional, especialmente Mercosul

### País
- Armazenado em maiúsculas (convertido automaticamente)
- Aceita qualquer string (ex: 'BR', 'BRASIL', etc.)
- Default: 'BR' quando não informado

## Segurança

- Senhas são hasheadas com bcrypt antes de salvar
- Tokens JWT expiram em 1 hora
- Rotas protegidas verificam autenticação via middleware
- Password nunca é retornado nas respostas da API
- Usuários só podem atualizar/deletar seus próprios dados

## Decisões de Projeto

1. **Token no Registro**: 
   - JWT é emitido tanto no registro quanto no login
   - Facilita o fluxo de primeira autenticação
   - Em produção, considerar verificação de email antes da emissão

2. **Formato de País**: 
   - Aceita tanto códigos ISO quanto nomes completos
   - Normaliza para maiúsculas
   - Facilita busca e compatibilidade

3. **Tipos de Documento**:
   - Sistema flexível para acomodar diversos documentos internacionais
   - Validação rigorosa apenas para CPF (documento brasileiro padrão)
   - Suporte específico para documentos do Mercosul (RG, DNI)
   - Aceita RNE para estrangeiros residentes
   - Equilíbrio entre validação e flexibilidade internacional

## Desenvolvimento

Para executar em modo desenvolvimento com recarga automática:
```bash
npm run dev
```

## Testes

Para testar os endpoints rapidamente, você pode usar curl:

```bash
# Registro
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Teste","email":"teste@email.com","password":"123456","documentType":"CPF","documentNumber":"123.456.789-00","country":"BR","phoneNumber":"11999999999"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@email.com","password":"123456"}'

# Perfil (substitua TOKEN)
curl -X GET http://localhost:3000/users/me \
  -H "Authorization: Bearer TOKEN"
```