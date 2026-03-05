FROM node:18-alpine

WORKDIR /app

# Copiar arquivos de dependência
COPY package*.json ./

# Instalar todas as dependências (incluindo devDependencies)
RUN npm ci

# Copiar resto da aplicação
COPY . .

EXPOSE 8080

# Usar servidor Node.js personalizado com headers para Web AI APIs
CMD ["node", "server.js"]