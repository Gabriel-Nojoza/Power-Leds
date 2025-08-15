// ----------------------
// ELEMENTOS PRINCIPAIS
// ----------------------
// Zerar carrinho sempre que carregar o site
localStorage.removeItem('cart');
let cart = [];

try {
  const storedCart = JSON.parse(localStorage.getItem('cart'));
  if (Array.isArray(storedCart)) {
    cart = storedCart;
  }
} catch (e) {
  cart = [];
}

const menuButton = document.getElementById('menu-button');
const mobileMenu = document.getElementById('mobile-menu');
const cartButton = document.getElementById('cart-button');
const cartCount = document.getElementById('cart-count');
const miniCartOverlay = document.getElementById('mini-cart-overlay');
const miniCart = document.getElementById('mini-cart');
const closeMiniCartBtn = document.getElementById('close-mini-cart');
const miniCartItemsContainer = document.getElementById('mini-cart-items');
const miniCartTotal = document.getElementById('mini-cart-total');
const checkoutBtn = document.getElementById('mini-cart-checkout'); // DEFINIDO CORRETAMENTE

// ----------------------
// FUNÇÕES DO CARRINHO
// ----------------------
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalItems;
  cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
}

function renderCart() {
  miniCartItemsContainer.innerHTML = '';
  let total = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;

    const cartItem = document.createElement('div');
    cartItem.classList.add('mini-cart-item');
    cartItem.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div class="mini-cart-item-info">
        <strong>${item.name}</strong>
        <small>R$ ${item.price.toFixed(2).replace('.', ',')}</small>
        <div class="mini-cart-item-qty">
          <button class="qty-minus">-</button>
          <span>${item.qty}</span>
          <button class="qty-plus">+</button>
          <button class="qty-remove">x</button>
        </div>
      </div>
    `;

    cartItem.querySelector('.qty-minus').addEventListener('click', () => {
      if (item.qty > 1) {
        item.qty -= 1;
      } else {
        cart.splice(index, 1);
      }
      saveCart();
      renderCart();
      updateCartCount();
    });

    cartItem.querySelector('.qty-plus').addEventListener('click', () => {
      item.qty += 1;
      saveCart();
      renderCart();
      updateCartCount();
    });

    cartItem.querySelector('.qty-remove').addEventListener('click', () => {
      cart.splice(index, 1);
      saveCart();
      renderCart();
      updateCartCount();
    });

    miniCartItemsContainer.appendChild(cartItem);
  });

  miniCartTotal.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// ----------------------
// EVENTOS AO CARREGAR
// ----------------------
document.addEventListener('DOMContentLoaded', () => {
  // MENU MOBILE
  mobileMenu.style.display = 'none';
  menuButton.addEventListener('click', (e) => {
    e.stopPropagation();
    mobileMenu.style.display = mobileMenu.style.display === 'flex' ? 'none' : 'flex';
  });
  document.addEventListener('click', (e) => {
    if (mobileMenu.style.display === 'flex' && !mobileMenu.contains(e.target) && e.target !== menuButton) {
      mobileMenu.style.display = 'none';
    }
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => mobileMenu.style.display = 'none');
  });

  // CARRINHO
  if (cartButton) {
    cartButton.addEventListener('click', () => {
      miniCartOverlay.style.display = 'block';
      miniCart.classList.add('open');
      renderCart();
    });
  }
  if (closeMiniCartBtn) closeMiniCartBtn.addEventListener('click', closeMiniCart);
  if (miniCartOverlay) miniCartOverlay.addEventListener('click', closeMiniCart);

  function closeMiniCart() {
    miniCartOverlay.style.display = 'none';
    miniCart.classList.remove('open');
  }

  // ADICIONAR AO CARRINHO
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-add')) {
      const productCard = e.target.closest('.produto-card, .highlight-card');
      const name = productCard.querySelector('h3').textContent;
      const priceElement = productCard.querySelector('.preco, .current-price');
      const price = parseFloat(priceElement.textContent.replace('R$', '').replace(',', '.'));
      const image = productCard.querySelector('img').src;

      const existingProduct = cart.find(item => item.name === name);
      if (existingProduct) {
        existingProduct.qty += 1;
      } else {
        cart.push({ name, price, image, qty: 1 });
      }

      saveCart();
      updateCartCount();
      renderCart();
      miniCartOverlay.style.display = 'block';
      miniCart.classList.add('open');
    }
  });

  // ----------------------
  // FILTRO DE CATEGORIAS
  // ----------------------
  const filterButtons = document.querySelectorAll(".filter-buttons button");
  const products = document.querySelectorAll(".produto-card");
  const subFilters = document.getElementById('sub-filters');
  const subFilterButtons = subFilters ? subFilters.querySelectorAll("button") : [];

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      const filterValue = button.getAttribute("data-filter");

      if (filterValue === "interior") {
        if (subFilters) subFilters.style.display = "flex";
      } else {
        if (subFilters) subFilters.style.display = "none";
      }

      products.forEach(product => {
        const category = product.getAttribute("data-category");
        product.style.display = (filterValue === "all" || category === filterValue) ? "flex" : "none";
      });
    });
  });

  // ----------------------
  // FILTRO DE SUBCATEGORIAS
  // ----------------------
  subFilterButtons.forEach(button => {
    button.addEventListener("click", () => {
      subFilterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      const subValue = button.getAttribute("data-subfilter");

      products.forEach(product => {
        const subtype = product.getAttribute("data-subtype");
        const category = product.getAttribute("data-category");

        if (category === "interior" && (subValue === "all" || subtype === subValue)) {
          product.style.display = "flex";
        } else if (category !== "interior") {
          product.style.display = "none";
        } else {
          product.style.display = "none";
        }
      });
    });
  });

  // FINALIZAR PEDIDO NO WHATSAPP
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
      }

      let mensagem = "🛒 *Meu Pedido*%0A%0A";
      let total = 0;

      cart.forEach(item => {
        mensagem += `• ${item.name} - ${item.qty}x R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}%0A`;
        total += item.price * item.qty;
      });

      mensagem += `%0A📦 *Total:* R$ ${total.toFixed(2).replace('.', ',')}`;

      const numeroWhatsApp = "5585994049535";
      const url = `https://wa.me/${numeroWhatsApp}?text=${mensagem}`;
      window.open(url, '_blank');
    });
  }

  updateCartCount();
});
