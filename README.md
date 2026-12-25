# 🥧 Sistema de Gestão de Vendas e Estoque

**Autor:** [ThiagoMartins2001](https://github.com/ThiagoMartins2001)

---

## ❤️ O Coração do Projeto
Este projeto nasceu de uma necessidade real e um gesto de carinho. Originalmente, foi desenvolvido para auxiliar minha namorada na administração e venda de seus **brownies**. O objetivo era transformar um processo manual em algo digital, organizado e eficiente, permitindo que ela focasse no que faz de melhor: criar delícias. Hoje, o sistema evoluiu para uma solução completa de ERP para pequenos negócios de culinária e produção.

---

## 📋 Visão Geral
O **Sistema de Gestão de Vendas e Estoque** é uma solução robusta para o controle administrativo de pequenos e médios negócios. Ele gerencia desde a entrada de insumos até a produção final, garantindo que o estoque físico esteja sempre sincronizado com o digital.

### 🎯 Objetivos Principais
- **Controle Preciso**: Monitoramento em tempo real de matérias-primas.
- **Automação Inteligente**: Baixa automática de estoque baseada em fichas técnicas (receitas).
- **Segurança**: Controle de acesso por níveis (Admin, RH, User) via JWT.

---

## 🛠️ Tecnologias e Arquitetura

O sistema é um **monorepo full stack**: backend Spring Boot, frontend Next.js e banco PostgreSQL, orquestrados via Docker Compose.

### Backend (Java & Spring)
- **Linguagem**: Java 21
- **Framework**: Spring Boot 3.3.0
- **Segurança**: Spring Security com JWT (0.12.5) e OAuth2 Google
- **Dados**: Spring Data JPA & PostgreSQL 17
- **Build**: Maven
- **Auxiliares**: Lombok

### Frontend (TypeScript & Next.js)
- **Framework**: Next.js 16 (App Router)
- **UI**: React 19
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS 4
- **Gráficos**: Recharts
- **Comunicação**: Axios

---

## 🚀 Como Executar (Docker)

A forma mais rápida de subir o ambiente completo (Frontend + Backend + Banco de Dados).

### 1. Pré-requisitos
- Docker e Docker Compose instalados.

### 2. Passo a Passo
```bash
# Clone o repositório
git clone https://github.com/ThiagoMartins2001/Sistema-de-Gest-o-Comercial.git
cd Sistema-de-Gest-o-Comercial

# Configure as variáveis de ambiente
cp .env.example .env

# Inicie os serviços (Build automático)
docker compose up -d --build
```

### 3. Acesso
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **API Backend**: [http://localhost:8081](http://localhost:8081)

---

## 💻 Desenvolvimento Local

Caso queira rodar o ambiente de desenvolvimento sem Docker (ou modo híbrido):

### Backend
1. Navegue até `/Backend`.
2. Copie `src/main/resources/application.properties.example` para `src/main/resources/application.properties`.
3. Preencha as variáveis de ambiente ou os valores locais, incluindo `JWT_SECRET_KEY` e `APP_MASTER_PASSWORD`.
4. Execute: `mvn spring-boot:run`.

### Frontend
1. Navegue até `/Frontend`.
2. Instale as dependências: `npm install`.
3. Inicie o servidor: `npm run dev`.

---

## 📚 Referência Técnica (API)

A API segue padrões RESTful. Abaixo os principais fluxos:

### Autenticação
- `POST /api/auth/login`: Realiza login e retorna Token JWT.
- `GET /api/auth/me`: Retorna dados do usuário logado.

### Gestão de Estoque
- `POST /api/products/create`: Cadastro de ingrediente (unidade, peso ou volume).
- `GET /api/products/list`: Listagem de estoque atual.

### Engenharia de Receitas
- `POST /api/receitas/criar`: Define a ficha técnica (quais ingredientes e quantidades).
- `GET /api/receitas/listar`: Lista receitas cadastradas.

### Controle de Produção
- `POST /api/producoes/registrar`: Registra a produção de um lote.
  - *Lógica*: O sistema verifica o estoque -> Calcula proporção -> Retira ingredientes automaticamente.

---

## 🔧 Configuração de Ambiente

### Frontend (.env)
`NEXT_PUBLIC_API_URL=http://localhost:8081/api`

### Backend (properties)
- **Porta**: 8081
- **JWT Expiração**: 24h
- **CORS**: Habilitado para porta 3000
- **Segredos**: defina `JWT_SECRET_KEY`, senha do banco e `APP_MASTER_PASSWORD` por variável de ambiente. Use `.env.example` e `application.properties.example` como modelo.

---

## 🔮 Roadmap
- [ ] Módulo completo de PDV (Frente de Caixa).
- [ ] Dashboard com gráficos de rentabilidade.
- [ ] Sistema de notificações de validade.

---

## 📝 Licença
Este projeto possui licença MIT. Desenvolvido por [Thiago Martins](https://github.com/ThiagoMartins2001).
