const registerForm = document.getElementById('registerForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const successModal = document.getElementById('successModal');
const modalCloseBtn = document.getElementById('modalCloseBtn');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');

const uppercaseRegex = /[A-Z]/;
const numberRegex = /[0-9]/;
const specialCharRegex = /[!@#$%^&*]/;

function validateName() {
    const name = nameInput.value.trim();
    
    if (name.length === 0) {
        showError(nameError, 'სახელი სავალდებულოა');
        return false;
    }
    
    if (name.length < 3) {
        showError(nameError, 'სახელი უნდა შეიცავდეს მინიმუმ 3 სიმბოლოს');
        return false;
    }
    
    hideError(nameError);
    return true;
}

function validateEmail() {
    const email = emailInput.value.trim();
    
    if (email.length === 0) {
        showError(emailError, 'ელ. ფოსტა სავალდებულოა');
        return false;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
        showError(emailError, 'გთხოვთ შეიყვანოთ სწორი ელ. ფოსტის მისამართი');
        return false;
    }
    
    hideError(emailError);
    return true;
}

function validatePassword() {
    const password = passwordInput.value;
    
    if (password.length === 0) {
        showError(passwordError, 'პაროლი სავალდებულოა');
        return false;
    }
    
    if (password.length < 8) {
        showError(passwordError, 'პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს');
        return false;
    }
    
    if (!uppercaseRegex.test(password)) {
        showError(passwordError, 'პაროლი უნდა შეიცავდეს მინიმუმ 1 დიდ ასოს');
        return false;
    }
    
    if (!numberRegex.test(password)) {
        showError(passwordError, 'პაროლი უნდა შეიცავდეს მინიმუმ 1 ციფრს');
        return false;
    }
    
    if (!specialCharRegex.test(password)) {
        showError(passwordError, 'პაროლი უნდა შეიცავდეს მინიმუმ 1 სპეციალურ სიმბოლოს (!@#$%^&*)');
        return false;
    }
    
    hideError(passwordError);
    return true;
}

function validateConfirmPassword() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    
    if (confirmPassword.length === 0) {
        showError(confirmPasswordError, 'გთხოვთ გაიმეოროთ პაროლი');
        return false;
    }
    
    if (password !== confirmPassword) {
        showError(confirmPasswordError, 'პაროლები არ ემთხვევა ერთმანეთს');
        return false;
    }
    
    hideError(confirmPasswordError);
    return true;
}

function showError(element, message) {
    element.textContent = message;
    element.parentElement.classList.add('has-error');
}

function hideError(element) {
    element.textContent = '';
    element.parentElement.classList.remove('has-error');
}

nameInput.addEventListener('blur', validateName);
emailInput.addEventListener('blur', validateEmail);
passwordInput.addEventListener('blur', validatePassword);
confirmPasswordInput.addEventListener('blur', validateConfirmPassword);

async function registerUser(userData) {
    try {
        const response = await fetch('https://fakestoreapi.com/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });
        
        if (!response.ok) {
            throw new Error('რეგისტრაცია ვერ მოხერხდა');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

async function fetchUserById(userId) {
    try {
        const response = await fetch(`https://fakestoreapi.com/users/${userId}`);
        
        if (!response.ok) {
            throw new Error('მომხმარებლის მონაცემების ჩატვირთვა ვერ მოხერხდა');
        }
        
        const userData = await response.json();
        return userData;
    } catch (error) {
        console.error('Error fetching user:', error);
        throw error;
    }
}

registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    const isConfirmPasswordValid = validateConfirmPassword();
    
    if (isNameValid && isEmailValid && isPasswordValid && isConfirmPasswordValid) {
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'რეგისტრაცია...';
        
        try {
            const fullName = nameInput.value.trim();
            const nameParts = fullName.split(' ');
            const firstName = nameParts[0] || fullName;
            const lastName = nameParts.slice(1).join(' ') || 'User';
            
            const username = emailInput.value.trim().split('@')[0];
            
            const userDataForAPI = {
                email: emailInput.value.trim(),
                username: username,
                password: passwordInput.value,
                name: {
                    firstname: firstName,
                    lastname: lastName
                },
                address: {
                    city: 'Tbilisi',
                    street: 'Rustaveli',
                    number: 1,
                    zipcode: '0108',
                    geolocation: {
                        lat: '41.6938',
                        long: '44.8015'
                    }
                },
                phone: '555-123-456'
            };
            
            const registeredUser = await registerUser(userDataForAPI);
            
            console.log('User registered with ID:', registeredUser.id);
            
            const completeUserData = await fetchUserById(registeredUser.id);
            
            console.log('Complete user data fetched:', completeUserData);
            
            const userData = {
                id: completeUserData.id,
                name: `${completeUserData.name.firstname} ${completeUserData.name.lastname}`,
                email: completeUserData.email,
                username: completeUserData.username,
                registrationDate: new Date().toISOString()
            };
            
            localStorage.setItem('userData', JSON.stringify(userData));
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', completeUserData.username);
            
            successModal.style.display = 'flex';
            
        } catch (error) {
            alert('რეგისტრაცია ვერ მოხერხდა. გთხოვთ სცადოთ თავიდან.');
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
});

modalCloseBtn.addEventListener('click', function() {
    successModal.style.display = 'none';
    window.location.href = 'products.html';
});

successModal.addEventListener('click', function(e) {
    if (e.target === successModal) {
        successModal.style.display = 'none';
        window.location.href = 'products.html';
    }
});