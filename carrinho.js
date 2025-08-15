// Obter o carrinho do localStorage
// Zerar carrinho sempre que carregar o site
localStorage.removeItem('cart');
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Elementos do DOM
const cartList = document.getElementById('cart-list');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartShipping = document.getElementById('cart-shipping');
const cartTotal = document.getElementById('cart-total');

// Renderiza o carrinho
function renderCart() {
    cartList.innerHTML = '';
    let subtotal = 0;

    if (cart.length === 0) {
        cartList.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart fa-4x"></i>
                <p>Seu carrinho está vazio.</p>
                <a href="index.html" class="btn-primary">Voltar às Compras</a>
            </div>
        `;
        updateTotals(0);
        return;
    }

    cart.forEach((item, index) => {
        subtotal += item.price * item.qty;

        const div = document.createElement('div');
        div.classList.add('cart-item');
        div.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                <div class="cart-item-qty">
                    <button class="qty-minus"><i class="fas fa-minus"></i></button>
                    <span>${item.qty}</span>
                    <button class="qty-plus"><i class="fas fa-plus"></i></button>
                    <button class="qty-remove"><i class="fas fa-trash"></i></button>
                </div>
            </div>
            <div class="cart-item-total">
                <p>R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}</p>
            </div>
        `;

        // Aumentar quantidade
        div.querySelector('.qty-plus').addEventListener('click', () => {
            item.qty += 1;
            saveCart();
        });
        
        // Diminuir quantidade
        div.querySelector('.qty-minus').addEventListener('click', () => {
            if (item.qty > 1) {
                item.qty -= 1;
            } else {
                cart.splice(index, 1);
            }
            saveCart();
        });
        
        // Remover item
        div.querySelector('.qty-remove').addEventListener('click', () => {
            cart.splice(index, 1);
            saveCart();
        });

        cartList.appendChild(div);
    });

    updateTotals(subtotal);
}

// Atualiza os totais do carrinho
function updateTotals(subtotal) {
    // Calcular frete (grátis acima de R$ 200)
    const shipping = subtotal > 200 ? 0 : 15.90;
    const total = subtotal + shipping;
    
    // Atualizar os elementos na página
    cartSubtotal.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    cartShipping.textContent = shipping === 0 ? 'Grátis' : `R$ ${shipping.toFixed(2).replace('.', ',')}`;
    cartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// Salva e recarrega o carrinho
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

// Evento para finalizar compra
document.getElementById('finalizar-compra').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio. Adicione produtos antes de finalizar a compra.');
        return;
    }
    
    alert('Obrigado pela sua compra! Seu pedido foi finalizado com sucesso.');
    // Limpar o carrinho após a compra
    cart = [];
    saveCart();
    // Redirecionar para a página inicial após 2 segundos
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
});

// Inicializar a página
renderCart();
