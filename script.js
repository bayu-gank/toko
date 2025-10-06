// Event listener ini memastikan kode JavaScript baru berjalan setelah seluruh elemen HTML dimuat.
document.addEventListener('DOMContentLoaded', () => {
    // --- Elemen DOM ---
    const productGrid = document.getElementById('product-grid');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const cartCount = document.getElementById('cart-count');
    const cartButton = document.getElementById('cart-button');
   
    // Elemen Modal
    const modal = document.getElementById('productModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImage = document.getElementById('modal-image');
    const modalCategory = document.getElementById('modal-category');
    const modalProductName = document.getElementById('modal-product-name');
    const modalPrice = document.getElementById('modal-price');
    const modalDescription = document.getElementById('modal-description');
    const modalAddToCartBtn = document.getElementById('modal-add-to-cart');
    const toastContainer = document.getElementById('toast-container');

    // Elemen Keranjang
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartItems = document.getElementById('cart-items');
    const cartSummary = document.getElementById('cart-summary');
    const checkoutBtn = document.getElementById('checkout-btn');


    // --- State ---
    let products = [];
    let cart = [];
    const API_URL = 'https://fakestoreapi.com/products';
    
    // !!! GANTI DENGAN NOMOR WHATSAPP TOKO ANDA !!!
    // Format: 62 + nomor hp tanpa angka 0 di depannya. Contoh: 08123456789 menjadi 628123456789
    const STORE_WHATSAPP_NUMBER = '6281231640441'; 


    // --- Functions ---

    /**
     * Mengambil produk dari Fake Store API
     */
    async function fetchProducts() {
        loader.style.display = 'block';
        productGrid.innerHTML = '';
        errorMessage.classList.add('hidden');
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            products = await response.json();
            displayProducts(products);
        } catch (error) {
            console.error("Gagal mengambil produk:", error);
            errorMessage.classList.remove('hidden');
        } finally {
            loader.style.display = 'none';
        }
    }

    /**
     * Menampilkan produk di dalam grid
     * @param {Array} productsToDisplay - Array objek produk
     */
    function displayProducts(productsToDisplay) {
        productGrid.innerHTML = ''; // Bersihkan produk sebelumnya
        productsToDisplay.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card bg-white rounded-lg shadow-sm overflow-hidden flex flex-col cursor-pointer';
            productCard.dataset.productId = product.id;

            productCard.innerHTML = `
                <div class="p-4 bg-white h-48 flex items-center justify-center">
                    <img src="${product.image}" alt="${product.title}" class="max-h-full max-w-full object-contain">
                </div>
                <div class="p-4 border-t border-gray-200 flex flex-col flex-grow">
                    <span class="text-xs text-gray-500 capitalize">${product.category}</span>
                    <h3 class="text-md font-semibold text-gray-800 mt-1 flex-grow">${product.title.substring(0, 40)}...</h3>
                    <div class="mt-4 flex justify-between items-center">
                        <p class="text-lg font-bold text-blue-600">Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}</p>
                        <button class="add-to-cart-btn bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-full w-9 h-9 flex items-center justify-center transition-colors" data-product-id="${product.id}">
                            <i class="fas fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            productGrid.appendChild(productCard);
        });
    }
   
    /**
     * Menampilkan modal detail produk
     * @param {number} productId - ID produk yang akan ditampilkan
     */
    function showProductDetail(productId) {
        const product = products.find(p => p.id == productId);
        if (!product) return;

        modalImage.src = product.image;
        modalCategory.textContent = product.category;
        modalProductName.textContent = product.title;
        modalPrice.textContent = `Rp ${Math.round(product.price * 15000).toLocaleString('id-ID')}`;
        modalDescription.textContent = product.description;
        modalAddToCartBtn.dataset.productId = product.id; // Atur ID produk pada tombol
       
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Mencegah scroll di latar belakang
    }

    /**
     * Menyembunyikan modal detail produk
     */
    function hideModal() {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Menampilkan keranjang belanja
     */
    function showCart() {
        renderCartItems();
        renderCartSummary();
        cartModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Menyembunyikan keranjang belanja
     */
    function hideCart() {
        cartModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }

    /**
     * Merender item-item di keranjang
     */
    function renderCartItems() {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-shopping-cart text-gray-300 text-5xl mb-4"></i>
                    <p class="text-gray-500">Keranjang belanja Anda kosong</p>
                </div>
            `;
            return;
        }

        cartItems.innerHTML = '';
        cart.forEach((item, index) => {
            const cartItem = document.createElement('div');
            cartItem.className = 'flex items-center space-x-4 mb-4 pb-4 border-b';
            
            const itemPrice = Math.round(item.price * 15000);
            
            cartItem.innerHTML = `
                <div class="w-16 h-16 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                    <img src="${item.image}" alt="${item.title}" class="w-full h-full object-contain">
                </div>
                <div class="flex-grow">
                    <h4 class="text-sm font-medium text-gray-800">${item.title.substring(0, 50)}...</h4>
                    <p class="text-sm text-gray-500">Rp ${itemPrice.toLocaleString('id-ID')}</p>
                </div>
                <div class="flex items-center space-x-2">
                    <button class="decrease-qty bg-gray-200 hover:bg-gray-300 rounded-full w-8 h-8 flex items-center justify-center" data-index="${index}">
                        <i class="fas fa-minus text-xs"></i>
                    </button>
                    <span class="w-8 text-center">${item.quantity || 1}</span>
                    <button class="increase-qty bg-gray-200 hover:bg-gray-300 rounded-full w-8 h-8 flex items-center justify-center" data-index="${index}">
                        <i class="fas fa-plus text-xs"></i>
                    </button>
                </div>
                <button class="remove-item text-red-500 hover:text-red-700" data-index="${index}">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            cartItems.appendChild(cartItem);
        });

        // Tambahkan event listener untuk tombol di keranjang
        document.querySelectorAll('.decrease-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                decreaseQuantity(index);
            });
        });

        document.querySelectorAll('.increase-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                increaseQuantity(index);
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                removeFromCart(index);
            });
        });
    }

    /**
     * Merender ringkasan keranjang
     */
    function renderCartSummary() {
        if (cart.length === 0) {
            cartSummary.innerHTML = '';
            return;
        }

        let subtotal = 0;
        cart.forEach(item => {
            const itemPrice = Math.round(item.price * 15000);
            subtotal += itemPrice * (item.quantity || 1);
        });

        const shippingCost = 15000; // Biaya pengiriman tetap
        const total = subtotal + shippingCost;

        cartSummary.innerHTML = `
            <div class="space-y-2">
                <div class="flex justify-between">
                    <span class="text-gray-600">Subtotal:</span>
                    <span class="font-medium">Rp ${subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Biaya Pengiriman:</span>
                    <span class="font-medium">Rp ${shippingCost.toLocaleString('id-ID')}</span>
                </div>
                <div class="flex justify-between text-lg font-bold pt-2 border-t">
                    <span>Total:</span>
                    <span class="text-blue-600">Rp ${total.toLocaleString('id-ID')}</span>
                </div>
            </div>
        `;
    }

    /**
     * Menambahkan produk ke keranjang dan memperbarui UI
     * @param {number} productId - ID produk yang akan ditambahkan
     */
    function addToCart(productId) {
        const product = products.find(p => p.id == productId);
        if (product) {
            const existingItemIndex = cart.findIndex(item => item.id == productId);
            
            if (existingItemIndex !== -1) {
                cart[existingItemIndex].quantity = (cart[existingItemIndex].quantity || 1) + 1;
            } else {
                product.quantity = 1;
                cart.push(product);
            }
            
            updateCartCounter();
            showToast(`${product.title.substring(0, 20)}... ditambahkan ke keranjang!`);
        }
    }

    /**
     * Mengurangi quantity produk di keranjang
     * @param {number} index - Index produk di array keranjang
     */
    function decreaseQuantity(index) {
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
        } else {
            removeFromCart(index);
            return;
        }
        renderCartItems();
        renderCartSummary();
        updateCartCounter();
    }

    /**
     * Menambah quantity produk di keranjang
     * @param {number} index - Index produk di array keranjang
     */
    function increaseQuantity(index) {
        cart[index].quantity = (cart[index].quantity || 1) + 1;
        renderCartItems();
        renderCartSummary();
        updateCartCounter();
    }

    /**
     * Menghapus produk dari keranjang
     * @param {number} index - Index produk di array keranjang
     */
    function removeFromCart(index) {
        const removedItem = cart[index];
        cart.splice(index, 1);
        renderCartItems();
        renderCartSummary();
        updateCartCounter();
        showToast(`${removedItem.title.substring(0, 20)}... dihapus dari keranjang!`);
    }

    /**
     * Memperbarui tampilan counter keranjang
     */
    function updateCartCounter() {
        const totalItems = cart.reduce((total, item) => total + (item.quantity || 1), 0);
        cartCount.textContent = totalItems;
    }
   
    /**
     * Menampilkan notifikasi toast
     * @param {string} message - Pesan yang akan ditampilkan
     */
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast-notification bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    /**
     * Mengirim pesanan via WhatsApp
     */
    function sendOrderViaWhatsApp() {
        // Validasi form
        const customerName = document.getElementById('customer-name').value;
        const customerPhone = document.getElementById('customer-phone').value;
        const customerAddress = document.getElementById('customer-address').value;
        const customerCity = document.getElementById('customer-city').value;
        const customerPostcode = document.getElementById('customer-postcode').value;
        const paymentMethod = document.getElementById('payment-method').value;

        if (!customerName || !customerPhone || !customerAddress || !customerCity || !customerPostcode || !paymentMethod) {
            showToast('Mohon lengkapi semua field yang diperlukan!');
            return;
        }

        if (cart.length === 0) {
            showToast('Keranjang belanja Anda kosong!');
            return;
        }

        // Buat pesan WhatsApp
        let message = `*Halo, saya ingin melakukan pesanan*\n\n`;
        message += `*Data Pemesan:*\n`;
        message += `Nama: ${customerName}\n`;
        message += `Telepon: ${customerPhone}\n`;
        message += `Alamat: ${customerAddress}, ${customerCity}, ${customerPostcode}\n`;
        message += `Metode Pembayaran: ${paymentMethod}\n\n`;
        
        message += `*Detail Pesanan:*\n`;
        let subtotal = 0;
        
        cart.forEach((item, index) => {
            const itemPrice = Math.round(item.price * 15000);
            const itemTotal = itemPrice * (item.quantity || 1);
            subtotal += itemTotal;
            
            message += `${index + 1}. ${item.title.substring(0, 50)}...\n`;
            message += `   Qty: ${item.quantity || 1} × Rp ${itemPrice.toLocaleString('id-ID')} = Rp ${itemTotal.toLocaleString('id-ID')}\n\n`;
        });
        
        const shippingCost = 15000;
        const total = subtotal + shippingCost;
        
        message += `*Ringkasan Pembayaran:*\n`;
        message += `Subtotal: Rp ${subtotal.toLocaleString('id-ID')}\n`;
        message += `Biaya Pengiriman: Rp ${shippingCost.toLocaleString('id-ID')}\n`;
        message += `Total: Rp ${total.toLocaleString('id-ID')}\n\n`;
        message += `Terima kasih!`;

        // Encode pesan untuk URL
        const encodedMessage = encodeURIComponent(message);
        
        // --- PERBAIKAN DI SINI ---
        // Nomor tujuan adalah nomor toko, bukan nomor pelanggan.
        // Nomor pelanggan hanya menjadi bagian dari detail pesan.
        const targetPhoneNumber = STORE_WHATSAPP_NUMBER;
        
        // Buat URL WhatsApp dengan nomor yang sudah benar formatnya
        const whatsappURL = `https://wa.me/${targetPhoneNumber}?text=${encodedMessage}`;
        
        // Buka WhatsApp di tab baru
        window.open(whatsappURL, '_blank');
        
        // Kosongkan keranjang setelah pesanan dikirim
        cart = [];
        updateCartCounter();
        hideCart();
        showToast('Pesanan Anda telah dikirim via WhatsApp!');
    }

    // --- Event Listeners ---

    productGrid.addEventListener('click', (e) => {
        const addToCartBtn = e.target.closest('.add-to-cart-btn');
        if (addToCartBtn) {
            const productId = addToCartBtn.dataset.productId;
            addToCart(productId);
            return;
        }

        const card = e.target.closest('.product-card');
        if (card) {
            const productId = card.dataset.productId;
            showProductDetail(productId);
        }
    });
   
    modalAddToCartBtn.addEventListener('click', () => {
         const productId = modalAddToCartBtn.dataset.productId;
         addToCart(productId);
         hideModal();
    });

    closeModalBtn.addEventListener('click', hideModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            hideModal();
        }
    });

    cartButton.addEventListener('click', showCart);
    closeCartBtn.addEventListener('click', hideCart);
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            hideCart();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !cartModal.classList.contains('hidden')) {
            hideCart();
        }
    });

    checkoutBtn.addEventListener('click', sendOrderViaWhatsApp);

    // --- Pemuatan Awal ---
    fetchProducts();
});