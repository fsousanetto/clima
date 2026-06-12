# Projeto Clima

Este projeto exibe dados climáticos usando a API OpenWeather.

![Home](/public/assets/images/screenshot.png)

## Funcionalidades

- Pesquisa de clima por nome da cidade.
- Exibe temperatura atual, máxima, mínima, umidade e velocidade do vento.

## Pré-requisitos

- **Node.js** (18+)
- **NPM**

## Instalação

1. Clone o repositório:

   ```bash
   git clone https://github.com/fsousanetto/app-clima.git
   cd app-clima
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente no arquivo `.env`:

   ```plaintext
   API_KEY = your_openweather_api_key
   PORT = your_port
   ```

## Uso

1. Inicie o servidor:

   ```bash
   npm start
   ```

2. Acesse no navegador:

   ```http
   http://localhost:your_port
   ```

Digite o nome de uma cidade para ver os dados climáticos e uma imagem.

## Estrutura do Projeto

```bash
    /project-root
├── public/                     # Arquivos estáticos (CSS, JS do lado do cliente, imagens)
│   ├── css/
│   └── images/
├── src/
│   ├── controllers/            # Lógica do controlador (ex: weatherController.js)
│   ├── models/                 # Modelos e lógica para interagir com APIs e bancos de dados
│   ├── routes/                 # Arquivo de roteamento (ex: weatherRouter.js)
│   ├── views/                  # Arquivos de visualização (ex: Mustache templates)
│   │   └── partials/           # Partials de templates (ex: header.mustache, footer.mustache)
├── .env                        # Arquivo de variáveis de ambiente
├── app.js                      # Arquivo principal do servidor
├── package.json                # Dependências e scripts
└── README.md                   # Documentação do projeto


```

## Tecnologias

- **Node.js**, **Express**, **Mustache**, **Axios**
- **OpenWeather API**

## Licença

Este projeto está licenciado sob a Licença MIT.
