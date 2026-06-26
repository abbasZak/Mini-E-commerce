const Api_Url = "https://fakestoreapi.com/products";

// All Documents
const mini_categories = document.querySelector('.mini-categories');
const all_products_div = document.querySelector(".AllProducts");
const loader = document.querySelector('.loader-wrapper');
const progressBar = document.querySelector(".loader-progress");
const percentText = document.querySelector(".loader-percent");
const searchInput = document.querySelector('#searchInput');
const search_loader = document.querySelector('.search-loader');
const cartsDiv = document.querySelector('.carts');

let progress = 0;
let interval;
let debounceTimer;

const startProgress = () => {
    progress = 0;
    progressBar.style.width = "0%";
    percentText.textContent = "0%";

    interval = setInterval(() => {
        if (progress >= 90) {
            clearInterval(interval);
            return;
        }
        progress += Math.random() * 10;
        progressBar.style.width = progress + "%";
        percentText.textContent = Math.floor(progress) + "%";
    }, 200);
};

const finishProgress = () => {
    clearInterval(interval);
    progressBar.style.width = "100%";
    percentText.textContent = "100%";
};

const delay = (ms) => new Promise(res => setTimeout(res, ms));

const showLoader = () => { loader.style.display = 'flex'; };
const hideLoader = () => { loader.style.display = 'none'; };
const showSearchLoader = () => { search_loader.classList.add('active'); };
const hideSearchLoader = () => { search_loader.classList.remove('active'); };

const getAllProducts = async () => {
    try {
        const response = await fetch(Api_Url);
        if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
        }
        const data = await response.json();        
        await delay(400);
        return data;
    } catch(err) {
        console.error(err);
    }
};

const loadProducts = async () => {
    let products = await getAllProducts();
    displayAllProducts(products);
    return products;
};

const init = async () => {
    showLoader();
    startProgress();

    const products = await loadProducts();
    finishProgress();

    const carts = CartManager.getCart();
    
    if (products || carts) {
        displayCartItems(carts);
        getAllCategories(products);
    }
    hideLoader();
};

const getAllCategories = async (products) => {
    const productCategory = [...new Set(products.map(product => product.category))];
    displayProductCategory(productCategory, products);
    return productCategory;
};

const displayProductCategory = (productsCats, originalProducts) => {
    const mapIcon = {
        "men's clothing": "ri-shirt-line",
        "jewelery": "ri-handbag-line",
        "electronics": "ri-headphone-line",
        "women's clothing": "ri-shirt-line" 
    };

    mini_categories.innerHTML = '';

    productsCats.forEach(cat => {
        const cat_item_div = document.createElement('div');
        const icon_box_div = document.createElement("div");
        const span_text = document.createElement('span');
        const icon_text = document.createElement('i');

        cat_item_div.classList.add('cat-item');
        icon_box_div.classList.add('cat-icon-box');
        icon_text.classList.add(`${mapIcon[cat] || 'ri-grid-line'}`);

        span_text.textContent = cat;
        cat_item_div.dataset.category = cat;

        cat_item_div.addEventListener('click', () => {
            mini_categories.querySelectorAll('.cat-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.cat-icon-box').classList.remove('active');
            });

            cat_item_div.classList.add('active');
            icon_box_div.classList.add('active');

            const filtered = originalProducts.filter(p => p.category === cat);
            displayAllProducts(filtered);
        });

        cat_item_div.append(icon_box_div, span_text);
        icon_box_div.appendChild(icon_text);
        mini_categories.appendChild(cat_item_div);
    }); 
};

const displayAllProducts = (products) => {
    all_products_div.innerHTML = ''; 
    
    if (products.length === 0) {
        all_products_div.innerHTML = '<p>No matching products found.</p>';
        return;
    }

    products.forEach(product => {
        const product_card = document.createElement("div");
        const card_badge = document.createElement("div");
        const wishlist_btn = document.createElement("button");
        const wishlist_icon = document.createElement("i");
        const img_container = document.createElement("div");
        const product_img = document.createElement("img");
        const product_details = document.createElement("div");
        const product_name = document.createElement("h3");
        const product_cat = document.createElement("p");
        const product_footer = document.createElement("div");
        const footer_left = document.createElement("div");
        const price_row = document.createElement("div");
        const current_price = document.createElement("span");
        const old_price = document.createElement("span");
        const rating_row = document.createElement("div");
        const rating_icon = document.createElement("i");
        const rating_text = document.createElement("span");
        const review_count = document.createElement("span");
        const add_to_cart_btn = document.createElement("button");
        const cart_icon = document.createElement("i");

        product_card.classList.add("product-card");
        card_badge.classList.add("card-badge");
        wishlist_btn.classList.add("wishlist-btn");
        wishlist_icon.classList.add("ri-heart-line");
        img_container.classList.add("img-container");
        product_details.classList.add("product-details");
        product_name.classList.add("product-name");
        product_cat.classList.add("product-cat");
        product_footer.classList.add("product-footer");
        footer_left.classList.add("footer-left");
        price_row.classList.add("price-row");
        current_price.classList.add("current-price");
        old_price.classList.add("old-price");
        rating_row.classList.add("rating-row");
        rating_icon.classList.add("ri-star-fill");
        review_count.classList.add("review-count");
        add_to_cart_btn.classList.add("add-to-cart-btn");
        cart_icon.classList.add("ri-shopping-cart-2-line");

        card_badge.textContent = "30%";
        product_name.textContent = product.title;
        current_price.textContent = "$" + calculatePercentage(product.price);
        old_price.textContent = "$" + product.price;
        product_cat.textContent = product.category;
        product_img.src = product.image;

        add_to_cart_btn.addEventListener('click', () => {
            CartManager.addItem(product);
        });

        wishlist_btn.appendChild(wishlist_icon);
        img_container.appendChild(product_img);
        price_row.append(current_price, old_price);
        rating_text.appendChild(review_count);
        rating_row.append(rating_icon, rating_text);
        footer_left.append(price_row, rating_row);
        add_to_cart_btn.append(cart_icon, " Add to Cart");
        
        product_footer.append(footer_left, add_to_cart_btn);
        product_details.append(product_name, product_cat, product_footer);
        product_card.append(card_badge, wishlist_btn, img_container, product_details);
        
        all_products_div.appendChild(product_card);
    });    
};

const calculatePercentage = (price) => {
    return Math.round(price - (30 / 100) * price);
};

const handleSearchQuery = (e) => {
    showSearchLoader();
    const query = e.target.value.toLowerCase().trim();
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
        const products = await getAllProducts();
        if (!products) return;

        const filtered = products.filter(product => {
            return (
                product.title.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query) ||
                product.description.toLowerCase().includes(query)
            );
        });

        displayAllProducts(filtered);
        hideSearchLoader();    
    }, 300);
};

const CartManager = (() => {
    const STORAGE_KEY = "secure_shopping_cart";

    const loadCart = () => {
        try {
            const storedCart = localStorage.getItem(STORAGE_KEY);
            return storedCart ? JSON.parse(storedCart) : [];
        } catch (error) {
            console.error("Could not load cart from localStorage", error);
            return [];
        }
    };

    const saveCart = () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (error) {
            console.error("Could not save cart to localStorage", error);
        }
    };

    const cart = loadCart();

    return {
        getCart: () => [...cart], 

        addItem: (item) => {
            if (!item.title || !item.id) {
                console.error("Invalid item structure");
                showToast("error", "Something went wrong", "Invalid item structure");
                return;
            }
            
            cart.push(item);
            showToast("success", "Added to Cart", "Product added successfully");
            saveCart(); 
            displayCartItems(cart);
        },

        removeItem: (productId) => {
            const index = cart.findIndex(item => String(item.id) === String(productId));
            if (index !== -1) {
                cart.splice(index, 1);
                saveCart(); 
            }
        },

        clearCart: () => {
            cart.length = 0;
            saveCart(); 
        },
    };
})();

const displayCartItems = (carts) => {
    cartsDiv.innerHTML = "";

    // Empty Cart
    if (carts.length === 0) {
        cartsDiv.innerHTML = `
            <p class="empty-msg">
                Your cart is empty.
            </p>
        `;
        return;
    }

    // Display Cart Items
    carts.forEach(item => {
        cartsDiv.innerHTML += `
            <div class="cart-item">
                <div class="cart-image">
                    <img src="${item.image}" alt="${item.title}">
                </div>

                <div class="cart-content">
                    <h5 class="product-title">${item.title}</h5>
                    <span class="product-price">$${item.price}</span>
                </div>

                <button class="cart-delete-btn"
                        data-id="${item.id}"
                        aria-label="Delete item">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </div>
        `;
    });

    // Calculate Total
    const totalPrice = carts.reduce((sum, item) => {
        return sum + Number(item.price);
    }, 0);

    // Checkout Section
    cartsDiv.innerHTML += `
        <div class="checkout-container">
            <div class="cart-summary">
                <span>Total:</span>
                <strong>$${totalPrice.toFixed(2)}</strong>
            </div>

            <button class="checkout-btn">
                Proceed to Checkout
            </button>
        </div>
    `;
};

// 💡 ADDED: Global Event Delegation Listener for Delete Buttons
cartsDiv.addEventListener('click', (event) => {
    const deleteBtn = event.target.closest('.cart-delete-btn');
    if (deleteBtn) {
        const productId = deleteBtn.dataset.id; 
        CartManager.removeItem(productId);
        displayCartItems(CartManager.getCart()); 
    }
});

const showToast = (type, title, message) => {
    const toastContainer = document.getElementById('toast-container');

    const icons = {
        success: 'ri-checkbox-circle-fill',
        error: 'ri-close-circle-fill',
        warning: 'ri-error-warning-fill'
    };

    const toast = document.createElement('div');

    toast.classList.add('toast', type);

    toast.innerHTML = `
        <i class="${icons[type]}"></i>

        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut .3s ease forwards';

        setTimeout(() => {
            toast.remove();
        }, 300);

    }, 4000);
};

document.addEventListener('DOMContentLoaded', init);
searchInput.addEventListener('input', handleSearchQuery);