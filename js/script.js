/* ================================================
   BOUTIQUE DELIMA - COMPLETE JAVASCRIPT
   All Features: Cart, Wishlist, Search, Filter, 
   Checkout, Dark/Light Mode, Product Details
   ================================================ */

// ============================================
// GLOBAL STATE MANAGEMENT
// ============================================

const AppState = {
    cart: JSON.parse(localStorage.getItem('boutiqueCart')) || [],
    wishlist: JSON.parse(localStorage.getItem('boutiqueWishlist')) || [],
    theme: localStorage.getItem('boutiqueTheme') || 'light',
    products: [],
    selectedProduct: null,
    selectedSize: 'L',
    selectedColor: 'black',
    selectedQuantity: 1
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    initializeTheme();
    loadProducts();
    initializeEventListeners();
    updateCartBadge();
    updateWishlistBadge();
    renderCart();
    renderWishlist();
    
    // Initialize Feather Icons
    feather.replace();
});

// ============================================
// APP INITIALIZATION
// ============================================

function initializeApp() {
    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Active nav link on scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop - 100) {
                current = section.getAttribute('id');
            }
        });

        document.querySelectorAll('.navbar-nav a').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === current) {
                link.classList.add('active');
            }
        });
    });
}

// ============================================
// THEME MANAGEMENT
// ============================================

function initializeTheme() {
    document.documentElement.setAttribute('data-theme', AppState.theme);
    const themeToggle = document.getElementById('themeToggle');
    
    themeToggle.addEventListener('click', toggleTheme);
}

function toggleTheme() {
    AppState.theme = AppState.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', AppState.theme);
    localStorage.setItem('boutiqueTheme', AppState.theme);
    
    // Re-initialize feather icons after theme change
    setTimeout(() => feather.replace(), 100);
    
    showToast(`Mode ${AppState.theme === 'dark' ? 'Gelap' : 'Terang'} diaktifkan`);
}

// ============================================
// PRODUCT MANAGEMENT
// ============================================

function loadProducts() {
    const productCards = document.querySelectorAll('.menu-card');
    AppState.products = [];
    
    productCards.forEach(card => {
        const product = {
            id: card.getAttribute('data-id'),
            name: card.getAttribute('data-name'),
            price: parseInt(card.getAttribute('data-price')),
            category: card.getAttribute('data-category'),
            image: card.querySelector('.menu-card-img').src,
            description: card.querySelector('.menu-card-desc').textContent,
            stock: card.querySelector('.card-stock').textContent,
            rating: card.querySelector('.card-rating span').textContent,
            element: card
        };
        AppState.products.push(product);
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

function initializeEventListeners() {
    // Hamburger Menu
    const hamburger = document.getElementById('hamburgerMenu');
    const navbarNav = document.getElementById('navbarNav');
    
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        navbarNav.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !navbarNav.contains(e.target)) {
            navbarNav.classList.remove('active');
        }
    });

    // Search
    document.getElementById('searchButton').addEventListener('click', openSearch);
    document.getElementById('closeSearch').addEventListener('click', closeSearch);
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Cart
    document.getElementById('cartButton').addEventListener('click', openCart);
    document.getElementById('closeCart').addEventListener('click', closeCart);
    document.getElementById('checkoutBtn').addEventListener('click', openCheckout);

    // Wishlist
    document.getElementById('wishlistButton').addEventListener('click', openWishlist);
    document.getElementById('closeWishlist').addEventListener('click', closeWishlist);

    // Product Cards
    document.querySelectorAll('.quick-view-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            openProductModal(productId);
        });
    });

    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.currentTarget.getAttribute('data-id');
            addToCart(productId);
        });
    });

    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = e.currentTarget.getAttribute('data-id');
            toggleWishlist(productId);
        });
    });

    // Product Modal
    document.getElementById('closeModal').addEventListener('click', closeProductModal);
    document.getElementById('modalAddCartBtn').addEventListener('click', addToCartFromModal);
    document.getElementById('modalWishlistBtn').addEventListener('click', toggleWishlistFromModal);
    document.getElementById('increaseQty').addEventListener('click', increaseQuantity);
    document.getElementById('decreaseQty').addEventListener('click', decreaseQuantity);

    // Size & Color Selection
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            AppState.selectedSize = e.target.getAttribute('data-size');
        });
    });

    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            AppState.selectedColor = e.target.getAttribute('data-color');
        });
    });

    // Checkout Modal
    document.getElementById('closeCheckoutModal').addEventListener('click', closeCheckoutModal);
    document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);

    // Contact Form
    document.getElementById('contactForm').addEventListener('submit', handleContactForm);

    // Filter & Sort
    document.getElementById('priceFilter').addEventListener('change', applyFilters);
    document.getElementById('sortFilter').addEventListener('change', applyFilters);

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });

    // Close search overlay
    document.getElementById('searchOverlay').addEventListener('click', (e) => {
        if (e.target.id === 'searchOverlay') {
            closeSearch();
        }
    });

    // Update wishlist button states
    updateWishlistButtonStates();
}

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

function openSearch() {
    document.getElementById('searchOverlay').classList.add('active');
    document.getElementById('searchInput').focus();
}

function closeSearch() {
    document.getElementById('searchOverlay').classList.remove('active');
    document.getElementById('searchInput').value = '';
    document.getElementById('searchResults').innerHTML = '';
}

function handleSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const resultsContainer = document.getElementById('searchResults');
    
    if (query.length === 0) {
        resultsContainer.innerHTML = '';
        return;
    }

    const results = AppState.products.filter(product => 
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
    );

    if (results.length === 0) {
        resultsContainer.innerHTML = `
            <div style="text-align: center; color: white; padding: 2rem;">
                <p>Tidak ada hasil untuk "${query}"</p>
            </div>
        `;
        return;
    }

    resultsContainer.innerHTML = results.map(product => `
        <div class="search-result-item" onclick="openProductModal('${product.id}'); closeSearch();">
            <img src="${product.image}" alt="${product.name}">
            <div class="search-result-info">
                <h4>${product.name}</h4>
                <p>IDR ${formatPrice(product.price)}</p>
            </div>
        </div>
    `).join('');
}

// ============================================
// CART FUNCTIONALITY
// ============================================

function openCart() {
    document.getElementById('cartSidebar').classList.add('active');
    renderCart();
}

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('active');
}

function addToCart(productId, size = 'L', color = 'black', quantity = 1) {
    const product = AppState.products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = AppState.cart.find(item => 
        item.id === productId && item.size === size && item.color === color
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        AppState.cart.push({
            ...product,
            size,
            color,
            quantity
        });
    }

    saveCart();
    updateCartBadge();
    renderCart();
    showToast(`${product.name} ditambahkan ke keranjang`);
    
    // Re-initialize feather icons
    setTimeout(() => feather.replace(), 100);
}

function addToCartFromModal() {
    if (!AppState.selectedProduct) return;
    
    addToCart(
        AppState.selectedProduct.id,
        AppState.selectedSize,
        AppState.selectedColor,
        AppState.selectedQuantity
    );
    
    closeProductModal();
}

function removeFromCart(index) {
    const item = AppState.cart[index];
    AppState.cart.splice(index, 1);
    saveCart();
    updateCartBadge();
    renderCart();
    showToast(`${item.name} dihapus dari keranjang`);
}

function updateCartQuantity(index, quantity) {
    if (quantity < 1) {
        removeFromCart(index);
        return;
    }
    
    AppState.cart[index].quantity = quantity;
    saveCart();
    renderCart();
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    if (AppState.cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i data-feather="shopping-cart"></i>
                <p>Keranjang Anda masih kosong</p>
                <small>Mulai belanja sekarang!</small>
            </div>
        `;
        checkoutBtn.disabled = true;
        document.getElementById('totalPrice').textContent = 'IDR 0';
        feather.replace();
        return;
    }

    checkoutBtn.disabled = false;
    
    cartItems.innerHTML = AppState.cart.map((item, index) => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">IDR ${formatPrice(item.price)}</p>
                <p class="cart-item-details">
                    Ukuran: ${item.size} | Warna: ${item.color}
                </p>
                <div class="cart-item-quantity">
                    <button class="qty-btn-small" onclick="updateCartQuantity(${index}, ${item.quantity - 1})">-</button>
                    <input type="number" value="${item.quantity}" readonly>
                    <button class="qty-btn-small" onclick="updateCartQuantity(${index}, ${item.quantity + 1})">+</button>
                </div>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart(${index})">
                <i data-feather="x"></i>
            </button>
        </div>
    `).join('');

    const total = calculateCartTotal();
    document.getElementById('totalPrice').textContent = `IDR ${formatPrice(total)}`;
    
    feather.replace();
}

function calculateCartTotal() {
    return AppState.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const count = AppState.cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? 'block' : 'none';
}

function saveCart() {
    localStorage.setItem('boutiqueCart', JSON.stringify(AppState.cart));
}

// ============================================
// WISHLIST FUNCTIONALITY
// ============================================

function openWishlist() {
    document.getElementById('wishlistSidebar').classList.add('active');
    renderWishlist();
}

function closeWishlist() {
    document.getElementById('wishlistSidebar').classList.remove('active');
}

function toggleWishlist(productId) {
    const product = AppState.products.find(p => p.id === productId);
    if (!product) return;

    const index = AppState.wishlist.findIndex(item => item.id === productId);
    
    if (index !== -1) {
        AppState.wishlist.splice(index, 1);
        showToast(`${product.name} dihapus dari favorit`);
    } else {
        AppState.wishlist.push(product);
        showToast(`${product.name} ditambahkan ke favorit`);
    }

    saveWishlist();
    updateWishlistBadge();
    updateWishlistButtonStates();
    renderWishlist();
}

function toggleWishlistFromModal() {
    if (!AppState.selectedProduct) return;
    toggleWishlist(AppState.selectedProduct.id);
    
    // Update modal wishlist button
    const modalWishlistBtn = document.getElementById('modalWishlistBtn');
    const isInWishlist = AppState.wishlist.some(item => item.id === AppState.selectedProduct.id);
    
    if (isInWishlist) {
        modalWishlistBtn.classList.add('active');
    } else {
        modalWishlistBtn.classList.remove('active');
    }
    
    feather.replace();
}

function renderWishlist() {
    const wishlistItems = document.getElementById('wishlistItems');
    
    if (AppState.wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <div class="empty-wishlist">
                <i data-feather="heart"></i>
                <p>Belum ada favorit</p>
                <small>Tambahkan produk favorit Anda!</small>
            </div>
        `;
        feather.replace();
        return;
    }

    wishlistItems.innerHTML = AppState.wishlist.map((item, index) => `
        <div class="wishlist-item">
            <img src="${item.image}" alt="${item.name}" onclick="openProductModal('${item.id}'); closeWishlist();" style="cursor: pointer;">
            <div class="wishlist-item-info">
                <h4>${item.name}</h4>
                <p class="wishlist-item-price">IDR ${formatPrice(item.price)}</p>
                <button class="add-to-cart-btn" onclick="addToCart('${item.id}')" style="margin-top: 0.5rem; padding: 0.5rem 1rem; font-size: 0.85rem;">
                    <i data-feather="shopping-cart"></i>
                    Tambah ke Keranjang
                </button>
            </div>
            <button class="remove-item-btn" onclick="toggleWishlist('${item.id}')">
                <i data-feather="x"></i>
            </button>
        </div>
    `).join('');

    feather.replace();
}

function updateWishlistBadge() {
    const badge = document.getElementById('wishlistBadge');
    const count = AppState.wishlist.length;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'block' : 'none';
}

function updateWishlistButtonStates() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const productId = btn.getAttribute('data-id');
        const isInWishlist = AppState.wishlist.some(item => item.id === productId);
        
        if (isInWishlist) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function saveWishlist() {
    localStorage.setItem('boutiqueWishlist', JSON.stringify(AppState.wishlist));
}

// ============================================
// PRODUCT MODAL
// ============================================

function openProductModal(productId) {
    const product = AppState.products.find(p => p.id === productId);
    if (!product) return;

    AppState.selectedProduct = product;
    AppState.selectedQuantity = 1;
    AppState.selectedSize = 'L';
    AppState.selectedColor = 'black';

    // Populate modal
    document.getElementById('modalImage').src = product.image;
    document.getElementById('modalTitle').textContent = product.name;
    document.getElementById('modalPrice').textContent = `IDR ${formatPrice(product.price)}`;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalStock').textContent = product.stock;
    document.getElementById('modalCategory').textContent = product.category;
    document.getElementById('modalQuantity').value = 1;

    // Set rating
    const ratingHTML = product.rating;
    document.getElementById('modalRating').innerHTML = document.querySelector(`[data-id="${productId}"] .card-rating`).innerHTML;

    // Reset selections
    document.querySelectorAll('.size-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.size-btn[data-size="L"]').classList.add('active');
    
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.color-btn[data-color="black"]').classList.add('active');

    // Update wishlist button
    const modalWishlistBtn = document.getElementById('modalWishlistBtn');
    const isInWishlist = AppState.wishlist.some(item => item.id === productId);
    
    if (isInWishlist) {
        modalWishlistBtn.classList.add('active');
    } else {
        modalWishlistBtn.classList.remove('active');
    }

    document.getElementById('productModal').classList.add('active');
    feather.replace();
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
    AppState.selectedProduct = null;
}

function increaseQuantity() {
    const input = document.getElementById('modalQuantity');
    const max = parseInt(input.max) || 10;
    if (AppState.selectedQuantity < max) {
        AppState.selectedQuantity++;
        input.value = AppState.selectedQuantity;
    }
}

function decreaseQuantity() {
    const input = document.getElementById('modalQuantity');
    if (AppState.selectedQuantity > 1) {
        AppState.selectedQuantity--;
        input.value = AppState.selectedQuantity;
    }
}

// ============================================
// CHECKOUT FUNCTIONALITY
// ============================================

function openCheckout() {
    if (AppState.cart.length === 0) return;

    // Render order items
    const checkoutOrderItems = document.getElementById('checkoutOrderItems');
    checkoutOrderItems.innerHTML = AppState.cart.map(item => `
        <div class="order-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="order-item-info">
                <h4>${item.name}</h4>
                <p>Ukuran: ${item.size} | Warna: ${item.color}</p>
                <p>Jumlah: ${item.quantity}x</p>
            </div>
            <div class="order-item-price">IDR ${formatPrice(item.price * item.quantity)}</div>
        </div>
    `).join('');

    // Calculate totals
    const subtotal = calculateCartTotal();
    const shipping = 25000;
    const total = subtotal + shipping;

    document.getElementById('checkoutSubtotal').textContent = `IDR ${formatPrice(subtotal)}`;
    document.getElementById('checkoutShipping').textContent = `IDR ${formatPrice(shipping)}`;
    document.getElementById('checkoutTotal').textContent = `IDR ${formatPrice(total)}`;

    closeCart();
    document.getElementById('checkoutModal').classList.add('active');
    feather.replace();
}

function closeCheckoutModal() {
    document.getElementById('checkoutModal').classList.remove('active');
    document.getElementById('checkoutForm').reset();
}

function placeOrder(e) {
    e.preventDefault();
    
    // Validate form
    const form = document.getElementById('checkoutForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    // Get form data
    const formData = {
        name: document.getElementById('checkoutName').value,
        email: document.getElementById('checkoutEmail').value,
        phone: document.getElementById('checkoutPhone').value,
        address: document.getElementById('checkoutAddress').value,
        city: document.getElementById('checkoutCity').value,
        postal: document.getElementById('checkoutPostal').value,
        payment: document.getElementById('checkoutPayment').value,
        notes: document.getElementById('checkoutNotes').value,
        items: AppState.cart,
        subtotal: calculateCartTotal(),
        shipping: 25000,
        total: calculateCartTotal() + 25000,
        orderId: generateOrderId(),
        date: new Date().toISOString()
    };

    // Save order to localStorage
    const orders = JSON.parse(localStorage.getItem('boutiqueOrders')) || [];
    orders.push(formData);
    localStorage.setItem('boutiqueOrders', JSON.stringify(orders));

    // Clear cart
    AppState.cart = [];
    saveCart();
    updateCartBadge();
    renderCart();

    // Close modal
    closeCheckoutModal();

    // Show success message
    showToast(`Pesanan berhasil! Order ID: ${formData.orderId}`, 5000);

    // Optionally show order confirmation
    setTimeout(() => {
        alert(`✅ PESANAN BERHASIL!\n\nOrder ID: ${formData.orderId}\nTotal: IDR ${formatPrice(formData.total)}\n\nTerima kasih telah berbelanja di Boutique Delima!\nKami akan menghubungi Anda segera untuk konfirmasi pesanan.`);
    }, 500);
}

function generateOrderId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `BD${timestamp}${random}`;
}

// ============================================
// FILTER & SORT FUNCTIONALITY
// ============================================

function applyFilters() {
    const priceFilter = document.getElementById('priceFilter').value;
    const sortFilter = document.getElementById('sortFilter').value;
    
    let filteredProducts = [...AppState.products];

    // Apply price filter
    if (priceFilter !== 'all') {
        const [min, max] = priceFilter.split('-').map(Number);
        filteredProducts = filteredProducts.filter(p => p.price >= min && p.price <= max);
    }

    // Apply sort
    switch(sortFilter) {
        case 'name-asc':
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
            break;
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
    }

    // Reorder DOM elements
    const menuRow = document.getElementById('menuRow');
    const fragment = document.createDocumentFragment();
    
    filteredProducts.forEach(product => {
        if (priceFilter === 'all' || 
            (product.price >= parseInt(priceFilter.split('-')[0]) && 
             product.price <= parseInt(priceFilter.split('-')[1]))) {
            fragment.appendChild(product.element);
        }
    });

    // Hide/show products based on filter
    AppState.products.forEach(product => {
        const shouldShow = filteredProducts.includes(product);
        product.element.style.display = shouldShow ? 'block' : 'none';
    });

    // Reorder visible products
    menuRow.innerHTML = '';
    menuRow.appendChild(fragment);
    
    feather.replace();
}

// ============================================
// CONTACT FORM
// ============================================

function handleContactForm(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const phone = document.getElementById('contactPhone').value;
    const message = document.getElementById('contactMessage').value;

    // Save to localStorage
    const messages = JSON.parse(localStorage.getItem('boutiqueMessages')) || [];
    messages.push({
        name,
        email,
        phone,
        message,
        date: new Date().toISOString()
    });
    localStorage.setItem('boutiqueMessages', JSON.stringify(messages));

    // Reset form
    e.target.reset();

    // Show success message
    showToast('Pesan Anda berhasil dikirim! Kami akan segera menghubungi Anda.');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    const toastMessage = toast.querySelector('.toast-message');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    feather.replace();
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// ============================================
// WINDOW FUNCTIONS (for inline onclick)
// ============================================

window.openProductModal = openProductModal;
window.closeSearch = closeSearch;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateCartQuantity = updateCartQuantity;
window.toggleWishlist = toggleWishlist;
