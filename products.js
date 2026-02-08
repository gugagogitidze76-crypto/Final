if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'index.html';
}

let cart = JSON.parse(localStorage.getItem('cart')) || [];

const productsGrid = document.getElementById('productsGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const cartCountElement = document.getElementById('cartCount');
const categoryFilter = document.getElementById('categoryFilter');
const productModal = document.getElementById('productModal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

let allProducts = [];

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
    localStorage.setItem('cart', JSON.stringify(cart));
}

async function fetchProducts() {
    try {
        loadingSpinner.style.display = 'flex';
        const response = await fetch('https://fakestoreapi.com/products');
        
        if (!response.ok) {
            throw new Error('პროდუქტების ჩატვირთვა ვერ მოხერხდა');
        }
        
        const products = await response.json();
        allProducts = products;
        displayProducts(products);
        loadCategories(products);
        loadingSpinner.style.display = 'none';
    } catch (error) {
        console.error('Error fetching products:', error);
        loadingSpinner.style.display = 'none';
        productsGrid.innerHTML = '<p class="error-text">პროდუქტების ჩატვირთვა ვერ მოხერხდა. გთხოვთ სცადოთ მოგვიანებით.</p>';
    }
}

function loadCategories(products) {
    const categories = [...new Set(products.map(p => p.category))];
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryFilter.appendChild(option);
    });
}

function displayProducts(products) {
    productsGrid.innerHTML = '';
    
    if (products.length === 0) {
        productsGrid.innerHTML = '<p class="no-products">პროდუქტები ვერ მოიძებნა</p>';
        return;
    }
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    card.innerHTML = `
        <div class="product-image-container">
            <img src="${product.image}" alt="${product.title}" class="product-image">
        </div>
        <div class="product-info">
            <h3 class="product-title">${truncateText(product.title, 50)}</h3>
            <p class="product-category">${product.category}</p>
            <div class="product-rating">
                <span class="stars">${generateStars(product.rating.rate)}</span>
                <span class="rating-count">(${product.rating.count})</span>
            </div>
            <div class="product-footer">
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <button class="btn btn-primary btn-sm" onclick="addToCart(${product.id})">
                    კალათაში დამატება
                </button>
            </div>
        </div>
    `;
    
    card.addEventListener('click', (e) => {
        if (!e.target.closest('button')) {
            showProductDetails(product);
        }
    });
    
    return card;
}

function showProductDetails(product) {
    modalBody.innerHTML = `
        <div class="product-detail">
            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-detail-info">
                <h2>${product.title}</h2>
                <p class="detail-category">${product.category}</p>
                <div class="detail-rating">
                    <span class="stars">${generateStars(product.rating.rate)}</span>
                    <span class="rating-text">${product.rating.rate} (${product.rating.count} შეფასება)</span>
                </div>
                <p class="detail-description">${product.description}</p>
                <div class="detail-footer">
                    <span class="detail-price">$${product.price.toFixed(2)}</span>
                    <button class="btn btn-primary" onclick="addToCart(${product.id})">
                        კალათაში დამატება
                    </button>
                </div>
            </div>
        </div>
    `;
    
    productModal.style.display = 'flex';
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) {
        console.error('Product not found');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCartCount();
    syncCartToAPI(); // Sync to API
    showToast('პროდუქტი დაემატა კალათაში');
}

async function syncCartToAPI() {
    try {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const userId = userData.id || 1;
        const apiCartId = localStorage.getItem('apiCartId');
        
        const cartData = {
            userId: userId,
            date: new Date().toISOString(),
            products: cart.map(item => ({
                productId: item.id,
                quantity: item.quantity
            }))
        };
        
        let response;
        
        if (apiCartId) {
            console.log(`Updating existing cart with ID: ${apiCartId}`);
            response = await fetch(`https://fakestoreapi.com/carts/${apiCartId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(cartData)
            });
        } else {
            console.log('Creating new cart');
            response = await fetch('https://fakestoreapi.com/carts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(cartData)
            });
        }
        
        if (response.ok) {
            const updatedCart = await response.json();
            console.log('Cart synced to API:', updatedCart);
            localStorage.setItem('apiCartId', updatedCart.id);
        }
    } catch (error) {
        console.error('Error syncing cart to API:', error);
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 2000);
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    
    if (hasHalfStar) {
        stars += '☆';
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
        stars += '☆';
    }
    
    return stars;
}

categoryFilter.addEventListener('change', (e) => {
    const selectedCategory = e.target.value;
    
    if (selectedCategory === 'all') {
        displayProducts(allProducts);
    } else {
        const filteredProducts = allProducts.filter(p => p.category === selectedCategory);
        displayProducts(filteredProducts);
    }
});

modalClose.addEventListener('click', () => {
    productModal.style.display = 'none';
});

productModal.addEventListener('click', (e) => {
    if (e.target === productModal) {
        productModal.style.display = 'none';
    }
});

updateCartCount();
fetchProducts();