(function () {
  'use strict';

  function initMobileMenu() {
    var btn = document.querySelector('[aria-label="Abrir menu"]');
    if (!btn || document.getElementById('mobile-menu-panel')) return;

    var header = btn.closest('header');
    var desktopNav = header.querySelector('nav[aria-label]');
    if (!desktopNav) return;

    var overlay = document.createElement('div');
    overlay.id = 'mobile-menu-overlay';
    overlay.style.cssText = [
      'position:fixed;inset:0;z-index:40;background:rgba(0,0,0,0.5);',
      'opacity:0;transition:opacity 0.25s;pointer-events:none;'
    ].join('');
    document.body.appendChild(overlay);

    var panel = document.createElement('div');
    panel.id = 'mobile-menu-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Menu de navegação');
    panel.style.cssText = [
      'position:fixed;top:0;right:0;bottom:0;z-index:50;',
      'width:280px;max-width:85vw;',
      'background:#fff;box-shadow:-4px 0 20px rgba(0,0,0,.15);',
      'transform:translateX(100%);transition:transform 0.3s cubic-bezier(.4,0,.2,1);',
      'overflow-y:auto;padding:1.5rem 1.25rem;display:flex;flex-direction:column;gap:0.25rem;'
    ].join('');

    var links = desktopNav.querySelectorAll('a[href]');
    var currentPath = window.location.pathname;

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Fechar menu');
    closeBtn.style.cssText = [
      'align-self:flex-end;padding:0.5rem;color:#003D7A;',
      'background:none;border:none;cursor:pointer;margin-bottom:0.75rem;'
    ].join('');
    closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    panel.appendChild(closeBtn);

    links.forEach(function (a) {
      var href = a.getAttribute('href');
      if (/wa\.me/i.test(href || '') || /Fale Conosco/i.test(a.textContent)) return;

      var item = document.createElement('a');
      item.href = href;
      item.textContent = a.textContent.trim().replace(/\s+/g, ' ');

      var isActive = currentPath === href ||
        (href !== '/' && currentPath.startsWith(href));

      item.style.cssText = [
        'display:block;padding:0.875rem 1rem;',
        'font-family:Montserrat,sans-serif;font-size:0.875rem;',
        'font-weight:600;text-transform:uppercase;letter-spacing:.05em;',
        'border-radius:0.5rem;text-decoration:none;transition:background .2s,color .2s;',
        isActive
          ? 'background:#003D7A;color:#fff;'
          : 'color:#003D7A;background:transparent;'
      ].join('');

      item.addEventListener('mouseover', function () {
        if (!isActive) { this.style.background = '#EFF6FF'; }
      });
      item.addEventListener('mouseout', function () {
        if (!isActive) { this.style.background = 'transparent'; }
      });

      panel.appendChild(item);
    });

    var waLink = document.createElement('a');
    waLink.href = 'https://wa.me/551151033260?text=Ol%C3%A1!%20Gostaria%20de%20saber%20mais%20sobre%20os%20produtos%20e%20servi%C3%A7os%20da%20Precision%20Solutions.';
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.textContent = 'Fale Conosco';
    waLink.style.cssText = [
      'display:block;margin-top:0.75rem;padding:0.875rem 1rem;',
      'background:#003D7A;color:#fff;border-radius:0.5rem;',
      'font-family:Montserrat,sans-serif;font-size:0.875rem;',
      'font-weight:700;text-transform:uppercase;letter-spacing:.05em;',
      'text-align:center;text-decoration:none;transition:background .2s;'
    ].join('');
    waLink.addEventListener('mouseover', function () { this.style.background = '#005AB5'; });
    waLink.addEventListener('mouseout', function () { this.style.background = '#003D7A'; });
    panel.appendChild(waLink);

    document.body.appendChild(panel);

    function openMenu() {
      overlay.style.opacity = '1';
      overlay.style.pointerEvents = 'auto';
      panel.style.transform = 'translateX(0)';
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Fechar menu');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function closeMenu() {
      overlay.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
      panel.style.transform = 'translateX(100%)';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menu');
      document.body.style.overflow = '';
      btn.focus();
    }

    btn.addEventListener('click', function () {
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', closeMenu);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    });
  }

  function initHeaderScroll() {
    var header = document.querySelector('header');
    if (!header) return;

    function onScroll() {
      if (window.scrollY > 10) {
        header.style.boxShadow = '0 2px 12px rgba(0,0,0,.1)';
      } else {
        header.style.boxShadow = '';
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initNavActive() {
    var page = document.body.dataset.page;
    if (!page) return;
    document.querySelectorAll('header nav a[data-nav]').forEach(function (a) {
      var match = a.dataset.nav === page;
      var underline = a.querySelector('span.absolute');
      if (match) {
        a.classList.remove('text-[#003D7A]/55');
        a.classList.add('text-[#003D7A]');
        if (underline) underline.classList.replace('w-0', 'w-full');
      }
    });
  }

  function initWhatsAppFloat() {
    var btn = document.querySelector('button[aria-label="Entre em contato via WhatsApp"]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.open(
        'https://wa.me/551151033260?text=' + encodeURIComponent(
          'Olá! Gostaria de saber mais sobre os produtos e serviços da Precision Solutions.'
        ),
        '_blank',
        'noopener,noreferrer'
      );
    });
  }



  var PS_PRODUCTS_FALLBACK = {"products": [{"slug": "certificador-lantek-iv-s", "name": "Certificador de Cabos LanTEK IV-S", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/certificador-lantek-iv-s-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/certificador-lantek-iv-s-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/certificador-lantek-iv-s-3.webp"], "category": "Certificador de rede", "description": "<p>Certificador LanTEK IV-S de 500 MHz para redes até Cat 6A / Classe EA, compatível com ANSI/TIA-568.2-E.</p><ul><li><p>Modelo de 500 MHz para testar até Cat 6A / Classe EA</p></li><li><p>Atende à nova versão da norma ANSI/TIA 568 2-E</p></li><li><p>Duração das baterias: típico até 8 horas</p></li><li><p>Armazenamento interno para até 5000 testes</p></li><li><p>Conectividade Wi-Fi integrada (2.4/5 GHz 802.11 b/g/n); versões com Wi-Fi desativado permanentemente também disponíveis</p></li><li><p>Interface intuitiva que reduz treinamento e tempo de teste</p></li></ul>", "featured": true}, {"slug": "maquina-fusao-a33", "name": "Máquina de fusão A33", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/maquina-fusao-a33.webp"], "category": "Máquina de Fusão", "description": "<h3>Especificações Técnicas </h3><p><strong>Item EspecificaçãoTamanho e Peso: </strong>D136 × W141 × H136 (mm), 1.5kg (1.8kg com bateria)</p><p><strong>Alinhamento da Fibra: </strong>Alinhamento PAS de Alta Precisão</p><p><strong>Tipo de Fibra: </strong>SM(ITU-T G.652), MM(ITU-T G.651), DS(ITU-T G.653), NZ/NZDS(ITU-T G.655), BI(ITU-T G.657)</p><p><strong>Modo de Emenda: </strong>Fibra única</p><p><strong>Diâmetro da Fibra: </strong>Diâmetro da casca 80~150μm, diâmetro do revestimento 100~3000μm</p><p><strong>Tempo de Emenda: </strong>5 seg. programa [SM Fast], 12 seg. programa [SM G652]</p><p><strong>Tempo de Aquecimento: </strong>Ajustável. 15 seg. com protetores slim de 60mm e 40mm</p><p><strong>Perda de Emenda: </strong>SM: 0.02dB, MM: 0.01dB, DS: 0.04dB, NZ/NZDS: 0.04dB, BI: 0.02dB</p><p><strong>Vida útil dos Eletrodos: </strong>5000 descargas de arco (ARC)</p><p><strong>Bateria: </strong>Bateria de alta capacidade 4000mAh, mais de 240 ciclos de emenda e aquecimento</p>", "featured": true}, {"slug": "clivador-cl-10", "name": "Clivador de Precisão CL-10", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-cl-10-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-cl-10-2.webp"], "category": "Clivador", "description": "<ul><li><p>O Clivador CL-10 foi projetado para clivagem de alta precisão, desenvolvido com tecnologia alemã (CNC), processamento de precisão desde sua fabricação.</p></li><li><p>Com design moderno, anatômico e material resistente que proporciona mais facilidade em seu manuseio obtendo maior qualidade nas clivagens.</p></li></ul><p><strong>Demais características:</strong></p><p><strong>⦁ Dimensões: </strong>C76,5 x L96 x A46mm</p><p><strong>⦁ Peso:</strong> 187g</p><p><strong>⦁ Comprimento da clivagem:</strong> 7mm a 16mm</p><p><strong>⦁ Ângulo de clivagem: </strong>0.5º</p><p><strong>⦁ Lâmina ultrafina com 24 posições</strong></p><p><strong>⦁ Até 72000 clivagens</strong></p>", "featured": true}, {"slug": "transceiver-1g-400g", "name": "Transceiver 1G/10G/40G/100G/400G", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/transceiver-1g-400g-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/transceiver-1g-400g-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/transceiver-1g-400g-3.webp"], "category": "Transceptor", "description": "<p>Os <strong>Transceivers Ópticos</strong> (ou módulos ópticos) são componentes fundamentais para a infraestrutura de redes modernas, atuando na conversão de sinais elétricos em sinais de luz. Eles permitem que switches, roteadores e servidores se conectem a cabos de fibra óptica para transmitir dados em altíssimas velocidades com mínima latência.</p><p>Nossos módulos seguem o padrão <strong>MSA (Multi-Source Agreement)</strong>, garantindo que o hardware seja eletricamente compatível com as principais plataformas do mercado, oferecendo a mesma confiabilidade dos módulos originais com uma excelente relação custo-benefício.</p><hr><h3><strong>Especificações Técnicas Gerais</strong></h3><h4><strong>1. Velocidades e Formatos (Form Factors)</strong></h4><p>Disponibilizamos módulos para todas as camadas de rede, desde o acesso até o core do Data Center:</p><ul><li><p><strong>SFP (1G):</strong> Ideal para redes Gigabit Ethernet e conexões de borda.</p></li><li><p><strong>SFP+ (10G):</strong> O padrão mais utilizado para uplinks de servidores e agregação de rede.</p></li><li><p><strong>SFP28 (25G):</strong> Evolução para redes de nova geração e infraestrutura 5G.</p></li><li><p><strong>QSFP+ (40G):</strong> Alta densidade para interconexão de switches.</p></li><li><p><strong>QSFP28 (100G):</strong> Performance máxima para backbones e ambientes de nuvem.</p></li><li><p><strong>QSFP-DD (400G):</strong> Tecnologia de ponta para aplicações de IA e tráfego massivo.</p></li></ul><h4><strong>2. Distâncias e Alcance (Reach)</strong></h4><p>Variedades projetadas para atender desde conexões internas até links de longa distância:</p><ul><li><p><strong>SR (Short Range):</strong> De 100m a 300m via fibra multimodo (MMF).</p></li><li><p><strong>LR (Long Range):</strong> Até 10km via fibra monomodo (SMF).</p></li><li><p><strong>ER (Extended Range):</strong> Até 40km para conexões metropolitanas.</p></li><li><p><strong>ZR (Ze Best Range):</strong> De 80km a 120km para longas distâncias sem necessidade de repetidores.</p></li></ul><h4><strong>3. Comprimentos de Onda (Faixas de Luz)</strong></h4><ul><li><p><strong>850nm:</strong> Utilizado em fibras multimodo para curtas distâncias.</p></li><li><p><strong>1310nm:</strong> Padrão para fibras monomodo em distâncias médias.</p></li><li><p><strong>1550nm:</strong> Ideal para longas distâncias devido à baixa atenuação do sinal.</p></li><li><p><strong>CWDM/DWDM:</strong> Módulos multiplexados para maximizar a capacidade da fibra existente.</p></li></ul><hr><h3><strong>Compatibilidade Garantida</strong></h3><p>Nossos transceivers podem ser codificados para garantir 100% de compatibilidade com os principais fabricantes de rede:</p><ul><li><p><strong>Cisco, Huawei e Juniper</strong></p></li><li><p><strong>Datacom e Intelbras</strong></p></li><li><p><strong>Infinera, HP/Aruba e Dell</strong></p></li><li><p><strong>MikroTik, Ubiquiti e TP-Link</strong></p></li></ul><blockquote><p><strong>Nota:</strong> Todos os módulos suportam a função <strong>DOM/DDM (Digital Optical Monitoring)</strong>, permitindo monitorar em tempo real parâmetros como temperatura, potência óptica e voltagem diretamente pelo software do seu switch.</p></blockquote>", "featured": true}, {"slug": "fonte-luz-visivel-ffl-11p", "name": "Fonte de luz visível FFL-11P", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fonte-luz-visivel-ffl-11p-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fonte-luz-visivel-ffl-11p-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fonte-luz-visivel-ffl-11p-3.webp"], "category": "Fonte de Luz", "description": "<h3>Fonte de luz visível FFL-11P para localização de defeitos em cordões ópticos, fibras apagadas e conectores, pois sua luz de cor vermelha escapa por falhas em fibras quebradas, ultrapassando a jaqueta da fibra, indicando o ponto de quebra da fibra.</h3><p>• Design pequeno e pratico;</p><p>• Laser chip com núcleo de alta performance;</p><p>• Fabricado com liga de alumínio, robusta e resistente a queda;</p><p>• Interface conector 2,5mm, FC, SC e ST;</p><p>• Comprimento de Onda 650nm;</p><p>• Potência de saída de 30mW;</p><p>• Frequência de saída 2Hz;</p><p>• Alcance máximo aproximado: 30km;</p><p>• Alimentação: 2 baterias AA;</p>", "featured": false}, {"slug": "linha-f1000-f350-mini-otdr", "name": "Linha F1000 E F350 Fibra Ativa Mini Otdr", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/linha-f1000-f350-mini-otdr-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/linha-f1000-f350-mini-otdr-2.webp"], "category": "OTDR", "description": "<h3>Os OTDR´s são ferramentas essenciais para profissionais que necessitam de precisão, versatilidade e eficiência durante o trabalho em campo, seja curta ou longa distância. Possuem funcionalidades avançadas, compactos e fácil de manusear, com Ranges de 20 a 24dB, ou traduzindo em distância, podem chegar de 20 a 150KM</h3><p><strong>Possuímos os seguintes modelos:</strong></p><ul><li><p>F1000S Mini OTDR 20dB, Fibra ativa em 1550nm;</p></li><li><p>F1000S Mini OTDR 24dB, Fibra ativa em 1610nm;</p></li><li><p>F350 Mini OTDR 20dB, Fibra ativa em 1550nm</p></li><li><p>F350 Mini OTDR 20dB, Fibra ativa em 1650nm + Status da ONU.</p></li></ul>", "featured": true}, {"slug": "fonte-luz-fls-131516", "name": "Fonte de Luz FLS-131516", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fonte-luz-fls-131516-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fonte-luz-fls-131516-2.webp"], "category": "Fonte de Luz", "description": "<h2>A Fonte de Luz FLS-131516 fornece excelente estabilidade e alta precisão de medição</h2><ul><li><p>Design pequeno e prático, durável e confiável</p></li><li><p>Unidade altamente precisa que oferece 3 comprimentos de onda 1310, 1550 e 1625nm;</p></li><li><p>Potência de saída -5dBm;</p></li><li><p>Frequência de modulação CW, 0Hz, 270Hz, 1KHz e 2KHz;</p></li><li><p>Conector universal, ferrolho de 2,5mm, FC/ST/SC-APC;</p></li><li><p>Alimentação: bateria lito 2000mAh</p></li><li><p>Potência 8.4V/1A;</p></li></ul>", "featured": false}, {"slug": "otdr-f1500", "name": "OTDR F1500", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/otdr-f1500-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/otdr-f1500-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/otdr-f1500-3.webp"], "category": "OTDR", "description": "<p>Com essa solução é possível ganhar agilidade no mapeamento das CTOs trabalhando com 1 técnico no POP e até 3 em campo, conseguindo realizar até 20 caixas por dia. O F-1500 auxilia a equipe na identificação de quando estiver off line, se tem equipamento na casa cliente ou drop solto, além de ter função OTDR para verificar atenuação no cabo.</p>", "featured": true}, {"slug": "mini-power-meter-fpm-26", "name": "Mini Power Meter FPM-26", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mini-power-meter-fpm-26-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mini-power-meter-fpm-26-2.webp"], "category": "Power Meter", "description": "<ul><li><p>O Mini Power Meter FPM-26 possui todas as características básicas que você precisa em um Medidor de Potência Óptica de campo. Corpo emborrachado, bateria de longa duração e importantes recursos extras como LVF, Lanterna e Teste de RJ45.</p></li><li><p>Características</p></li></ul><p>• Faixa de Medição -50 a +26dBm, Faixa de Detecção: 700 a 1700nm</p><p>• Calibrado para 10 comprimentos de onda: 850/980/1270/1300/1310/1490/1550/1577/1625 e 1650nm</p><p>• Identifica sinal CW e 270, 330, 1k e 2kHz • Memorização de Comprimento de onda, Permite Calibração pelo usuário</p><p>• Resolução de Tela: 0,1% mW e 0,01dBm, Precisão +ou- 5%</p><p>• Desligamento automático, Bateria recarregável de lítio 700mAh</p><p>• Tempo de operação aproximado 120 horas</p><p>• Tela com retro iluminação, Alimentação via cabo USB tipo C</p><p>• Conector tipo InGaAs, universal de 2,5mm</p><p>• LVF de 2mW, sinal Contínuo CW e Modulado a 1 e 2Hz</p><p>• Teste de sequência e continuidade de cabos LAN com conector RJ45</p><p>• Luz de LED para iluminação de ambientes</p>", "featured": true}, {"slug": "otdr-compacto-usb", "name": "OTDR COMPACTO USB", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/otdr-compacto-usb-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/otdr-compacto-usb-2.webp"], "category": "OTDR", "description": "<p>OTDR compacto com conexão USB e app mobile para testes FTTx e fibra ativa.</p><ul><li><p>Compatível com teste de fibra ativa</p></li><li><p>Alcance de até 80 km</p></li><li><p>Adequado para testes FTTx</p></li><li><p>Identifica ONU conectada e desconectada</p></li><li><p>Uso direto pelo aplicativo do celular</p></li><li><p>Gera relatório editável em PDF e armazena na nuvem</p></li></ul>", "featured": true}, {"slug": "decapador-termico-cs-06", "name": "Decapador Térmico de Fibra Óptica CS-06", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-4.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-5.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-6.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/decapador-termico-cs-06-7.webp"], "category": "Decapador térmico", "description": "<h3><strong>Equipamento de alta precisão compatível com fibras Ribbon, Pigtail, invisíveis e cabos de fibra nua (até 36 núcleos).</strong></h3><ul><li><p>Possui aquecimento ultra rápido (aprox. 4s)</p></li><li><p>Bateria de lítio de longa duração, garantindo até 660 decapagens em uma única carga.</p></li><li><p>Com Design leve (290g), carregamento via USB-C e temperatura ajustável (90ºC à 140Cº), é a solução ideal para garantir agilidade e qualidade técnica em campo.</p></li></ul>", "featured": true}, {"slug": "microscopio-wifi-easyget", "name": "Microscópio WiFi EasyGet da Dimension para conectores de fibra óptica", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-wifi-easyget-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-wifi-easyget-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-wifi-easyget-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-wifi-easyget-4.webp"], "category": "Microscópio", "description": "<p>O microscópio permite certificar a condição da ponteira dos conectores de fibra óptica, determinando se ela é adequada para a conexão. Seu design inovador e portátil o torna uma ferramenta indispensável para operadores que precisam inspecionar e verificar a qualidade das terminações ópticas. Ele gera relatórios de Aprovado/Reprovado de forma confiável, rápida e objetiva, otimizando significativamente o tempo de instalação. </p><p>Suas principais aplicações são na construção e manutenção de redes de fibra óptica, testes laboratoriais, controle de qualidade, etc. </p><p>Especificações técnicas: </p><p>• Sensor de imagem: CMOS de 5MP (alta definição) </p><p>• Exibição em tempo real e salvamento automático de imagens. </p><p>• Campo de visão amplo (7,03*3,6mm) </p><p>• Modo de foco: manual </p><p>• Conectividade Wi-Fi para smartphones Android ou iOS. Conectividade USB para Windows. </p><p>• Geração de relatórios para download em formato PDF. </p><p>• A certificação pode ser baseada em quaisquer critérios de aceitação, utilizando perfis selecionáveis ​​e editáveis ​​pelo usuário. Inclui: • Acessórios fêmea e macho para conectores SC/UPC e LC/UPC. </p><p>• Acessórios fêmea e macho para conectores SC/APC (opcionais, vendidos separadamente). • Fonte de alimentação: bateria recarregável (íon-lítio) • Duração da bateria: 5 horas • Inclui: Lanterna LED • Temperatura de operação: -5 a +40 °C • Temperatura de armazenamento: -20 a +55 °C • Umidade relativa: &lt;90% (operação/armazenamento) • Peso: 210g • Dimensões: 211*44*33mm</p>", "featured": true}, {"slug": "foco7000-series-otdr", "name": "FOCO7000 Series OTDR", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/foco7000-series-otdr-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/foco7000-series-otdr-2.webp"], "category": "OTDR", "description": "<ul><li><p><strong>Faixa dinâmica</strong> de 26dB a 50dB, zona morta pequena de 0,8m/3m.</p></li><li><p><strong>Capacidade de teste PON otimizada</strong> para atravessar divisores (splitters) de até 1x128, com distância mínima de 30 metros entre eles.</p></li><li><p><strong>Excelente desempenho de teste FLM</strong> (Fiber Link Map - Mapa de Enlace de Fibra).</p></li><li><p><strong>Relatórios integrados</strong> de traço OTDR e testes FLM em formato PDF.</p></li><li><p><strong>Controle remoto</strong> via software de PC disponível.</p></li><li><p><strong>Design integrado multifuncional</strong>, inteligente e robusto.</p></li><li><p><strong>Conectividade:</strong> Bluetooth e aplicativo móvel disponíveis na versão PRO.</p></li></ul><hr><h2>Tabela de Modelos OTDR</h2><p><strong>Modelo | Comprimento de Onda | Faixa Dinâmica | Zona Morta</strong></p><p><strong>FOCO7000-D26 </strong>1310/1550nm ±20nm26 / 24dB1/4m</p><p><strong>FOCO7000-D35 </strong>1310/1550nm ±20nm35 / 33dB1/4m</p><p><strong>FOCO7000-D40 </strong>1310/1550nm ±20nm40/38dB0.8/3m</p><p><strong>FOCO7000-D43 </strong>1310/1550nm±20nm43/41dB0.8/3m</p><p><strong>FOCO7000-D45 </strong>1310/1550nm ±20nm45/43dB0.8/3m</p><p><strong>FOCO7000-D50 </strong>1310/1550nm ±20nm50/48dB0.8/3m</p><p><strong>FOCO7000-TP35 </strong>1310/1490/1550nm ±20nm35/33/33dB1/4m</p><p><strong>FOCO7000-T26F </strong>1310/1550/1625nm ±20nm26/24/24dB1/4m</p><p><strong>FOCO7000-T35F </strong>1310/1550/1625nm±20nm35/33/33dB1/4m</p><p><strong>FOCO7000-T40F </strong>1310/1550/1625nm±20nm40/38/38dB0.8/3m</p><p><strong>FOCO7000-T43F </strong>1310/1550/1625nm ±20nm43/41/41dB0.8/3m</p><p><strong>FOCO7000-T45F </strong>1310/1550/1625nm±20nm45/43/43dB0.8/3m</p><p><strong>FOCO7000-T50F </strong>1310/1550/1625nm ±20nm50/48/48dB0.8/3m</p><p><strong>FOCO7000-TC35F </strong>1310/1550/1650nm±20nm35/33/33dB1/4m</p><p><strong>FOCO7000-M21 </strong>850/1300nm ±20nm19/21dB1/4m</p><p><strong>FOCO7000-MD21 </strong>850/1300nm &amp; 1310/1550nm 19/21dB &amp; 35/33dB1/4m</p><p><strong>FOCO7000-MD22 </strong>850/1300nm &amp; 1310/1550nm 19/21dB &amp; 40/38dB1/4m &amp; 0.8/3m</p><hr><h2>Outras Funções</h2><ul><li><p>Geração interna de relatórios OTDR/FLM em PDF multi-idioma.</p></li><li><p><strong>Detecção de Fibra Ativa:</strong> Verifica a presença de luz de comunicação na fibra óptica.</p></li><li><p><strong>Análise de comprimento de onda duplo</strong> (1310nm/1550nm) para detecção de macro curvatura.</p></li><li><p>Função de análise de teste bidirecional integrada.</p></li><li><p>Sobreposição e comparação de traços (até 8 traços).</p></li><li><p>Definição de resultados de <strong>Passa/Falha</strong> para cada evento através de configurações de limiar.</p></li><li><p>Poderoso software de análise para PC: <strong>\"OTDRviewer\"</strong>.</p></li><li><p>Controle remoto via software de PC <strong>\"Server\"</strong> através de cabo RJ45.</p></li><li><p>Bluetooth e aplicativo Android móvel disponíveis na versão <strong>PRO</strong>.</p></li></ul><hr><h2>Notas Técnicas</h2><ol><li><p>Consulte-nos para modelos personalizados.</p></li><li><p>Os modelos com final <strong>\"F\"</strong> (ex: T26F, T40F) possuem filtro integrado e suportam testes em fibras ativas.</p></li><li><p>A faixa dinâmica é medida com a largura de pulso máxima, tempo médio de 3 minutos e SNR=1.</p></li><li><p>A zona morta de evento é medida com largura de pulso de 3ns e perda de retorno ≥-45dB.</p></li><li><p>A zona morta de atenuação é medida com largura de pulso de 3ns e perda de retorno ≥-55dB.</p></li></ol>", "featured": true}, {"slug": "caneta-limpeza", "name": "Caneta de limpeza", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/caneta-limpeza-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/caneta-limpeza-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/caneta-limpeza-3.webp"], "category": "Caneta de limpeza", "description": "<p>A caneta de limpeza FCP-250 e FCP125 para fibra óptica é essencial para implantação e manutenção de redes ópticas. Possui a vantagem de fazer limpeza dos conectores das fibras ópticas assim como dos DIOs e interfaces fêmeas dos elementos, removendo assim com segurança pó, óleo e outras sujeiras, sem riscar ou estragar os conectores. </p><p>Especificações:</p><ul><li><p>Caneta em corpo plástico</p></li><li><p>800 limpezas</p></li><li><p>Conector para fibras com conectores 2,5mm (CP250) e 1,25mm (CP125</p></li></ul>", "featured": true}, {"slug": "identificador-fibra-ativa", "name": "Identificador de Fibra Ativa", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/identificador-fibra-ativa-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/identificador-fibra-ativa-2.webp"], "category": "Identificador de fibra", "description": "<p>O Identificador de Fibra Ativa FFI-40V permite que você detecte o tráfego de sinais em qualquer ponto de sua fibra, sem necessidade de interrompê-la e sem danificar a fibra; Detecta a presença e o sentido do tráfego, sem interrupção dos serviços. </p><p>• Fácil utilização em diferentes diâmetros de fibras, 250µn, 900µn, 2 e 3mm, sem necessidade de trocas de pontas ou ajustes;</p><p>• Desenho ergonômico com acionamento por alavanca tipo gatilho;</p><p>• Identifica direção do sinal, direita ou esquerda;</p><p>• Detecta tons CW, 270Hz, 1kHz e 2kHz na tela e com sinais audíveis;</p><p>• Baixa perda por inserção;</p><p>• Indicador de bateria fraca</p><p>• Visualizador de falhas de 2mW</p>", "featured": false}, {"slug": "clivador-fibra-cc-03", "name": "Clivador de fibra CC-03", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-4.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-5.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/clivador-fibra-cc-03-6.webp"], "category": "Clivador", "description": "<p>• Fibras aplicáveis: Monomodo ou Multimodo</p><p>• Diâmetro da fibra: 125 µm</p><p>• Diâmetro do revestimento: 250 µm - 900 µm</p><p>• Ângulo de clivagem típico: 0,5 graus</p><p>• Comprimento de clivagem: 5 - 16 mm</p><p>• Vida útil da lâmina: 48.000 clivagens (2.000 por posição da lâmina)</p><p>• Alta precisão</p><p>• Pequeno e leve, cortador de fibra de uma só etapa</p><p>• Troca automática de lâminas, rápida e prática</p><p>• Retorno automático em uma única etapa para finalizar o corte</p><p>• Design ergonômico para aliviar a fadiga das mãos</p>", "featured": true}, {"slug": "pda-pmt-900s", "name": "PDA PROFISSIONAL 5 EM 1 PARA REDES FTTH – CERTIFICADOR OTDR ANDROID (PMT-900S)", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/pda-pmt-900s-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/pda-pmt-900s-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/pda-pmt-900s-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/pda-pmt-900s-4.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/pda-pmt-900s-5.webp"], "category": "PDA", "description": "<h3>PDA PROFISSIONAL 5 EM 1 PARA REDES FTTH – CERTIFICADOR OTDR ANDROID (PMT-900S) </h3><p>• Equipado com um LCD IPS colorido de 5,5 polegadas com resolução de 1920 x 1080 e tela sensível ao toque multiponto </p><p>• Sistema operacional Android 13 </p><p>• Suporta redes 5G/4G</p><p>• Duas portas Ethernet 2.5G, suportando medição de velocidade com fio 2GB </p><p>• Suporta medição de velocidade via Wi-Fi6 de 160MHz </p><p>• Bateria de lítio recarregável de 6000mAh </p><p>• Câmera frontal com pixels de 800W </p><p>• Câmera traseira com pixels de 1600W, suportando foco automático e flash </p><p>• Suporta medidor de potência seletivo 10G PON e função VFL </p><p>• Suporta função de lanterna </p><p>• Suporta função HDMI </p><p>• Suporta função NFC </p><p>• Homologado na Anatel</p>", "featured": true}, {"slug": "mapeador-fpon-100-pro", "name": "Mapeador de Redes com OTDR FPON-100 PRO", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mapeador-fpon-100-pro-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mapeador-fpon-100-pro-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mapeador-fpon-100-pro-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mapeador-fpon-100-pro-4.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/mapeador-fpon-100-pro-5.webp"], "category": "Mapeador de rede", "description": "<p>O analisador FPON-100 PRÓ é a ferramenta ideal para a correta instalação, ativação e manutenção de redes EPON/GPON. O analisador pode ser conectado em qualquer ponto da rede PON (sem adicionar perda de potência) e consegue realizar os testes sem configuração. As informações da OLT (PON ID*, OLT TX POWER) e da ONU (ONU SN, PPPoE account, LOID, Mac Address)) podem ser diretamente visualizadas. Adicionalmente o analisador FPON-100 identifica Rogue ONU que derruba a porta da OLT. Identifica o status da ONU, atenuações e/ou rompimento no acesso.</p>", "featured": true}, {"slug": "maquina-fusao-c10s", "name": "Máquina de fusão C10S", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/maquina-fusao-c10s-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/maquina-fusao-c10s-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/maquina-fusao-c10s-3.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/maquina-fusao-c10s-4.webp"], "category": "Máquina de Fusão", "description": "<p>A <strong>Comway C10S</strong> é uma máquina de fusão de alto desempenho, projetada para oferecer emendas extremamente rápidas e precisas. Com tecnologia de alinhamento pelo núcleo através de 6 motores, ela garante a menor perda de sinal possível em diversos tipos de fibra. É uma ferramenta robusta, resistente a quedas, água e poeira, ideal para trabalhos em campo sob condições severas.</p><h3>Principais Diferenciais:</h3><ul><li><p><strong>Fusão em Fibra G654E.</strong></p></li><li><p><strong>Redes 5G</strong></p></li></ul><ul><li><p><strong>Tecnologia 2 em 1:</strong> Única no mercado que atua como Máquina de Fusão e também como \"Endface Melter\" (arredondamento da face da fibra).</p></li><li><p><strong>Velocidade Incrível:</strong> Realiza a fusão em apenas <strong>5 segundos</strong> (modo SM Fast) e aquece o protetor em <strong>8 segundos</strong>.</p></li><li><p><strong>Alta Precisão:</strong> Alinhamento de 6 motores com identificação automática de fibra.</p></li><li><p><strong>Ultra Durabilidade:</strong> Eletrodos com vida útil de até <strong>5000 descargas</strong> ARC e bateria de alta capacidade para mais de <strong>500 ciclos</strong> de fusão e aquecimento.</p></li><li><p><strong>Tecnologia Smart ARC:</strong> Calibração automática da descarga de arco conforme o ambiente, garantindo estabilidade na emenda.</p></li><li><p><strong>Resistência Profissional:</strong> Proteção contra choques (queda de até 1.2m), água, poeira e sistema antifurto por senha.</p></li></ul><h3>Acessórios Inclusos no Pacote:</h3><ol><li><p>Máquina de Fusão C10S.</p></li><li><p>Guia do Usuário.</p></li><li><p>Alicate Decapador CS-02-B.</p></li><li><p>Par de Eletrodos Extras CE-03.</p></li><li><p>Clivador de alta precisão (One-step) CC-03.</p></li><li><p>Maleta de transporte rígida CP-01.</p></li><li><p>Bateria de alta capacidade BAT-03 (8400mAh).</p></li><li><p>Adaptador AC AC-02 e Cabo de energia.</p></li><li><p>Bandeja de resfriamento.</p></li><li><p>Cabo USB.</p></li><li><p>Alças de mão e de ombro para transporte.</p></li><li><p>Frasco para álcool isopropílico.</p></li></ol><h3>Especificações Técnicas Resumidas:</h3><ul><li><p><strong>Peso:</strong> 1,97kg (2,51kg com bateria).</p></li><li><p><strong>Tela:</strong> 5 polegadas, sensível ao toque (Touch Screen).</p></li><li><p><strong>Ampliação da Fibra:</strong> Até 750x em eixo único (zoom).</p></li><li><p><strong>Tipos de Fibra compatíveis:</strong> SM, MM, DS, NZ/NZDS, BI e EDF.</p></li><li><p><strong>Armazenamento:</strong> Memória para até 20.000 resultados de fusão.</p></li><li><p><strong>Características de Proteção e Segurança</strong></p><ul><li><p>Inserir SENHA</p></li><li><p>Antirroubo</p></li><li><p>À prova de poeira</p></li><li><p>À prova d'água</p></li><li><p>Antichoque</p></li><li><p>1,2m</p></li></ul><p><strong>Condições de Operação</strong></p><ul><li><p>Condição de operação</p></li><li><p>Temperatura -10~+50°C</p></li><li><p>Umidade 0~95%</p></li><li><p>Altitude 0~5000m</p></li><li><p>Velocidade do vento até 15m/s</p></li></ul></li></ul>", "featured": true}, {"slug": "fpn-35", "name": "FPN-35", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fpn-35-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/fpn-35-2.webp"], "category": "Power Meter", "description": "<ul><li><p>3 Comprimentos de onda calibrados: 1310nm/1490nm/1550nm</p></li><li><p>Faixa de medição: 1310nm/CW = +15 ~ -35 – 1310nm/BW = +8 ~-30</p></li><li><p>Faixa de medição: 1490nm = +10 ~ -50</p></li><li><p>Faixa de medição: 1550nm = +25 ~ -45</p></li><li><p>Inicia o teste com um só toque</p></li><li><p>Desligamento automático</p></li><li><p>Armazenamento de dados</p></li></ul>", "featured": true}, {"slug": "linha-fts1000-fts1110", "name": "LINHA FTS1000 + FTS1110", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/linha-fts1000-fts1110-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/linha-fts1000-fts1110-2.webp"], "category": "Analisadores De Rede", "description": "<ul><li><p>Inclui recursos de teste Ethernet de 1G a 100G com base nos mais recentes padrões IEEE. EtherBERT, TGEN, BERT, RFC2544, Y1564.</p></li><li><p>Suporte à transceivers incluindo SFP, SFP+ e QSFP28.</p></li><li><p>Configuração de teste de desempenho de acordo com a norma ITU-TY.1564.</p></li><li><p>Análise de tráfego de acordo com MAC, IP, VLAN,rótulo MPLS</p></li><li><p>Geração de tráfico IPv4 e IPv6.</p></li><li><p>Gera até 512 fluxos de tráfego com diferentes endereços MAC, tags VLAN, MPLS, endereços IP, TCP/UDP, payloads e largura de banda.</p></li><li><p>Testes de BER e loopback do Ethernet nas camadas 1, 2, 3 e 4.</p></li><li><p>Realiza medições de throughput, latência, perda de quadros e testes consecutivos, de acordo com o padrão da indústria RFC2544.</p></li><li><p>Função de temporização</p></li></ul>", "featured": true}, {"slug": "linha-fts1000-fts1410", "name": "Linha FTS1000 + FTS1410", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/linha-fts1000-fts1410.webp"], "category": "Analisadores De Rede", "description": "<ul><li><p>Suporta testes abrangentes de vários protocolos de comunicação com velocidades que variam de 10G a 400G.</p></li><li><p>Suporta testes simultâneos de interfaces com módulos ópticos 400G QSFP-DD, compatível com módulos 400G SR8/SR4/LR8/ER8/DR4/LR4/ER4/FR4, etc.</p></li><li><p>Suporta testes de interface com módulo óptico dual 100G QSFP28 e SFP56/SFP28, compatível com módulo óptico LR4/ER4/SR4/CWDM4 LR1/ER.</p></li><li><p>Compatível com vários módulos ópticos coerentes de alta velocidade, com suporte ao padrão C-CMIS, incluindo 400G QSFP-DDZR e 400G QSFP-DD ZR+.</p></li><li><p>Função de teste e exibição de deslocamento de frequência baseada em cada canal de comprimento de onda físico.</p></li><li><p>Controle remoto via PC utilizando a porta 10/100/1000M Base-T.</p></li></ul>", "featured": true}, {"slug": "microscopio-usb", "name": "Microscópio USB", "images": ["./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-usb-1.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-usb-2.webp", "./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/microscopio-usb-3.webp"], "category": "Microscópio", "description": "<ul><li><p>Ampliação de 400 vezes — face da extremidade da fibra claramente visível</p></li><li><p>Resolução inferior a 1 μm, imagens nítidas</p></li><li><p>Aplicável a UPC: SC/FC/ST/LC e LC fêmea (incluso); APC: SC/SC fêmea (opcional)</p></li><li><p>Porta USB compatível com PCs, laptops (Windows) e OTDR Komshine</p></li><li><p>Foco manual rápido, leve e portátil</p></li></ul>", "featured": true}]};

  function psEscapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function psStripHtml(value) {
    var div = document.createElement('div');
    div.innerHTML = String(value || '');
    return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function psSlugify(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function psCurrentAssetFolder() {
    var page = document.body && document.body.dataset ? document.body.dataset.page : '';
    if (page === 'produtos' || document.getElementById('catalog-grid')) {
      return 'Produtos _ Precision Solutions_files';
    }
    return 'Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files';
  }

  function psNormalizeProductImage(src) {
    src = String(src || '').trim();
    if (!src) return '';
    if (/^(https?:|data:|blob:)/i.test(src)) return src;
    var clean = src.split('#')[0].split('?')[0];
    var file = clean.split('/').filter(Boolean).pop() || clean;
    if (/\.(webp|png|jpe?g|gif|svg)$/i.test(file)) {
      return './' + psCurrentAssetFolder() + '/' + file;
    }
    return src;
  }

  function psUnique(list) {
    var seen = {};
    return list.filter(function (item) {
      if (!item || seen[item]) return false;
      seen[item] = true;
      return true;
    });
  }

  function psProductUrls() {
    var urls = [];
    if (window.PS_CONFIG && window.PS_CONFIG.productsUrl) urls.push(window.PS_CONFIG.productsUrl);
    urls.push('./products.json');
    urls.push('./Produtos _ Precision Solutions_files/products.json');
    urls.push('./Precision Solutions - Tecnologia de Ponta para Redes de Fibra _ptica_files/products.json');
    return psUnique(urls);
  }

  function psProductsFromData(data) {
    var products = data && (data.products || data);
    return Array.isArray(products) ? products : [];
  }

  var psProductsCache = null;
  var psProductsPromise = null;

  function psLoadProducts() {
    if (psProductsCache) return Promise.resolve(psProductsCache);
    if (psProductsPromise) return psProductsPromise;

    var urls = psProductUrls();
    var index = 0;

    function tryNext() {
      if (index >= urls.length) {
        psProductsCache = psProductsFromData(PS_PRODUCTS_FALLBACK);
        return psProductsCache;
      }

      var url = urls[index++];
      var version = window.PS_CONFIG && window.PS_CONFIG.assetVer ? String(window.PS_CONFIG.assetVer) : String(Date.now());
      var finalUrl = url + (url.indexOf('?') === -1 ? '?' : '&') + 'v=' + encodeURIComponent(version);

      return fetch(finalUrl, { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var products = psProductsFromData(data);
          if (!products.length) throw new Error('Lista vazia');
          psProductsCache = products;
          return products;
        })
        .catch(tryNext);
    }

    psProductsPromise = Promise.resolve().then(tryNext);
    return psProductsPromise;
  }

  function psProductByTitle(products, title) {
    var exact = String(title || '').replace(/\s+/g, ' ').trim().toLowerCase();
    var slug = psSlugify(title);
    return products.find(function (p) {
      return String(p.name || '').replace(/\s+/g, ' ').trim().toLowerCase() === exact;
    }) || products.find(function (p) {
      return p.slug === slug || psSlugify(p.name) === slug;
    });
  }

  function psProductsPageUrl(slug) {
    var nav = document.querySelector('a[data-nav="produtos"]');
    var href = nav && nav.getAttribute('href') ? nav.getAttribute('href') : 'produtos.html';
    href = href.replace(/#.*$/, '');
    if (/precisionsolutions\.vercel\.app\/produtos\/?$/i.test(href)) href = 'produtos.html';
    var separator = href.indexOf('?') === -1 ? '?' : '&';
    return href + separator + 'produto=' + encodeURIComponent(slug);
  }

  function psInitHomeProductClick() {
    var dot = document.querySelector('button[aria-label^="Produto 1:"]');
    if (!dot) return;
    var section = dot.closest('section');
    if (!section || section.dataset.psProductClickFix === '1') return;
    section.dataset.psProductClickFix = '1';

    psLoadProducts().then(function (products) {
      section.addEventListener('click', function (event) {
        var card = event.target.closest('.rounded-2xl, .ps-home-carousel-slide');
        if (!card || !section.contains(card)) return;
        if (event.target.closest('button, a')) return;
        var slide = event.target.closest('.ps-home-carousel-slide');
        if (!slide) {
          var slides = section.querySelectorAll('.ps-home-carousel-slide');
          var counter = section.querySelector('.tabular-nums');
          var current = counter ? parseInt(counter.textContent, 10) : 1;
          slide = slides[Math.max(0, current)] || slides[Math.max(0, current - 1)] || slides[0];
        }
        var titleEl = slide && slide.querySelector('h3');
        var product = titleEl ? psProductByTitle(products, titleEl.textContent) : null;
        if (!product) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        window.location.href = psProductsPageUrl(product.slug);
      }, true);
    });
  }

  function psInstallCatalogStyles() {
    if (document.getElementById('ps-product-fix-styles')) return;
    var style = document.createElement('style');
    style.id = 'ps-product-fix-styles';
    style.textContent = [
      '.ps-product-modal{position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(0,26,51,.72);}',
      '.ps-product-modal.is-open{display:flex;}',
      '.ps-product-dialog{position:relative;width:min(1120px,100%);max-height:min(88vh,900px);overflow:auto;background:#fff;border-radius:18px;box-shadow:0 24px 80px rgba(0,26,51,.34);}',
      '.ps-product-close{position:absolute;right:14px;top:12px;z-index:2;width:42px;height:42px;border:0;border-radius:999px;background:#f1f5f9;color:#003D7A;font-size:28px;line-height:1;cursor:pointer;}',
      '.ps-product-body{display:grid;grid-template-columns:minmax(280px,.95fr) minmax(0,1.05fr);gap:28px;padding:30px;}',
      '.ps-product-media{background:#f8fafc;border:1px solid #e5e7eb;border-radius:14px;padding:18px;}',
      '.ps-product-main-img{width:100%;height:390px;object-fit:contain;display:block;}',
      '.ps-product-thumbs{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;}',
      '.ps-product-thumb{width:70px;height:70px;border:1px solid #dbeafe;border-radius:10px;background:#fff;padding:5px;cursor:pointer;}',
      '.ps-product-thumb img{width:100%;height:100%;object-fit:contain;display:block;}',
      '.ps-product-category{display:inline-flex;margin-bottom:10px;color:#0066CC;font-weight:800;text-transform:uppercase;font-size:11px;letter-spacing:.08em;}',
      '.ps-product-title{margin:0 44px 14px 0;color:#003D7A;font-size:clamp(24px,3vw,38px);line-height:1.08;font-weight:900;}',
      '.ps-product-description{color:#334155;font-size:15px;line-height:1.65;}',
      '.ps-product-description h3{color:#003D7A;font-size:19px;margin:12px 0 8px;font-weight:900;}',
      '.ps-product-description ul{padding-left:20px;margin:10px 0;}',
      '.ps-product-description p{margin:0 0 10px;}',
      '@media (max-width:760px){.ps-product-modal{padding:10px;align-items:flex-end;}.ps-product-dialog{max-height:92vh;border-radius:16px 16px 0 0;}.ps-product-body{grid-template-columns:1fr;padding:20px;gap:18px;}.ps-product-main-img{height:260px;}.ps-product-title{font-size:24px;}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function psEnsureProductModal() {
    psInstallCatalogStyles();
    var modal = document.getElementById('ps-product-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'ps-product-modal';
    modal.className = 'ps-product-modal';
    modal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(modal);
    modal.addEventListener('click', function (event) {
      if (event.target === modal || event.target.closest('[data-ps-close]')) psCloseProductModal();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && modal.classList.contains('is-open')) psCloseProductModal();
    });
    return modal;
  }

  function psCloseProductModal() {
    var modal = document.getElementById('ps-product-modal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function psOpenProduct(product) {
    if (!product) return;
    var modal = psEnsureProductModal();
    var images = (product.images || []).map(psNormalizeProductImage).filter(Boolean);
    if (!images.length) images = [''];
    modal.innerHTML = '<div class="ps-product-dialog" role="dialog" aria-modal="true" aria-label="' + psEscapeHtml(product.name) + '">' +
      '<button type="button" class="ps-product-close" data-ps-close aria-label="Fechar">×</button>' +
      '<div class="ps-product-body">' +
        '<div class="ps-product-media">' +
          '<img class="ps-product-main-img" src="' + psEscapeHtml(images[0]) + '" alt="' + psEscapeHtml(product.name) + '">' +
          '<div class="ps-product-thumbs">' + images.map(function (src, i) {
            return '<button type="button" class="ps-product-thumb" data-img="' + psEscapeHtml(src) + '" aria-label="Imagem ' + (i + 1) + ' de ' + psEscapeHtml(product.name) + '"><img src="' + psEscapeHtml(src) + '" alt=""></button>';
          }).join('') + '</div>' +
        '</div>' +
        '<div>' +
          '<span class="ps-product-category">' + psEscapeHtml(product.category || '') + '</span>' +
          '<h2 class="ps-product-title">' + psEscapeHtml(product.name || '') + '</h2>' +
          '<div class="ps-product-description">' + (product.description || '') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

    modal.querySelectorAll('.ps-product-thumb').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mainImg = modal.querySelector('.ps-product-main-img');
        if (mainImg) mainImg.src = btn.getAttribute('data-img') || '';
      });
    });

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function psCardHtml(product) {
    var img = psNormalizeProductImage((product.images || [])[0]);
    var desc = psStripHtml(product.description).slice(0, 170);
    return '<article class="group bg-white border border-gray-200 rounded-2xl overflow-hidden hover:border-[#0066CC]/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ease-in-out cursor-pointer flex flex-col" role="listitem" tabindex="0" data-slug="' + psEscapeHtml(product.slug) + '">' +
      '<div class="relative bg-gray-50/80"><div class="aspect-square"><div class="w-full h-full flex items-center justify-center bg-transparent"><img src="' + psEscapeHtml(img) + '" alt="' + psEscapeHtml(product.name) + '" class="max-w-[90%] max-h-[90%] w-auto h-auto object-contain p-3 md:p-4" loading="lazy" decoding="async"></div></div></div>' +
      '<div class="p-3 sm:p-4 flex flex-col flex-1 gap-2"><span class="text-[10px] sm:text-[11px] text-[#0066CC] uppercase tracking-widest font-bold leading-none">' + psEscapeHtml(product.category || '') + '</span><h3 class="text-sm sm:text-base font-black text-[#003D7A] leading-tight line-clamp-2">' + psEscapeHtml(product.name || '') + '</h3><p class="text-xs sm:text-sm text-gray-600 leading-relaxed line-clamp-3 flex-1">' + psEscapeHtml(desc) + (desc.length >= 170 ? '...' : '') + '</p><span class="inline-flex items-center gap-1 text-[11px] font-bold text-[#0066CC] uppercase tracking-wide mt-1">Ver detalhes<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span></div>' +
    '</article>';
  }

  function psFilterButtonHtml(label, value, active) {
    var activeClass = 'bg-gradient-to-br from-[#003D7A] to-[#0066CC] text-white border-[#003D7A] shadow-lg';
    var normalClass = 'bg-white text-gray-600 border-gray-200 hover:border-[#0066CC]/40';
    return '<button type="button" data-category="' + psEscapeHtml(value) + '" class="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border transition-all ' + (active ? activeClass : normalClass) + '"><span>' + psEscapeHtml(label) + '</span></button>';
  }

  function psRenderCatalog(products, activeCategory) {
    var grid = document.getElementById('catalog-grid');
    var filters = document.getElementById('catalog-filters');
    if (!grid) return;
    activeCategory = activeCategory || 'Todas';

    var categories = psUnique(products.map(function (p) { return p.category || ''; })).filter(Boolean).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    if (filters) {
      filters.innerHTML = psFilterButtonHtml('Todas', 'Todas', activeCategory === 'Todas') + categories.map(function (cat) {
        return psFilterButtonHtml(cat, cat, activeCategory === cat);
      }).join('');
    }

    var visible = activeCategory === 'Todas' ? products : products.filter(function (p) { return p.category === activeCategory; });
    grid.innerHTML = visible.map(psCardHtml).join('');
  }

  function psInitCatalogFix() {
    var grid = document.getElementById('catalog-grid');
    var filters = document.getElementById('catalog-filters');
    if (!grid && !filters) return;
    if (document.body.dataset.psCatalogFix === '1') return;
    document.body.dataset.psCatalogFix = '1';

    psLoadProducts().then(function (products) {
      var active = 'Todas';
      psRenderCatalog(products, active);

      if (filters) {
        filters.addEventListener('click', function (event) {
          var btn = event.target.closest('button[data-category]');
          if (!btn) return;
          active = btn.getAttribute('data-category') || 'Todas';
          psRenderCatalog(products, active);
        });
      }

      if (grid) {
        grid.addEventListener('click', function (event) {
          var card = event.target.closest('article[data-slug]');
          if (!card) return;
          var slug = card.getAttribute('data-slug');
          var product = products.find(function (p) { return p.slug === slug; });
          psOpenProduct(product);
        });
        grid.addEventListener('keydown', function (event) {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          var card = event.target.closest('article[data-slug]');
          if (!card) return;
          event.preventDefault();
          var slug = card.getAttribute('data-slug');
          var product = products.find(function (p) { return p.slug === slug; });
          psOpenProduct(product);
        });
      }

      var params = new URLSearchParams(window.location.search);
      var requested = params.get('produto');
      if (requested) {
        var product = products.find(function (p) { return p.slug === requested; });
        if (product) setTimeout(function () { psOpenProduct(product); }, 80);
      }
    }).catch(function (err) {
      console.error('Não foi possível carregar os produtos.', err);
    });
  }

  function initProductFixes() {
    psInitHomeProductClick();
    psInitCatalogFix();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavActive();
    initMobileMenu();
    initHeaderScroll();
    initWhatsAppFloat();
    initProductFixes();
  });
})();
