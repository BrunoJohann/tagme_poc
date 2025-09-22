## Como rodar

### Backend

1. Navegue para o diretório do backend:

```bash
cd backend
```

2. Instale as dependências:

```bash
npm install
```

3. Execute o backend em modo de desenvolvimento:

```bash
npm run start:dev
```

O backend estará disponível em `http://localhost:3000`
e a documentação utilizando swagger em `http://localhost:3000/api`

### Frontend

1. Navegue para o diretório do frontend:

```bash
cd frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Execute o frontend em modo de desenvolvimento:

```bash
npm start
```

O frontend estará disponível em `http://localhost:4200`

## Uma visão geral da arquitetura e eventuais decisões de projeto.

### Backend
Acredito que um dos principais pontos que tentei priorizar no projeto foi desacoplar dependências. Na pasta de infra utilizei interfaces para criar contratos
e tornar o desenvolvimento orientado a interfaces e não a classes. Desacoplei banco de dados, entidades, repositórios e object storages. Busquei documentar a aplicação
utilizando Swagger antes de partir para o projeto do frontend para garantir que tudo estava como o esperado, e acredito que a parte do backend foi a que mais foquei
em trabalhar nessa POC.

### Frontend
O projeto do frontend não está completo, por enquanto ficou como um desafio a mais para mim implementar a funcionalidade de recorte de imagem ao enviá-la.
Essa parte me atrasou um pouco, pois não queria utilizar bibliotecas externas para esse desafio na parte do front em edição de imagem. Mas, de resto, o
projeto segue uma arquitetura mais simples: uma pasta pages, que dentro dela possui apenas uma pasta home, referente à única página do projeto.
Quebrei apenas as modais de edição, exclusão e adição de novos itens em subcomponentes dessa página, e na pasta shared coloquei a parte de integração com a
API, componentes que poderiam ser utilizados por outras telas caso existissem, como modal, toast e um toast container que configurei na raiz da aplicação para ser global.
Também criei uma pasta model para centralizar objetos que servem como base da aplicação e a pasta services para colocar services que podem ser usadas de forma geral pela
aplicação.

