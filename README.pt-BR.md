# react-safe-markdown

[English](./README.md) | Português (Brasil)

Renderizador de Markdown seguro contra XSS e pronto para React Server Components (RSC) para React e Next.js, construído sobre `unified`, `react-markdown`, `remark-gfm` e `remark-directive`.

- **Zero `dangerouslySetInnerHTML`**: o Markdown é convertido em uma AST (`mdast`) e renderizado diretamente como elementos React. HTML cru é escapado por padrão e URLs `javascript:` são neutralizadas.
- **Compatível com RSC**: sem diretiva `"use client"` — roda no servidor no Next.js App Router (0 KB de parser enviado ao navegador) e funciona normalmente em SPAs React comuns (Vite, Remix, Astro) ou Client Components.
- **Diretivas extensíveis**: suporte nativo a `:::callout`, `:::details[Título]` (*Progressive Disclosure*) e `:icon[nome]`, além de suporte completo para registrar ou sobrescrever diretivas customizadas.
- **Sumário (TOC) via AST (`extractToc` e `<MarkdownToc />`)**: extrai headings `##` e `###` no nível raiz diretamente da AST do Markdown (sem regex frágil), sincronizado 1:1 com os IDs renderizados.
- **Headless por padrão**: não impõe estilos obrigatórios. Opcionalmente importe `react-safe-markdown/styles.css` (seletores `.rsm-*` de baixa especificidade + variáveis CSS `--rsm-*` que convivem bem com resets globais e são fáceis de sobrescrever sem `!important`).

---

## Instalação

```bash
npm install react-safe-markdown
```

---

## Início rápido

```tsx
import { SafeMarkdown, MarkdownToc } from "react-safe-markdown";
// Estilização minimalista opcional:
import "react-safe-markdown/styles.css";

const content = `
## 1. Separate criteria from solutions

:::callout
Good technical leadership makes trade-offs explicit.
:::

:::details[Pre-meeting checklist]
- :icon[check] Primary constraint fits in 4 lines
- :icon[check] Two real options with rollback costs
:::
`;

export function ArticlePage() {
  return (
    <>
      <MarkdownToc content={content} label="On this page" />
      <article>
        <SafeMarkdown content={content} iconSpriteUrl="/assets/icons.svg" />
      </article>
    </>
  );
}
```

![Preview renderizado do início rápido com o CSS minimalista padrão](./docs/quickstart-preview.jpg)

---

## Referência da API

### 1. `<SafeMarkdown />`

Renderiza Markdown com segurança dentro de um container `<div class="rsm-prose" data-rsm="root">`.

| Prop | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `content` | `string` | *(obrigatória)* | String Markdown bruta. HTML cru é escapado e links `javascript:` são neutralizados. |
| `className` | `string` | `undefined` | Classe CSS extra adicionada a `.rsm-prose`. |
| `slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Gerador customizado de IDs para headings `h2`/`h3` de nível raiz. Passe a mesma função para `MarkdownToc` / `extractToc`. |
| `directives` | `SafeMarkdownDirectives` | Built-in `callout`, `details`, `icon` | Sobrescreve diretivas padrão ou registra novas diretivas customizadas. Passar `undefined` desativa uma diretiva. |
| `components` | `Components` (`react-markdown`) | `DefaultLink`, `DefaultImage` | Sobrescreve qualquer elemento HTML padrão do Markdown (`a`, `img`, `p`, `h2`, `code`, etc.). |
| `renderIcon` | `(name: string) => ReactNode` | `undefined` | Atalho para renderizar `:icon[nome]` (ideal para Lucide, Heroicons, etc.). Tem prioridade sobre `iconSpriteUrl`. |
| `iconSpriteUrl` | `string` | `undefined` | Caminho de sprite SVG para `:icon[nome]` (ex.: `"/assets/icons.svg"` renderiza `<use href="/assets/icons.svg#nome" />`). |

<details>
<summary>Exemplo: usando todas as props de <code>&lt;SafeMarkdown /&gt;</code></summary>

```tsx
import { SafeMarkdown } from "react-safe-markdown";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function CustomArticle({ markdown }: { markdown: string }) {
  return (
    <SafeMarkdown
      className="my-article"
      content={markdown}
      slugify={slugify}
      renderIcon={(name) => <span data-icon={name}>★</span>}
      directives={{
        callout: ({ children }) => <aside className="my-callout">{children}</aside>,
        warning: ({ title, children }) => (
          <div className="my-warning">
            {title && <strong>{title}</strong>}
            {children}
          </div>
        ),
      }}
      components={{
        h2: ({ children, ...props }) => (
          <h2 className="my-heading" {...props}>
            {children}
          </h2>
        ),
      }}
    />
  );
}
```

</details>

---

### 2. Diretivas nativas e customizadas

#### `:::callout` (diretiva container)
Destaca uma nota editorial ou ponto-chave. Renderiza `<div class="rsm-callout" data-rsm="callout">`.

```markdown
:::callout
Boa liderança técnica não elimina o trade-off — ela deixa explícito qual custo está sendo assumido agora.
:::
```

#### `:::details[Título]` (diretiva container)
Implementa **Progressive Disclosure** usando `<details>` e `<summary>` nativos (`class="rsm-details"`). Aceita Markdown completo e `:icon[...]` no interior.

```markdown
:::details[Clique para abrir o checklist]
- :icon[check] **Restrição explícita:** cabe em 4 linhas.
- :icon[check] **Custo de reversão:** documentado antes do deploy.
:::
```

#### `:icon[nome]` (diretiva inline)
Renderiza um ícone inline. Apenas nomes no padrão `/^[a-z0-9-]+$/i` são aceitos.
- Com `renderIcon`: chama `renderIcon(nome)`.
- Com `iconSpriteUrl`: renderiza `<span class="rsm-icon"><svg ...><use href="${iconSpriteUrl}#${nome}" /></svg></span>`.
- Sem ambos: renderiza um badge minimalista de fallback `<span class="rsm-icon-badge">[nome]</span>`.

```markdown
:icon[clock] 5 min de leitura — :icon[check] validado
```

#### Aninhamento de diretivas (N níveis sem contar dois-pontos)
Diretivas container podem ser aninhadas em quantos níveis você quiser usando `:::` simples (resolvido automaticamente por pilha interna — LIFO) **ou** fechamento nomeado opcional (`:::/details`, `:::/callout`) para facilitar a leitura humana. Você nunca precisa contar dois-pontos (`::::`, `:::::`), e blocos de código cercados (` ``` ` / `~~~`) não são alterados.

```markdown
:::details[Nível 1 — Critérios de arquitetura]
Contexto geral antes de aprofundar nos detalhes.

:::details[Nível 2 — Checklist operacional]
- :icon[check] **Plano de rollback:** validado antes da virada.
- :icon[check] **Observabilidade:** métricas de latência e erro definidas.

:::callout
Nível 3 — Boa liderança técnica deixa o trade-off explícito antes de escrever código.
:::/callout
:::/details
:::/details
```

*(O fechamento simples `:::` funciona da mesma forma e pode ser misturado livremente com `:::/nome`.)*

<details>
<summary>Exemplo: criando diretivas container e inline customizadas</summary>

Qualquer chave adicionada em `directives` fica disponível no Markdown como `:::chave[Título opcional]` (container) ou `:chave[valor]` (inline), recebendo `{ title, name, children, ...attributes }`:

```tsx
import { SafeMarkdown } from "react-safe-markdown";

const md = `
:::tip[Nota de arquitetura]
Prefira decisões reversíveis enquanto os requisitos ainda estão mudando.
:::

Status: :badge[estável]
`;

export function DirectivesDemo() {
  return (
    <SafeMarkdown
      content={md}
      directives={{
        tip: ({ title, children }) => (
          <div className="tip-box">
            {title && <strong>{title}</strong>}
            {children}
          </div>
        ),
        badge: ({ name }) => <span className="pill">{name}</span>,
      }}
    />
  );
}
```

</details>

---

### 3. `<MarkdownToc />`

Componente pronto de sumário (Table of Contents) para headings `##` e `###` no nível raiz. Retorna `null` quando não há headings.

| Prop | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `content` | `string` | `undefined` | String Markdown bruta para extrair os headings (ignorada se `items` for informado). |
| `items` | `TocItem[]` | `undefined` | Array pré-extraído via `extractToc()`. Evita parsear duas vezes se você já extraiu os itens. |
| `slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Gerador customizado de IDs; deve ser o mesmo passado ao `<SafeMarkdown />`. |
| `label` | `string` | `"Table of contents"` | `aria-label` acessível no elemento `<nav>`. |
| `className` | `string` | `undefined` | Classe CSS extra adicionada a `.rsm-toc`. |
| `renderItem` | `(item: TocItem) => ReactNode` | `<a href="#id">` padrão | Customiza o conteúdo dentro de cada `<li>` mantendo o `<nav>` e `<ul>` padrão. |

<details>
<summary>Exemplo: customizando <code>&lt;MarkdownToc /&gt;</code> com <code>items</code> e <code>renderItem</code></summary>

```tsx
import { extractToc, MarkdownToc } from "react-safe-markdown";

export function SidebarToc({ markdown }: { markdown: string }) {
  const items = extractToc(markdown);

  return (
    <MarkdownToc
      className="my-sticky-toc"
      items={items}
      label="Neste artigo"
      renderItem={(item) => (
        <a className="my-toc-link" href={`#${item.id}`}>
          {item.depth === 3 ? `↳ ${item.text}` : item.text}
        </a>
      )}
    />
  );
}
```

</details>

---

### 4. `extractToc(markdown, options?)`

Função pura baseada em AST que retorna headings `##` e `###` no nível raiz (ignorando headings dentro de blocos de código, blockquotes, `:::details` ou `:::callout`).

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `markdown` | `string` | *(obrigatório)* | String Markdown bruta. |
| `options.slugify` | `(text: string, index: number) => string` | `(_, i) => "sec-" + i` | Gerador customizado de IDs. |

**Retorno:** `TocItem[]` → `{ id: string; text: string; depth: 2 | 3 }[]`

<details>
<summary>Exemplo: montando um layout 100% customizado de sumário</summary>

```tsx
import { extractToc, SafeMarkdown } from "react-safe-markdown";

export function CustomTocPage({ content }: { content: string }) {
  const toc = extractToc(content);

  return (
    <div className="layout">
      <SafeMarkdown content={content} />
      {toc.length > 0 && (
        <aside>
          <h3>Seções</h3>
          <ol>
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>{item.text}</a>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </div>
  );
}
```

</details>

---

### 5. Estilização (`react-safe-markdown/styles.css`)

A biblioteca é **headless por padrão**. Importe o CSS minimalista opcional se quiser tipografia limpa e estilização pronta para os componentes:

```tsx
import "react-safe-markdown/styles.css";
```

Quando um item de `<ul>` começa com `:icon[...]` (`- :icon[check] Item`), o marcador bullet é ocultado automaticamente via CSS `:has(> li > .rsm-icon:first-child)`, com degradação graciosa em navegadores antigos.

<details>
<summary>Variáveis CSS e classes <code>.rsm-*</code> sobrescrevíveis</summary>

Personalize cores e bordas via variáveis CSS:

```css
:root {
  --rsm-fg: #18181b;
  --rsm-muted: #52525b;
  --rsm-border: #e4e4e7;
  --rsm-surface: #fafafa;
  --rsm-accent: #18181b;
  --rsm-radius: 8px;
}
```

Classes disponíveis:
- `.rsm-prose` — container raiz do artigo (tipografia, listas, código, blockquotes)
- `.rsm-callout` — bloco `:::callout`
- `.rsm-details`, `.rsm-details-summary`, `.rsm-details-body` — bloco `:::details[...]`
- `.rsm-icon`, `.rsm-icon-badge` — wrapper de `:icon[...]` e badge de fallback
- `.rsm-image`, `.rsm-link` — imagens e links do Markdown
- `.rsm-toc`, `.rsm-toc-list`, `.rsm-toc-item[data-depth="2"|"3"]`, `.rsm-toc-link` — `<MarkdownToc />`

</details>

---

### 6. Exports avançados (Componentes padrão, Plugins e Tipos)

<details>
<summary>Ver todos os exports de baixo nível para pipelines unified/remark customizados</summary>

#### Componentes padrão
- `DefaultCallout` — renderizador padrão para `:::callout` (`{ children }`)
- `DefaultDetails` — renderizador padrão para `:::details[Título]` (`{ title, children }`)
- `createDefaultIcon({ renderIcon?, iconSpriteUrl? })` — factory para `:icon[nome]`
- `DefaultLink` — renderiza `<a>` com `target="_blank" rel="noopener noreferrer"` automático para URLs `http(s)://`
- `DefaultImage` — renderiza `<img class="rsm-image" loading="lazy" />`

#### Plugins Remark e Helpers
- `normalizeNestedDirectives(markdown)` — normalizador O(n) baseado em pilha que permite aninhamento em N níveis com `:::` e fechamento nomeado `:::/nome`
- `remarkHeadingIds({ slugify? })` — plugin remark que atribui IDs determinísticos aos nós `h2`/`h3` no nível raiz
- `defaultSlugify(text, index)` — slugifier padrão (`sec-1`, `sec-2`, ...)
- `remarkSafeDirectives({ allowedDirectives })` — plugin remark que transforma diretivas liberadas em nós HAST `rsm-<name>`
- `SAFE_DIRECTIVE_NAME_RE` (`/^[a-z][a-z0-9-]*$/i`) e `SAFE_ICON_NAME_RE` (`/^[a-z0-9-]+$/i`)

#### Tipos TypeScript
`SafeMarkdownProps`, `MarkdownTocProps`, `TocItem`, `HeadingSlugifier`, `SafeMarkdownDirectives`, `CalloutDirectiveProps`, `DetailsDirectiveProps`, `IconDirectiveProps`, `CustomDirectiveProps`.

</details>

---

## Desenvolvimento

```bash
npm install
npm run check   # typecheck + test + build
npm pack        # roda `prepack` (`npm run check`) e gera o tarball
```
