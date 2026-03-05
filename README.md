# Web AI Demo

Este repositório contém um projeto de demonstração de inteligência artificial para uso em navegadores modernos (Chrome), utilizando a API experimental `LanguageModel` embutida no navegador. Desenvolvido com foco em compatibilidade multi-plataforma Docker e deployment em dispositivos como NAS Synology.

## Contexto

- O projeto começou como um simples servidor estático com `http-server` para servir arquivos HTML, JS e modelos de IA.
- Para empacotar a aplicação em Docker, criamos um `Dockerfile` que instala dependências, copia o código e expõe a porta 8080.
- Inicialmente, a imagem funcionou localmente, mas ao rodar em hardware com arquitetura ARM (Synology DS923+) ocorreram erros de formato. Resolvemos gerando uma imagem multi-plataforma (`amd64` + `arm64`) usando `docker buildx`.
- A aplicação utiliza `http-server` (ou em versões posteriores, um servidor Express personalizado) para adicionar headers CORS e de políticas de origem cruzada necessárias para a API de IA.
- Durante o desenvolvimento, surgiram problemas com os cabeçalhos `Cross-Origin-Opener-Policy` quando a origem não era considerada confiável. Ajustes foram feitos condicionalmente para evitar falhas em ambientes HTTP.
- Também criamos uma página de configurações (`configuracoes.html`) para baixar modelos caso eles não estejam presentes no cliente.

## Estrutura do projeto

```
index.html           # Interface do usuário
index.js             # Código principal inicializando serviços e controladores
style.css            # Estilos básicos
controllers/         # Lógica de controle de formulário
services/            # Serviços de IA e tradução
views/               # Renderização de componentes
configuracoes.html   # Página de download de modelos
Dockerfile           # Configuração de build da imagem Docker
server.js            # Servidor Express (para versões com headers avançados)
http-server-config.json # Configuração alternativa do http-server
package.json         # Dependências e scripts
README.md            # Este arquivo
```

## Docker

A imagem Docker multi‑plataforma é construída com:

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t seuusuario/nodejs-nano-local:latest --push .
```

Isso garante compatibilidade com CPUs Intel e ARM (como as encontradas em NAS). A aplicação expõe a porta 8080.

## Como publicar no GitHub

1. Crie um novo repositório vazio no GitHub, por exemplo `webai-demo`.
2. Execute:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: webai demo project"
   git remote add origin https://github.com/<seuusuario>/webai-demo.git
   git push -u origin main
   ```
3. Substitua `<seuusuario>` e `webai-demo` pelo seu usuário e nome do repositório.

## Uso

1. Clone o repo em sua máquina ou NAS.
2. Construa a imagem Docker (veja acima).
3. Execute o container e acesse `http://<host>:8080` no Chrome com `chrome://flags/#enable-experimental-web-platform-features` ativado.

> 💡 Para evitar erros de origem cruzada, execute via HTTPS ou use um proxy reverso com TLS.

## Notas

- Os modelos podem ser grandes; a página `configuracoes.html` fornece links para downloads manuais quando necessário.
- O projeto é uma prova de conceito e pode ser extendido com suporte a armazenamento de sessão, autenticação, etc.

---

Desenvolvido por Cristiano Fortunato (março de 2026).