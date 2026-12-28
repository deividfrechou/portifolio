# 📁 Portfólio - Deivid Frechou

## 📋 Índice
- [Sobre o Projeto](#sobre-o-projeto)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [Recursos e Funcionalidades](#recursos-e-funcionalidades)
- [Responsividade](#responsividade)
- [Como Usar](#como-usar)
- [Personalização](#personalização)
- [Animações](#animações)
- [Compatibilidade](#compatibilidade)
- [Autor](#autor)

---

## 🎯 Sobre o Projeto

Portfólio profissional e moderno desenvolvido para apresentar habilidades, projetos e informações de contato. O site conta com design escuro (dark mode), animações suaves ao rolar a página e total responsividade para diferentes dispositivos.

**Características principais:**
- ✨ Design moderno com tema escuro
- 🎨 Animações suaves de scroll reveal
- 📱 Totalmente responsivo (Mobile First)
- ⚡ Performance otimizada
- 🎭 Efeito de digitação no título
- 🔄 Navegação suave entre seções

---

## 🚀 Tecnologias Utilizadas

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização e animações
- **JavaScript (ES6+)** - Interatividade e dinamismo

### Bibliotecas Externas
- **Font Awesome 6.5.1** - Ícones
- **Typed.js 2.0.16** - Efeito de digitação

---

## 📂 Estrutura de Arquivos

```
portfolio/
│
├── index.html          # Estrutura HTML principal
├── style.css           # Estilos e responsividade
├── script.js           # Scripts e animações
├── README.md           # Documentação (este arquivo)
│
└── imagens/            # Pasta de imagens
    ├── avatar1.jpg     # Foto de perfil (seção início)
    ├── avatar2.png     # Foto da seção sobre
    ├── sala-de-leitura.jpg         # Projeto 1 - Sistema Biblioteca
    ├── jogo-da-forca.jpg           # Projeto 2 - Jogo da Forca
    ├── blog-atividades.jpg         # Projeto 3 - Blog de atividades
    ├── biblioteca.png              # Projeto 4 - Biblioteca Pública Digital (provisória)
    ├── blog-gringo.jpg             # Projeto 5 - Review Wise
    ├── calculadora-clt.jpg         # Projeto 6 - Calculadora CLT
    ├── promessa-do-amanhecer.jpg   # Projeto 7 - Landing page Hotmart
    ├── listify.jpg                 # Projeto 8 - Listify
    └── python-do-zero.jpg          # Projeto 9 - E-book Python do Zero
```

---

## 🎨 Recursos e Funcionalidades

### 1. Cabeçalho Fixo
- Permanece visível ao rolar a página
- Efeito de blur no fundo
- Links de navegação suave

### 2. Seção Início (Home)
- Apresentação pessoal
- Efeito de digitação animado
- Links para redes sociais
- Foto de perfil com borda rotativa

### 3. Seção Sobre
- Informações pessoais
- Imagem lateral
- Animações de entrada

### 4. Seção Habilidades
- Grid responsivo de tecnologias
- Cards com efeito hover
- Ícones Font Awesome

### 5. Seção Projetos
- Cards de projetos em destaque
- Tags de tecnologias utilizadas
- Links para demos/repositórios
- Projetos atuais: Sistema Biblioteca, Jogo da Forca, Blog de Atividades, Biblioteca Pública Digital, Review Wise, Calculadora CLT, Promessa do Amanhecer, Listify e Python do Zero

### 6. Seção Contato
- Ícones de redes sociais
- Links diretos para contato

### 7. Funcionalidades JavaScript
- Scroll reveal (elementos aparecem ao rolar)
- Navegação suave entre seções
- Menu mobile (hamburger)
- Botão "Voltar ao topo"
- Delay escalonado em cards

---

## 📱 Responsividade

O site é totalmente responsivo e foi testado nos seguintes breakpoints:

### 🖥️ Desktop Grande (>1400px)
- Layout expandido
- Padding aumentado
- Espaçamento otimizado

### 💻 Desktop (1024px - 1400px)
- Layout padrão
- Todos os recursos visíveis

### 📱 Tablet (769px - 1024px)
- Fontes reduzidas
- Imagens ajustadas
- Grid responsivo

### 📱 Smartphone (481px - 768px)
- Layout em coluna
- Menu hamburger
- Navegação escondida
- Conteúdo centralizado

### 📱 Smartphone Pequeno (<480px)
- Tamanhos ainda menores
- Otimização máxima de espaço
- Ícones reduzidos

---

## 🔧 Como Usar

### Instalação

1. **Clone ou baixe o repositório:**
```bash
git clone https://github.com/deividfrechou/portfolio.git
```

2. **Navegue até a pasta:**
```bash
cd portfolio
```

3. **Abra o arquivo HTML:**
- Clique duas vezes em `index.html`, ou
- Abra com seu navegador preferido, ou
- Use um servidor local (recomendado)

### Usando Servidor Local (Recomendado)

**Com Python:**
```bash
# Python 3
python -m http.server 8000

# Acesse: http://localhost:8000
```

**Com Node.js (Live Server):**
```bash
npx live-server
```

**Com VSCode:**
- Instale a extensão "Live Server"
- Clique com botão direito em `index.html`
- Selecione "Open with Live Server"

---

## 🎨 Personalização

### Alterar Cores

No arquivo `style.css`, procure por `#00adb5` (cor ciano principal) e substitua por sua cor preferida:

```css
/* Exemplos de cores alternativas */
#00adb5 → #ff6b6b (vermelho)
#00adb5 → #4ecdc4 (verde-água)
#00adb5 → #95e1d3 (verde-menta)
#00adb5 → #a8dadc (azul-claro)
```

### Alterar Informações Pessoais

No arquivo `index.html`, edite:

```html
<!-- Nome -->
<h1>Seu Nome Aqui</h1>

<!-- Profissões (efeito digitação) -->
// Em script.js, linha ~15
strings: ['Sua Profissão 1', 'Sua Profissão 2']

<!-- Redes Sociais -->
<a href="SEU_LINK_WHATSAPP">...</a>
<a href="SEU_LINK_LINKEDIN">...</a>
```

### Adicionar Novas Habilidades

```html
<div class="card-habilidade scroll-reveal reveal-scale">
    <div class="icone-habilidade">
        <i class="fa-brands fa-NOME_DO_ICONE"></i>
    </div>
    <h3>Nome da Tecnologia</h3>
</div>
```

### Adicionar Novos Projetos

```html
<div class="card-projeto scroll-reveal reveal-bottom">
    <div class="imagem-projeto">
        <img class="img-projeto" src="caminho/imagem.png" alt="Descrição">
    </div>
    <div class="conteudo-projeto">
        <a href="LINK_DO_PROJETO" target="_blank">
            <h3>Nome do Projeto</h3>
        </a>
        <p>Descrição do projeto...</p>
        <div class="tags-projeto">
            <span class="tag">HTML</span>
            <span class="tag">CSS</span>
        </div>
    </div>
</div>
```

---

## ✨ Animações

### Tipos de Animação Disponíveis

1. **reveal-left** - Elemento entra da esquerda
2. **reveal-right** - Elemento entra da direita
3. **reveal-bottom** - Elemento sobe de baixo
4. **reveal-scale** - Elemento aparece com zoom

### Como Aplicar

```html
<!-- Adicione a classe scroll-reveal + tipo de animação -->
<div class="scroll-reveal reveal-left">Conteúdo</div>
```

### Customizar Tempo de Animação

No arquivo `style.css`, linha ~33:

```css
.scroll-reveal {
    transition: all 0.8s ease-out; /* Altere 0.8s */
}
```

### Ajustar Ponto de Ativação

No arquivo `script.js`, linha ~42:

```javascript
const elementVisible = 150; // Altere este valor
```

---

## 🌐 Compatibilidade

### Navegadores Suportados
- ✅ Chrome (versão 90+)
- ✅ Firefox (versão 88+)
- ✅ Safari (versão 14+)
- ✅ Edge (versão 90+)
- ✅ Opera (versão 76+)

### Dispositivos Testados
- ✅ Desktop (Windows, Mac, Linux)
- ✅ Tablets (iPad, Android)
- ✅ Smartphones (iOS, Android)

---

## 📝 Detalhamento dos Arquivos

### index.html
**Responsabilidade:** Estrutura e conteúdo

**Seções:**
1. `<header>` - Navegação
2. `#inicio` - Apresentação
3. `#sobre` - Sobre mim
4. `#habilidades` - Tecnologias
5. `#projetos` - Portfólio
6. `#contato` - Contato
7. `<footer>` - Rodapé

### style.css
**Responsabilidade:** Aparência e layout

**Principais blocos:**
- Reset CSS
- Animações de scroll
- Estilos de componentes
- Media queries (responsividade)

**Tamanho:** ~600 linhas de código

### script.js
**Responsabilidade:** Interatividade e animações

**Principais funções:**
- `typed` - Efeito de digitação
- `revealOnScroll()` - Animações de scroll
- Menu mobile hamburger
- Scroll suave
- Botão voltar ao topo

**Tamanho:** ~350 linhas de código

---

## 🎯 Otimizações de Performance

### Imagens
- Use formatos modernos (WebP)
- Comprima as imagens antes de usar
- Dimensões recomendadas:
  - Perfil: 400x400px
  - Projetos: 600x400px

### Carregamento
- CSS no `<head>` para evitar FOUC
- Scripts no final do `<body>`
- Bibliotecas via CDN com fallback

### SEO
- Meta tags configuradas
- Atributos `alt` em imagens
- Estrutura semântica HTML5
- Links com `aria-label`

---

## 🐛 Solução de Problemas

### Animações não funcionam
**Solução:** Verifique se o `script.js` está carregando corretamente.

### Imagens não aparecem
**Solução:** Verifique os caminhos das imagens no HTML.

### Efeito de digitação não funciona
**Solução:** Certifique-se que a biblioteca Typed.js está carregando.

### Menu não abre em mobile
**Solução:** Verifique o console do navegador por erros JavaScript.

---

## 📄 Licença

Este projeto está sob licença MIT. Você pode:
- ✅ Usar comercialmente
- ✅ Modificar
- ✅ Distribuir
- ✅ Uso privado

**Atribuição apreciada mas não obrigatória.**

---

## 👤 Autor

**Deivid Frechou**

- 🌐 GitHub: [@deividfrechou](https://github.com/deividfrechou)
- 💼 LinkedIn: [deividfrechou](https://www.linkedin.com/in/deividfrechou)
- 📸 Instagram: [@deividfrechou](https://www.instagram.com/deividfrechou)
- 📺 YouTube: [@tecnologiacompartilhada](https://www.youtube.com/@tecnologiacompartilhada)
- 📱 WhatsApp: [Entrar em contato](https://api.whatsapp.com/send?phone=5551989505145)

---

## 🙏 Agradecimentos

- Font Awesome pela biblioteca de ícones
- Typed.js pelo efeito de digitação
- Comunidade de desenvolvedores

---

## 📊 Estatísticas do Projeto

- **Linhas de Código:** ~1.500
- **Arquivos:** 4 principais
- **Tempo de Desenvolvimento:** Otimizado
- **Versão:** 1.0.0

---

## 🔄 Atualizações Futuras

**Planejado:**
- [ ] Sistema de temas (claro/escuro)
- [ ] Blog integrado
- [ ] Formulário de contato funcional
- [ ] Galeria de certificados
- [ ] Modo de idiomas (PT/EN)

---

## 💡 Dicas de Uso

1. **Mantenha atualizado:** Atualize regularmente suas informações e projetos
2. **Otimize imagens:** Use ferramentas como TinyPNG
3. **Teste sempre:** Verifique em diferentes dispositivos
4. **Analytics:** Considere adicionar Google Analytics
5. **SEO:** Otimize meta tags para melhor ranqueamento

---

**Desenvolvido com ❤️ e ☕ por Deivid Frechou**

*Última atualização: Janeiro 2026*