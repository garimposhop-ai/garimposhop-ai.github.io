# Etapa 1: Build da aplicação
# https://hub.docker.com/_/node
# PARA 32 BITS
# FROM arm32v7/node:22.21.1-bookworm
FROM node:trixie-slim

# Define diretório de trabalho
WORKDIR /app

# Copia arquivos de configuração
COPY package.json package-lock.json .
COPY .env .

# Instala dependências
RUN npm install && npm cache clean --force
RUN npm install -g serve
RUN node -v
RUN npm -v
RUN serve -v 

RUN ls -la

# Copia o restante do código
COPY . .
RUN npm run build

EXPOSE 5173

# Porta padrão
CMD ["serve", "-s", "dist", "-l" "5173"]
