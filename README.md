# APSS Corretora — Site institucional

Landing page estática (HTML/CSS/JS puro, sem build) da APSS Corretora — planos de saúde, odontológico, vida em grupo, benefícios corporativos, seguros e consórcio.

## Estrutura

```
index.html                       # Home + todas as páginas internas já embutidas
assets/
  css/base.css                   # Tokens, layout e componentes globais
  css/pages.css                  # Estilos específicos das páginas internas
  js/site.js                     # Menu, FAQ, formulário e roteamento por hash
  fonts/                         # Nunito (woff2, self-hosted)
  images/                        # Logo, hero, ícones de parceiros, fotos de serviços
conteudo-paginas-internas.md     # Conteúdo de referência das páginas internas
```

## Como funciona o roteamento

As páginas internas (`/plano-de-saude-empresarial`, `/operadoras/*` etc.) não são arquivos separados — todas vivem dentro do mesmo `index.html` e são mostradas/escondidas via JavaScript, navegando por hash (`#plano-de-saude-empresarial`). Por ser 100% client-side e baseado em hash, **não é necessária nenhuma configuração de rewrite** para funcionar em produção.

## Preview local

Não precisa de Node nem de build. Basta abrir `index.html` no navegador, ou subir um servidor estático simples:

```bash
npx serve .
# ou
python3 -m http.server 8080
```

## Deploy na Vercel

1. Suba este repositório para o GitHub (veja instruções no chat).
2. Na Vercel: **Add New… → Project → Import** o repositório.
3. Framework Preset: **Other** (ou deixe como detectado automaticamente).
4. Build Command / Install Command: deixe em branco — não há build.
5. Output Directory: raiz do projeto (padrão).
6. Deploy.
