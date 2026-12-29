/* ============================================
   PORTFÓLIO - DEIVID FRECHOU
   Arquivo: script.js
   Descrição: Scripts e animações do portfólio
   Autor: Deivid Frechou
   Data: 2026
   ============================================ */

/* ============================================
   EFEITO DE DIGITAÇÃO (TYPED.JS)
   ============================================ */

/**
 * Inicializa o efeito de texto digitando
 * Utiliza a biblioteca Typed.js para criar animação
 * de digitação no elemento com classe 'texto-multiplo'
 */
const typed = new Typed('.texto-multiplo', {
    strings: ['Web Developer', 'Front-end Developer', 'Back-end Developer', 'Especialista em Formação Humana'], // Textos que serão digitados
    typeSpeed: 50,        // Velocidade de digitação (ms por caractere)
    backSpeed: 50,        // Velocidade ao apagar (ms por caractere)
    backDelay: 1000,       // Tempo de espera antes de apagar (ms)
    loop: true             // Repetir animação infinitamente
});

/* ============================================
   ANIMAÇÃO DE SCROLL REVEAL
   ============================================ */

/**
 * Função que revela elementos ao rolar a página
 * Detecta quando um elemento entra na área visível
 * e adiciona a classe 'active' para disparar a animação
 */
function revealOnScroll() {
    // Seleciona todos os elementos com a classe 'scroll-reveal'
    const reveals = document.querySelectorAll('.scroll-reveal');
    
    // Itera sobre cada elemento encontrado
    reveals.forEach(element => {
        // Obtém a altura da janela do navegador
        const windowHeight = window.innerHeight;
        
        // Obtém a distância do topo do elemento até o topo da viewport
        const elementTop = element.getBoundingClientRect().top;
        
        // Define ponto de ativação (150px antes do elemento entrar na tela)
        const elementVisible = 150;
        
        // Verifica se o elemento está visível na tela
        if (elementTop < windowHeight - elementVisible) {
            // Adiciona classe 'active' para disparar animação CSS
            element.classList.add('active');
        }
    });
}

/* ============================================
   EVENT LISTENERS (OUVINTES DE EVENTOS)
   ============================================ */

/**
 * Executa função quando a página termina de carregar
 * Garante que elementos inicialmente visíveis sejam animados
 */
window.addEventListener('load', revealOnScroll);

/**
 * Executa função a cada rolagem da página
 * Verifica continuamente quais elementos devem ser revelados
 */
window.addEventListener('scroll', revealOnScroll);

/* ============================================
   DELAY ESCALONADO PARA CARDS
   ============================================ */

/**
 * Adiciona delay progressivo nas animações dos cards
 * Cria efeito de "cascata" onde cada card aparece
 * um pouco depois do anterior
 */

// Seleciona cards de habilidades
const skillCards = document.querySelectorAll('.card-habilidade');

// Aplica delay crescente para cards de habilidades
skillCards.forEach((card, index) => {
    // Delay = índice * 0.1 segundos
    // Card 0: 0s, Card 1: 0.1s, Card 2: 0.2s, etc.
    card.style.transitionDelay = `${index * 0.1}s`;
});

// Seleciona cards de projetos
const projectCards = document.querySelectorAll('.card-projeto');

// Aplica delay MENOR para projetos (aparecem mais rápido)
projectCards.forEach((card, index) => {
    // Delay reduzido = índice * 0.05 segundos (50% mais rápido)
    // Card 0: 0s, Card 1: 0.05s, Card 2: 0.1s
    card.style.transitionDelay = `${index * 0.05}s`;
});

/* ============================================
   SCROLL SUAVE PARA ÂNCORAS
   ============================================ */

/**
 * Implementa scroll suave ao clicar nos links do menu
 * Melhora a experiência do usuário na navegação
 */

// Seleciona todos os links do menu de navegação
const menuLinks = document.querySelectorAll('nav a[href^="#"]');

// Adiciona evento de clique em cada link
menuLinks.forEach(link => {
    link.addEventListener('click', function(e) {
        // Previne comportamento padrão do link
        e.preventDefault();
        
        // Obtém o ID da seção a partir do href
        const targetId = this.getAttribute('href');
        
        // Seleciona o elemento de destino
        const targetSection = document.querySelector(targetId);
        
        // Se a seção existir, rola suavemente até ela
        if (targetSection) {
            targetSection.scrollIntoView({
                behavior: 'smooth',  // Animação suave
                block: 'start'       // Alinha ao topo
            });
        }
    });
});

/* ============================================
   NAVBAR COM EFEITO DE TRANSPARÊNCIA
   ============================================ */

/**
 * Altera aparência do header ao rolar a página
 * Aumenta opacidade do fundo quando não está no topo
 */

// Seleciona o elemento header
const header = document.querySelector('header');

// Adiciona listener de scroll
window.addEventListener('scroll', () => {
    // Verifica se rolou mais de 100px
    if (window.scrollY > 100) {
        // Adiciona classe para estilo com scroll
        header.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        // Mantém transparência original
        header.style.background = 'rgba(10, 10, 10, 0.95)';
    }
});

/* ============================================
   BOTÃO VOLTAR AO TOPO (OPCIONAL)
   ============================================ */

/**
 * Cria e controla botão "Voltar ao Topo"
 * Aparece após rolar 300px e volta suavemente ao início
 */

// Cria elemento do botão
const backToTopButton = document.createElement('button');
backToTopButton.innerHTML = '<i class="fas fa-arrow-up"></i>';
backToTopButton.setAttribute('id', 'back-to-top');
backToTopButton.setAttribute('aria-label', 'Voltar ao topo');

// Estiliza o botão via JavaScript
backToTopButton.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 50px;
    height: 50px;
    background: #00adb5;
    color: #fff;
    border: none;
    border-radius: 50%;
    font-size: 1.2rem;
    cursor: pointer;
    display: none;
    z-index: 999;
    transition: all 0.3s;
    box-shadow: 0 4px 10px rgba(0, 173, 181, 0.3);
`;

// Adiciona o botão ao body
document.body.appendChild(backToTopButton);

// Mostra/esconde botão baseado no scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        backToTopButton.style.display = 'block';
    } else {
        backToTopButton.style.display = 'none';
    }
});

// Adiciona funcionalidade de voltar ao topo
backToTopButton.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth' // Scroll suave
    });
});

// Efeito hover no botão
backToTopButton.addEventListener('mouseenter', () => {
    backToTopButton.style.background = '#008b94';
    backToTopButton.style.transform = 'translateY(-5px)';
});

backToTopButton.addEventListener('mouseleave', () => {
    backToTopButton.style.background = '#00adb5';
    backToTopButton.style.transform = 'translateY(0)';
});

/* ============================================
   ANIMAÇÃO DE CONTADOR (OPCIONAL)
   ============================================ */

/**
 * Cria animação de contagem para números
 * Útil para estatísticas, projetos concluídos, etc.
 * 
 * Uso: Adicione atributo data-target com valor final
 * Exemplo: <span class="counter" data-target="150">0</span>
 */
function animateCounters() {
    // Seleciona todos os elementos com classe 'counter'
    const counters = document.querySelectorAll('.counter');
    
    counters.forEach(counter => {
        // Obtém valor final do atributo data-target
        const target = parseInt(counter.getAttribute('data-target'));
        
        // Inicia contador em 0
        let count = 0;
        
        // Calcula incremento (para chegar ao target em ~2 segundos)
        const increment = target / 100;
        
        // Função de atualização do contador
        const updateCounter = () => {
            count += increment;
            
            // Se ainda não chegou ao target
            if (count < target) {
                counter.textContent = Math.ceil(count);
                setTimeout(updateCounter, 20); // Atualiza a cada 20ms
            } else {
                counter.textContent = target; // Define valor final
            }
        };
        
        // Inicia animação
        updateCounter();
    });
}

// Descomente a linha abaixo para ativar contadores
// window.addEventListener('load', animateCounters);

/* ============================================
   MENU MOBILE (HAMBURGER)
   ============================================ */

/**
 * Cria menu hamburger para dispositivos móveis
 * Ativa/desativa menu ao clicar no ícone
 */

// Cria botão hamburger
const hamburger = document.createElement('div');
hamburger.classList.add('hamburger');
hamburger.innerHTML = '<i class="fas fa-bars"></i>';
hamburger.style.cssText = `
    display: none;
    font-size: 1.5rem;
    color: #00adb5;
    cursor: pointer;
    z-index: 1001;
`;

// Adiciona hamburger ao header
header.appendChild(hamburger);

// Seleciona o menu de navegação
const nav = document.querySelector('nav');

// Toggle do menu ao clicar no hamburger
hamburger.addEventListener('click', () => {
    nav.classList.toggle('active');
    
    // Muda ícone entre bars e X
    const icon = hamburger.querySelector('i');
    if (nav.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
});

// Fecha menu ao clicar em um link (mobile)
menuLinks.forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('active');
        const icon = hamburger.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    });
});

// Mostra hamburger em telas pequenas
window.addEventListener('resize', () => {
    if (window.innerWidth <= 768) {
        hamburger.style.display = 'block';
    } else {
        hamburger.style.display = 'none';
        nav.classList.remove('active');
    }
});

// Verifica tamanho inicial da tela
if (window.innerWidth <= 768) {
    hamburger.style.display = 'block';
}

/* ============================================
   ESTILO DO MENU MOBILE VIA JAVASCRIPT
   ============================================ */

// Adiciona estilo ao nav quando ativo (mobile)
const style = document.createElement('style');
style.textContent = `
    @media (max-width: 768px) {
        nav {
            position: fixed;
            top: 0;
            right: -100%;
            width: 250px;
            height: 100vh;
            background: rgba(10, 10, 10, 0.98);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            transition: right 0.3s ease;
            border-left: 1px solid rgba(0, 173, 181, 0.2);
        }
        
        nav.active {
            right: 0;
        }
        
        nav a {
            margin: 1.5rem 0;
            font-size: 1.2rem;
        }
    }
`;
document.head.appendChild(style);

/* ============================================
   CONSOLE LOG - MENSAGEM DO DESENVOLVEDOR
   ============================================ */

/**
 * Mensagem especial no console do navegador
 * Deixa uma "assinatura" do desenvolvedor
 */
console.log(
    '%c Portfólio desenvolvido por Deivid Frechou ',
    'background: #00adb5; color: #fff; font-size: 16px; padding: 10px; border-radius: 5px;'
);

console.log(
    '%c 🚀 Tecnologias: HTML5 | CSS3 | JavaScript ',
    'color: #00adb5; font-size: 14px; font-weight: bold;'
);

/* ============================================
   FIM DO ARQUIVO
   ============================================ */