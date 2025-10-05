# ✈️ Projeto Aerocode — Sistema de Gestão de Produção Aeronáutica

### Disciplina: Técnicas de Programação – 2º DSM  
### Instituição: FATEC  
### Autor: Henry Vilela Silva Tito

---

##  Descrição do Projeto

Repositório referente ao problema apresentado pela empresa fictícia **"Aerocode"**, que necessitava de um sistema capaz de gerenciar **aeronaves, peças, etapas de produção, testes e funcionários**.

O objetivo principal foi desenvolver uma aplicação de terminal que simulasse o funcionamento interno da empresa, garantindo **controle e rastreabilidade** das operações, desde o cadastro de aeronaves até a geração de relatórios técnicos.

O sistema foi inteiramente desenvolvido em **TypeScript**, utilizando o padrão de **serviços e modelos** (`models/services`) para manter o código **modular e organizado**.

---

##  Funcionalidades

- ✅ **Login e autenticação de funcionários** por nível de permissão (Operador, Engenheiro, Administrador)  
- ✅ **Cadastro e listagem de aeronaves** e suas etapas de produção  
- ✅ **Controle de peças** e atualização de status  
- ✅ **Associação de funcionários** a etapas específicas  
- ✅ **Registro e consulta de testes realizados**  
- ✅ **Geração de relatórios** completos sobre o processo produtivo  

---

##  Tecnologias Utilizadas

- **TypeScript**
- **Node.js**
- **readline-sync** (para interação no terminal)

---

##  Como Executar o Projeto

### 1️⃣ Instalar as dependências

Abra o terminal na raiz do projeto e execute:

npm install


 Caso o projeto não exija todas as dependências na sua máquina,  apenas verifique se o readline-sync está instalado.
Se não estiver, rode:

npm install readline-sync

### 2️⃣ Executar o projeto

Existem duas formas de rodar o sistema:

 Opção 1 — Com npm start

Se ocorrerem problemas de caracteres UTF-8 (acentos ou símbolos incorretos), utilize:

npm start


Isso executa o comando com a codificação correta para o terminal Windows.

 Opção 2 — Com ts-node

Se estiver tudo certo com a codificação, você pode rodar diretamente:

ts-node src/main.ts

## 🧑‍💻 Usuário Inicial

Ao iniciar o sistema pela primeira vez, será criado automaticamente um usuário administrador padrão:

Usuário: admin  
Senha: 1234


Esse login permite acessar todas as funcionalidades do sistema.

# Este projeto foi desenvolvido com fins acadêmicos e educacionais para a disciplina de Técnicas de Programação (2º semestre de DSM - FATEC).
