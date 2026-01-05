window.addEventListener('DOMContentLoaded', () => {
    const intro = document.getElementById('intro');
    
    // Simula o tempo de "carregamento" de um whiskey envelhecido
    setTimeout(() => {
        intro.classList.add('intro-hidden');
        // Permitir scroll após a animação
        document.body.style.overflow = 'visible';
    }, 3500);
});

// Efeito de movimento leve na imagem de fundo (Parallax)
document.addEventListener('mousemove', (e) => {
    const amount = 20;
    const x = (e.clientX / window.innerWidth - 0.5) * amount;
    const y = (e.clientY / window.innerHeight - 0.5) * amount;
    document.querySelector('.hero').style.backgroundPosition = `calc(50% + ${x}px) calc(50% + ${y}px)`;
});
window.addEventListener('DOMContentLoaded', () => {
    const intro = document.getElementById('intro');
    
    setTimeout(() => {
        intro.classList.add('intro-hidden');
        document.body.style.overflow = 'visible';
    }, 3500);

    // Conectar o botão de reserva do HTML à função
    const btnReserva = document.querySelector('.btn-vintage');
    btnReserva.addEventListener('click', toggleReservation);
});

function toggleReservation() {
    const modal = document.getElementById('reservationModal');
    modal.classList.toggle('active');
    
    // Trava o scroll quando o modal está aberto
    if(modal.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = 'visible';
    }
}

// Adicione isso dentro do window.addEventListener('DOMContentLoaded', ...)

const btnEntrar = document.querySelector('.btn-minimal');
btnEntrar.addEventListener('click', () => {
    // Esconde a Hero e mostra o Interior
    document.querySelector('.hero').style.opacity = '0';
    setTimeout(() => {
        document.querySelector('.hero').style.display = 'none';
        document.getElementById('pubContent').classList.add('active');
    }, 500); // Meio segundo de fade-out antes de entrar no pub
});

let cart = [];
const cartOverlay = document.getElementById('deliveryCart');

function toggleCart() {
    cartOverlay.classList.toggle('active');
}

// Função para adicionar ao pedido (Simulada)
function addToOrder(name, price) {
    cart.push({ name, price });
    updateCart();
    
    // Abre o carrinho automaticamente na primeira adição
    if(cart.length === 1) toggleCart();
}

function updateCart() {
    const itemsContainer = document.getElementById('cartItems');
    const totalDisplay = document.getElementById('cartTotal');
    const countDisplay = document.querySelector('.cart-count');
    
    itemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        itemsContainer.innerHTML += `
            <div class="cart-item">
                <div class="item-info">
                    <span class="item-name">${item.name}</span>
                    <span class="item-price">$ ${item.price.toFixed(2)}</span>
                </div>
                <button class="remove-btn" onclick="removeFromOrder(${index})" title="Remover item">
                    <i class="fas fa-trash-alt"></i> ✕
                </button>
            </div>
        `;
    });

    totalDisplay.innerText = `$ ${total.toFixed(2)}`;
    countDisplay.innerText = cart.length;
    
    if(cart.length === 0) {
        itemsContainer.innerHTML = '<p class="empty-msg">Sua ordem de despacho está vazia...</p>';
    }
}

// Nova função para remover itens
function removeFromOrder(index) {
    cart.splice(index, 1); // Remove o item do array pelo índice
    updateCart(); // Atualiza a interface
}

function openCheckout() {
    if(cart.length === 0) return alert("Seu carrinho está vazio!");
    
    document.getElementById('checkoutOverlay').classList.add('active');
    
    // Calcula o resumo final
    let subtotal = cart.reduce((acc, item) => acc + item.price, 0);
    let taxa = 15.00; // Taxa de entrega fixa
    
    document.getElementById('billSubtotal').innerText = `$ ${subtotal.toFixed(2)}`;
    document.getElementById('billTotal').innerText = `$ ${(subtotal + taxa).toFixed(2)}`;
}

function closeCheckout() {
    document.getElementById('checkoutOverlay').classList.remove('active');
}

// FUNÇÃO DE GPS (GEOLOCALIZAÇÃO)
function getGPSLocation() {
    const status = document.getElementById('locationStatus');
    const addressInput = document.getElementById('custAddress');
    
    if (!navigator.geolocation) {
        status.innerText = "GPS não suportado pelo seu navegador.";
        return;
    }

    status.innerText = "Localizando...";

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            // Aqui usamos uma API reversa simples ou apenas indicamos as coordenadas
            addressInput.value = `Lat: ${latitude.toFixed(4)}, Long: ${longitude.toFixed(4)} (Localização via GPS)`;
            status.innerText = "Localização capturada com sucesso!";
            status.style.color = "green";
        },
        () => {
            status.innerText = "Não foi possível obter sua localização.";
            status.style.color = "red";
        }
    );
}

// Altere o botão "Confirmar e Enviar Pedido" para chamar esta função:
function sendOrderWhatsApp() {
    // Validação básica de segurança
    const nome = document.getElementById('custName').value;
    const endereco = document.getElementById('custAddress').value;
    
    if(!nome || !endereco) {
        alert("Por favor, preencha os dados de identificação e entrega.");
        return;
    }

    // Fecha o checkout e abre o pagamento
    document.getElementById('checkoutOverlay').style.display = 'none';
    document.getElementById('paymentOverlay').style.display = 'flex';
}

// --- CONTROLE DE PAGAMENTO ---

function mostrarOpcaoPix() {
    document.getElementById('pixArea').style.display = 'block';
}

function copiarPix() {
    const chave = document.getElementById('pixKey').innerText;
    navigator.clipboard.writeText(chave).then(() => {
        const btn = document.getElementById('btnCopy');
        btn.innerText = "✓ Chave Copiada!";
        btn.style.color = "#00ff00";

        // REGRA DOS 5 SEGUNDOS
        setTimeout(() => {
            exibirStatusFinal(true); // Modo PIX
        }, 5000);
    }).catch(err => {
        // Caso o navegador bloqueie o clipboard, avança mesmo assim
        setTimeout(() => exibirStatusFinal(true), 5000);
    });
}

function processarDinheiro() {
    exibirStatusFinal(false); // Modo Dinheiro
}

function exibirStatusFinal(foiPix) {
    // Esconde os outros modais
    if(document.getElementById('paymentOverlay')) document.getElementById('paymentOverlay').style.display = 'none';
    if(document.getElementById('checkoutOverlay')) document.getElementById('checkoutOverlay').style.display = 'none';
    
    const statusOverlay = document.getElementById('statusOverlay');
    const container = document.getElementById('statusMessages');
    
    statusOverlay.style.display = 'flex';
    container.innerHTML = ""; // Limpa o que houver dentro

    // Define a lista de frases
    let frases = [];
    if (foiPix) {
        frases = [
            "✓ Seu pagamento foi confirmado",
            "Seu pedido está sendo preparado pelo chef",
            "Tempo de preparo estimado: 30 a 45 minutos"
        ];
    } else {
        frases = [
            "Seu pedido está sendo preparado pelo chef",
            "Tempo de preparo estimado: 30 a 45 minutos"
        ];
    }

    // Função interna para mostrar uma frase por vez
    frases.forEach((texto, i) => {
        setTimeout(() => {
            const p = document.createElement("p");
            p.innerText = texto;
            p.style.color = "#b89150"; // Cor dourada para garantir que apareça
            p.style.fontFamily = "'Cormorant Garamond', serif";
            p.style.fontSize = "1.4rem";
            p.style.margin = "20px 0";
            p.style.fontWeight = "bold";
            container.appendChild(p);

            // Se for a última frase, cria o botão de fechar
            if (i === frases.length - 1) {
                const btn = document.createElement("button");
                btn.innerText = "ENTENDIDO";
                btn.className = "btn-vintage"; // Usa sua classe de estilo
                btn.style.marginTop = "30px";
                btn.onclick = () => {
                    statusOverlay.style.display = 'none';
                    window.location.reload(); // Limpa tudo para o próximo
                };
                container.appendChild(btn);
            }
        }, i * 1500); // Aparece uma nova frase a cada 1.5 segundos
    });
}

function processarDinheiro() {
    exibirStatusFinal(false); // Modo Dinheiro
}

// --- SEQUÊNCIA DE MENSAGENS PROFISSIONAIS ---

function exibirStatusFinal(foiPix) {
    // Esconde os modais de checkout e pagamento
    if(document.getElementById('paymentOverlay')) document.getElementById('paymentOverlay').style.display = 'none';
    if(document.getElementById('checkoutOverlay')) document.getElementById('checkoutOverlay').style.display = 'none';
    
    const statusOverlay = document.getElementById('statusOverlay');
    const container = document.getElementById('statusMessages');
    
    statusOverlay.style.display = 'flex';
    container.innerHTML = ""; 

    let mensagens = [];
    if (foiPix) {
        mensagens = [
            "✓ Seu pagamento foi confirmado",
            "Seu pedido está sendo preparado pelo chef",
            "Tempo de preparo estimado: 30 a 45 minutos"
        ];
    } else {
        mensagens = [
            "Seu pedido está sendo preparado pelo chef",
            "Tempo de preparo estimado: 30 a 45 minutos"
        ];
    }

    mensagens.forEach((texto, i) => {
        setTimeout(() => {
            const p = document.createElement("p");
            p.innerText = texto;
            p.style.cssText = `
                color: #d9d0c1;
                font-family: 'Cormorant Garamond', serif;
                font-size: 1.3rem;
                margin-bottom: 20px;
                opacity: 0;
                transition: opacity 1s ease-in-out;
            `;
            container.appendChild(p);
            
            setTimeout(() => { p.style.opacity = "1"; }, 100);

            // Quando chegar na última mensagem, mostra o botão para ver o comprovante
            if (i === mensagens.length - 1) {
                setTimeout(() => {
                    const btn = document.createElement("button");
                    btn.className = "btn-vintage";
                    btn.innerText = "VER COMPROVANTE";
                    btn.style.marginTop = "20px";
                    btn.onclick = () => gerarComprovante(foiPix);
                    container.appendChild(btn);
                }, 1500);
            }
        }, i * 2000); 
    });
}

function gerarComprovante(foiPix) {
    document.getElementById('statusOverlay').style.display = 'none';
    const receiptOverlay = document.getElementById('receiptOverlay');
    const details = document.getElementById('receiptDetails');
    
    // Coleta dos dados
    const nome = document.getElementById('custName').value || "Cliente Anônimo";
    const total = document.getElementById('billTotal').innerText || "$ 0.00";
    const endereco = document.getElementById('custAddress').value || "Não informado";
    const data = new Date().toLocaleString('pt-BR');
    const pagamento = foiPix ? "PIX" : "Dinheiro";
    const idPedido = "ORD-" + Math.floor(Math.random() * 9000 + 1000);

    // --- PARTE ESSENCIAL: SALVAR NO BANCO DE DADOS ---
    const novoPedido = {
        id: idPedido,
        cliente: nome,
        total: total,
        pagamento: pagamento,
        endereco: endereco,
        data: data
    };

    // Puxa a lista atual, adiciona o novo e salva de volta
    let listaPedidos = JSON.parse(localStorage.getItem('heritage_orders')) || [];
    listaPedidos.unshift(novoPedido);
    localStorage.setItem('heritage_orders', JSON.stringify(listaPedidos));
    // ------------------------------------------------

    // Preenche o recibo visual
    details.innerHTML = `
        <p><strong>ORDEM:</strong> ${idPedido}</p>
        <p><strong>DATA:</strong> ${data}</p>
        <p><strong>DESTINATÁRIO:</strong> ${nome}</p>
        <p><strong>PAGAMENTO:</strong> ${pagamento}</p>
        <div style="border-top: 1px dashed #2b1b12; margin: 10px 0; padding-top: 10px;">
            <p><strong>STATUS:</strong> EM PREPARAÇÃO</p>
        </div>
    `;
    
    document.getElementById('receiptTotal').innerText = total;
    receiptOverlay.style.display = 'flex';
}

function resetSystemForNewOrder() {
    // 1. Fecha o recibo
    document.getElementById('receiptOverlay').style.display = 'none';
    
    // 2. LIMPEZA DO CARRINHO (Importante para o segundo pedido funcionar)
    // Se você usa uma variável chamada 'cart', esvazie-a:
    if (typeof cart !== 'undefined') { cart = []; }
    
    // 3. Limpa os campos de texto do formulário
    const campos = ['custName', 'custPhone', 'custAddress'];
    campos.forEach(id => {
        if(document.getElementById(id)) document.getElementById(id).value = "";
    });

    // 4. Atualiza a interface do carrinho para ficar vazio
    // Se você tiver uma função updateCartUI, chame-a. Se não, limpamos no braço:
    const cartItems = document.getElementById('cartItems');
    if(cartItems) cartItems.innerHTML = '<p class="empty-msg">Sua ordem de despacho está vazia...</p>';
    
    const cartTotal = document.getElementById('cartTotal');
    const billSubtotal = document.getElementById('billSubtotal');
    const billTotal = document.getElementById('billTotal');
    
    if(cartTotal) cartTotal.innerText = "$ 0.00";
    if(billSubtotal) billSubtotal.innerText = "$ 0.00";
    if(billTotal) billTotal.innerText = "$ 0.00";

    // 5. Destrava o scroll da tela
    document.body.style.overflow = 'auto';
    
    alert("Sistema pronto para um novo despacho.");
}

function criarBotaoFinalizar() {
    const container = document.getElementById('statusMessages');
    const btn = document.createElement("button");
    btn.className = "btn-vintage";
    btn.innerText = "Concluir";
    btn.style.marginTop = "20px";
    btn.onclick = () => {
        document.getElementById('statusOverlay').style.display = 'none';
        // Opcional: recarregar a página para limpar o carrinho
        // window.location.reload(); 
    };
    container.appendChild(btn);
}

function openMemberCard() {
    document.getElementById('memberOverlay').classList.add('active');
}

function closeMemberCard() {
    document.getElementById('memberOverlay').classList.remove('active');
}

// Fecha ao clicar fora do cartão
window.onclick = function(event) {
    let overlay = document.getElementById('memberOverlay');
    if (event.target == overlay) {
        closeMemberCard();
    }
}

function openRegistration() {
    document.getElementById('registrationOverlay').classList.add('active');
    document.body.style.overflow = 'hidden'; // Impede o scroll do site ao abrir
}

function closeRegistration() {
    document.getElementById('registrationOverlay').classList.remove('active');
    document.body.style.overflow = 'auto'; // Devolve o scroll
}

function handleRegistration(event) {
    event.preventDefault();
    alert("Application received. Welcome to the society!");
    closeRegistration();
}

function preencherDados() {
    // Captura os valores dos campos
    const nome = document.getElementById('campo-nome').value;
    const data = document.getElementById('campo-data').value;
    const hora = document.getElementById('campo-hora').value;
    const pessoas = document.getElementById('campo-pessoas').value;
    const idReserva = Math.floor(Math.random() * 9000) + 1000;

    // Se o nome estiver vazio, avisa (opcional)
    if(nome === "") return; // Segurança básica

    // Coloca os valores no ticket
    document.getElementById('display-nome').innerText = nome;
    document.getElementById('display-data').innerText = data;
    document.getElementById('display-hora').innerText = hora;
    document.getElementById('display-pessoas').innerText = pessoas + " Pessoa(s)";
    document.getElementById('display-id').innerText = idReserva;

    // 3. SALVAR PARA O MODERADOR (LocalStorage)
    const novaReserva = {
        id: idReserva,
        cliente: nome,
        data: data,
        hora: hora,
        pax: pessoas,
        dataRegistro: new Date().toLocaleString()
    };

    // Pega a lista atual ou cria uma nova se estiver vazia
    let listaReservas = JSON.parse(localStorage.getItem('reservas_heritage')) || [];
    
    // Adiciona a nova reserva no topo da lista
    listaReservas.unshift(novaReserva);
    
    // Salva de volta no navegador
    localStorage.setItem('reservas_heritage', JSON.stringify(listaReservas));
    
    console.log("Reserva salva para o moderador!");
}




// --- FUNÇÃO MESTRE: ABRE O PAINEL E CARREGA TUDO ---
function abrirPainelAdmin() {
    console.log("Acessando arquivos centrais do Heritage..."); 
    const painel = document.getElementById('adminPanel');
    
    if (!painel) {
        console.error("Erro: Elemento adminPanel não encontrado no HTML.");
        return;
    }

    // 1. CARREGAR E RENDERIZAR RESERVAS (Com número de pessoas)
    const reservas = JSON.parse(localStorage.getItem('reservas_heritage')) || [];
    const tabRes = document.getElementById('tabelaReservas');
    if (tabRes) {
        tabRes.innerHTML = reservas.length > 0 ? reservas.map((res, i) => `
            <tr style="border-bottom: 1px solid rgba(184, 145, 80, 0.1);">
                <td style="padding: 12px;">#${res.id}</td>
                <td>${res.cliente}</td>
                <td>${res.data} - ${res.hora}</td>
                <td>${res.pax || res.pessoas || '-'} Pax</td>
                <td><button onclick="deletarItem('reservas_heritage', ${i})" style="color:#ff4444; background:none; border:none; cursor:pointer;">[X]</button></td>
            </tr>
        `).join('') : '<tr><td colspan="5" style="padding:20px; opacity:0.5; text-align:center;">Nenhuma reserva encontrada.</td></tr>';
    }

    // 2. CARREGAR E RENDERIZAR MEMBROS
    const membros = JSON.parse(localStorage.getItem('heritage_members')) || [];
    const tabMem = document.getElementById('tabelaMembros');
    if (tabMem) {
        tabMem.innerHTML = membros.length > 0 ? membros.map((m, i) => `
            <tr style="border-bottom: 1px solid rgba(184, 145, 80, 0.1);">
                <td style="padding: 12px;">${m.id}</td>
                <td>${m.nome}</td>
                <td>${m.email}</td>
                <td><button onclick="deletarItem('heritage_members', ${i})" style="color:#ff4444; background:none; border:none; cursor:pointer;">[X]</button></td>
            </tr>
        `).join('') : '<tr><td colspan="4" style="padding:20px; opacity:0.5; text-align:center;">Nenhum membro registrado.</td></tr>';
    }

    // 3. CARREGAR E RENDERIZAR PEDIDOS (heritage_orders)
    const pedidos = JSON.parse(localStorage.getItem('heritage_orders')) || [];
    const tabPed = document.getElementById('tabelaPedidos');
    if (tabPed) {
        tabPed.innerHTML = pedidos.length > 0 ? pedidos.map((p, i) => `
            <tr style="border-bottom: 1px solid rgba(184, 145, 80, 0.1);">
                <td style="padding: 12px;">${p.id || 'ORD'}</td>
                <td>${p.cliente}</td>
                <td style="color: #b89150; font-weight: bold;">${p.total}</td>
                <td>${p.pagamento}</td>
                <td><button onclick="deletarItem('heritage_orders', ${i})" style="color:#ff4444; background:none; border:none; cursor:pointer;">[X]</button></td>
            </tr>
        `).join('') : '<tr><td colspan="5" style="padding:20px; opacity:0.5; text-align:center;">Nenhum pedido realizado.</td></tr>';
    }

    // 4. EXIBIÇÃO DO PAINEL
    painel.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Trava o scroll da página de fundo
}

// --- FUNÇÃO PARA FECHAR ---
function fecharPainelAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// --- FUNÇÃO ÚNICA PARA DELETAR (QUALQUER LISTA) ---
function deletarItem(chave, index) {
    if (confirm("Deseja apagar permanentemente este registro dos arquivos?")) {
        let dados = JSON.parse(localStorage.getItem(chave));
        dados.splice(index, 1);
        localStorage.setItem(chave, JSON.stringify(dados));
        abrirPainelAdmin(); // Recarrega a tela para atualizar a tabela
    }
}

function fecharPainelAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
}

function deletarReserva(index) {
    let reservas = JSON.parse(localStorage.getItem('reservas_heritage'));
    if (confirm("Deseja remover este registro permanentemente?")) {
        reservas.splice(index, 1);
        localStorage.setItem('reservas_heritage', JSON.stringify(reservas));
        abrirPainelAdmin(); // Atualiza a lista
    }
}

function handleRegistration(event) {
    event.preventDefault(); // Impede o reload da página

    const nome = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const dataNasc = document.getElementById('reg-date').value;
    const interesse = document.getElementById('reg-interest').value;
    
    // Expressão regular para validar email (formato: texto@texto.texto)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // 1. Validação de Email
    if (!emailRegex.test(email)) {
        document.getElementById('email-error').style.display = "block";
        return;
    }
    // 1. CRIAR O OBJETO DO NOVO MEMBRO
    const novoMembro = {
        id: "MBR-" + Math.floor(Math.random() * 8999 + 1000),
        nome: nome,
        email: email,
        nascimento: dataNasc,
        interesse: interesse,
        dataRegistro: new Date().toLocaleDateString()
    };

    // 2. SALVAR NO "BANCO DE DADOS" (LocalStorage)
    let listaMembros = JSON.parse(localStorage.getItem('heritage_members')) || [];
    listaMembros.unshift(novoMembro); // Adiciona no início da lista
    localStorage.setItem('heritage_members', JSON.stringify(listaMembros));

    // 3. MOSTRAR SUCESSO NA TELA
    const firstName = nome.split(' ')[0];
    document.getElementById('welcome-name').innerText = firstName;
    document.getElementById('registrationOverlay').style.display = 'none';
    document.getElementById('successOverlay').style.display = 'flex';

    console.log("Novo membro registrado no sistema!");
}

function closeSuccess() {
    document.getElementById('successOverlay').style.display = 'none';
    document.body.style.overflow = 'auto'; // Devolve o scroll do site
}

// Função para abrir o registro (caso não tenha)
function openRegistration() {
    document.getElementById('registrationOverlay').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeRegistration() {
    document.getElementById('registrationOverlay').style.display = 'none';
    document.body.style.overflow = 'auto';
}

function fecharPainelAdmin() {
    document.getElementById('adminPanel').style.display = 'none';
}

// Função genérica para deletar itens do banco de dados
function deletarItem(chave, index) {
    if (confirm("Tem certeza que deseja remover este registro permanentemente dos arquivos?")) {
        let dados = JSON.parse(localStorage.getItem(chave));
        dados.splice(index, 1);
        localStorage.setItem(chave, JSON.stringify(dados));
        abrirPainelAdmin(); // Recarrega o painel
    }
}