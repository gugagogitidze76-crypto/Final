const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const usernameError = document.getElementById('usernameError');
const passwordError = document.getElementById('passwordError');

function showError(element, message) {
    element.textContent = message;
    element.parentElement.classList.add('has-error');
}

function hideError(element) {
    element.textContent = '';
    element.parentElement.classList.remove('has-error');
}

function validateUsername() {
    const username = usernameInput.value.trim();
    
    if (username.length === 0) {
        showError(usernameError, 'მომხმარებლის სახელი სავალდებულოა');
        return false;
    }
    
    hideError(usernameError);
    return true;
}

function validatePassword() {
    const password = passwordInput.value;
    
    if (password.length === 0) {
        showError(passwordError, 'პაროლი სავალდებულოა');
        return false;
    }
    
    hideError(passwordError);
    return true;
}

usernameInput.addEventListener('blur', validateUsername);
passwordInput.addEventListener('blur', validatePassword);

async function loginUser(username, password) {
    try {
        const response = await fetch('https://fakestoreapi.com/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        
        if (!response.ok) {
            throw new Error('ავტორიზაცია ვერ მოხერხდა');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

async function fetchUserByUsername(username) {
    try {
        const response = await fetch('https://fakestoreapi.com/users');
        
        if (!response.ok) {
            throw new Error('მომხმარებლის მონაცემების ჩატვირთვა ვერ მოხერხდა');
        }
        
        const users = await response.json();
        const user = users.find(u => u.username === username);
        
        return user;
    } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
    }
}

loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    hideError(usernameError);
    hideError(passwordError);
    
    const isUsernameValid = validateUsername();
    const isPasswordValid = validatePassword();
    
    if (!isUsernameValid || !isPasswordValid) {
        return;
    }
    
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'გთხოვთ დაელოდოთ...';
    
    try {
        const username = usernameInput.value.trim();
        const loginData = await loginUser(username, passwordInput.value);
        
        const userData = await fetchUserByUsername(username);
        
        if (userData) {
            localStorage.setItem('userData', JSON.stringify({
                id: userData.id,
                name: `${userData.name.firstname} ${userData.name.lastname}`,
                email: userData.email,
                username: userData.username
            }));
        }
        
        localStorage.setItem('authToken', loginData.token);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('username', username);
        
        window.location.href = 'products.html';
        
    } catch (error) {
        showError(passwordError, 'არასწორი მომხმარებლის სახელი ან პაროლი');
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});