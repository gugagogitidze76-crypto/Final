if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'index.html';
}

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let apiCartId = localStorage.getItem('apiCartId') || null;
let allProducts = [];

const cartItemsContainer = document.getElementById('cartItems');
const emptyCartMessage = document.getElementById('emptyCart');
const cartCountElement = document.getElementById('cartCount');
const totalItemsElement = document.getElementById('totalItems');
const subtotalElement = document.getElementById('subtotal');
const totalPriceElement = document.getElementById('totalPrice');
const checkoutBtn = document.getElementById('checkoutBtn');

async function fetchAllProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        if (!response.ok) throw new Error('პროდუქტების ჩატვირთვა ვერ მოხერხდა');
        
        allProducts = await response.json();
        return allProducts;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

async function fetchCartById(cartId) {
    try {
        const response = await fetch(`https://fakestoreapi.com/carts/${cartId}`);
        
        if (!response.ok) {
            throw new Error('კალათის ჩატვირთვა ვერ მოხერხდა');
        }
        
        const cartData = await response.json();
        console.log('Fetched cart from API:', cartData);
        
        return cartData;
    } catch (error) {
        console.error('Error fetching cart:', error);
        return null;
    }
}

async function loadCartFromAPI(apiCart) {
    try {
        if (allProducts.length === 0) {
            await fetchAllProducts();
        }
        
        cart = [];
        
        apiCart.products.forEach(apiProduct => {
            const productDetails = allProducts.find(p => p.id === apiProduct.productId);
            
            if (productDetails) {
                cart.push({
                    id: productDetails.id,
                    title: productDetails.title,
                    price: productDetails.price,
                    image: productDetails.image,
                    quantity: apiProduct.quantity
                });
            }
        });
        
        console.log('Loaded cart from API:', cart);
        
        saveCart();
        
    } catch (error) {
        console.error('Error loading cart from API:', error);
    }
}

async function syncCartToAPI() {
    try {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const userId = userData.id || 1;
        
        const cartData = {
            userId: userId,
            date: new Date().toISOString(),
            products: cart.map(item => ({
                productId: item.id,
                quantity: item.quantity
            }))
        };
        
        console.log('Syncing cart to API:', cartData);
        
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
        
        if (!response.ok) {
            throw new Error('კალათის სინქრონიზაცია ვერ მოხერხდა');
        }
        
        const updatedCart = await response.json();
        console.log('Cart synced to API:', updatedCart);
        
        apiCartId = updatedCart.id;
        localStorage.setItem('apiCartId', apiCartId);
        
        return updatedCart;
    } catch (error) {
        console.error('Error syncing cart to API:', error);
    }
}

async function deleteCartFromAPI() {
    try {
        if (!apiCartId) {
            console.log('No API cart to delete');
            return;
        }
        
        const response = await fetch(`https://fakestoreapi.com/carts/${apiCartId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('კალათის წაშლა ვერ მოხერხდა');
        }
        
        const result = await response.json();
        console.log('Cart deleted from API:', result);
        
        localStorage.removeItem('apiCartId');
        apiCartId = null;
        
        return result;
    } catch (error) {
        console.error('Error deleting cart from API:', error);
    }
}

function updateCartDisplay() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItemsContainer.style.display = 'none';
        document.querySelector('.cart-summary').style.display = 'none';
        emptyCartMessage.style.display = 'flex';
        return;
    }
    
    cartItemsContainer.style.display = 'block';
    document.querySelector('.cart-summary').style.display = 'block';
    emptyCartMessage.style.display = 'none';
    
    renderCartItems();
    
    updateCartSummary();
}

function renderCartItems() {
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = createCartItemElement(item);
        cartItemsContainer.appendChild(cartItem);
    });
}

function createCartItemElement(item) {
    const itemDiv = document.createElement('div');
    itemDiv.className = 'cart-item';
    itemDiv.dataset.id = item.id;
    
    itemDiv.innerHTML = `
        <div class="cart-item-image">
            <img src="${item.image}" alt="${item.title}">
        </div>
        <div class="cart-item-details">
            <h3 class="cart-item-title">${item.title}</h3>
            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-item-actions">
            <div class="quantity-control">
                <button class="qty-btn" onclick="decreaseQuantity(${item.id})">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="qty-btn" onclick="increaseQuantity(${item.id})">+</button>
            </div>
            <div class="cart-item-total">
                <span>სულ: $${(item.price * item.quantity).toFixed(2)}</span>
            </div>
            <button class="btn-remove" onclick="removeFromCart(${item.id})">
                წაშლა
            </button>
        </div>
    `;
    
    return itemDiv;
}

function increaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += 1;
        saveCart();
        updateCartDisplay();
        syncCartToAPI(); 
    }
}

function decreaseQuantity(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (item.quantity > 1) {
            item.quantity -= 1;
            saveCart();
            updateCartDisplay();
            syncCartToAPI(); 
        } else {
            removeFromCart(productId);
        }
    }
}

function removeFromCart(productId) {
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        const itemElement = document.querySelector(`[data-id="${productId}"]`);
        
        if (itemElement) {
            itemElement.style.opacity = '0';
            itemElement.style.transform = 'translateX(20px)';
            
            setTimeout(() => {
                cart.splice(itemIndex, 1);
                saveCart();
                updateCartDisplay();
                
                if (cart.length === 0) {
                    deleteCartFromAPI();
                } else {
                    syncCartToAPI();
                }
            }, 300);
        } else {
            cart.splice(itemIndex, 1);
            saveCart();
            updateCartDisplay();
            
            if (cart.length === 0) {
                deleteCartFromAPI();
            } else {
                syncCartToAPI();
            }
        }
    }
}

function updateCartSummary() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    totalItemsElement.textContent = totalItems;
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    totalPriceElement.textContent = `$${subtotal.toFixed(2)}`;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) {
        alert('თქვენი კალათა ცარიელია!');
        return;
    }
    
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const confirmMessage = `გნებავთ შეკვეთის გაფორმება?\n\nპროდუქტები: ${itemCount}\nსულ თანხა: $${totalAmount.toFixed(2)}`;
    
    if (confirm(confirmMessage)) {
        await deleteCartFromAPI();
        
        alert('შეკვეთა წარმატებით გაფორმდა! მადლობა თქვენი შესყიდვისთვის.');
        
        cart = [];
        saveCart();
        
        window.location.href = 'products.html';
    }
});

async function initialize() {
    await fetchAllProducts(); 

    const cartIdToFetch = apiCartId || '1'; 
    
    console.log(`Fetching cart ID: ${cartIdToFetch}`);
    const apiCart = await fetchCartById(cartIdToFetch);
    
    if (apiCart) {
        await loadCartFromAPI(apiCart);
        apiCartId = apiCart.id;
        localStorage.setItem('apiCartId', apiCart.id);
    }
    
    updateCartDisplay();
}

initialize();