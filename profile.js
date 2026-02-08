if (!localStorage.getItem('isLoggedIn')) {
    window.location.href = 'index.html';
}

let cart = JSON.parse(localStorage.getItem('cart')) || [];
const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
document.getElementById('cartCount').textContent = totalItems;

const loadingSpinner = document.getElementById('loadingSpinner');
const profileCard = document.getElementById('profileCard');
const avatarInitials = document.getElementById('avatarInitials');
const displayName = document.getElementById('displayName');
const displayUsername = document.getElementById('displayUsername');
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const addressInput = document.getElementById('address');
const cityInput = document.getElementById('city');

const editProfileBtn = document.getElementById('editProfileBtn');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const logoutBtn = document.getElementById('logoutBtn');

let originalUserData = {};
let currentUserData = {};

async function fetchUserProfile() {
    try {
        loadingSpinner.style.display = 'flex';
        
        const storedUserData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (!storedUserData.id) {
            throw new Error('მომხმარებლის ID ვერ მოიძებნა');
        }
        
        if (storedUserData.isNewUser) {
            const userData = {
                id: storedUserData.id,
                email: storedUserData.email,
                username: storedUserData.username,
                password: '********', // Hidden
                name: {
                    firstname: storedUserData.name.split(' ')[0],
                    lastname: storedUserData.name.split(' ').slice(1).join(' ') || 'User'
                },
                address: storedUserData.address,
                phone: storedUserData.phone
            };
            
            currentUserData = userData;
            originalUserData = JSON.parse(JSON.stringify(userData));
            displayUserProfile(userData);
        } else {
            const response = await fetch(`https://fakestoreapi.com/users/${storedUserData.id}`);
            
            if (!response.ok) {
                throw new Error('მომხმარებლის მონაცემების ჩატვირთვა ვერ მოხერხდა');
            }
            
            const userData = await response.json();
            currentUserData = userData;
            originalUserData = JSON.parse(JSON.stringify(userData));
            displayUserProfile(userData);
        }
        
        loadingSpinner.style.display = 'none';
        profileCard.style.display = 'block';
    } catch (error) {
        console.error('Error fetching user profile:', error);
        loadingSpinner.style.display = 'none';
        alert('მომხმარებლის მონაცემების ჩატვირთვა ვერ მოხერხდა');
    }
}

function displayUserProfile(userData) {
    const initials = `${userData.name.firstname.charAt(0)}${userData.name.lastname.charAt(0)}`.toUpperCase();
    avatarInitials.textContent = initials;
    
    displayName.textContent = `${userData.name.firstname} ${userData.name.lastname}`;
    displayUsername.textContent = `@${userData.username}`;
    
    firstNameInput.value = userData.name.firstname;
    lastNameInput.value = userData.name.lastname;
    emailInput.value = userData.email;
    phoneInput.value = userData.phone;
    addressInput.value = `${userData.address.street}, ${userData.address.number}`;
    cityInput.value = userData.address.city;
}

function enableEditMode() {
    firstNameInput.disabled = false;
    lastNameInput.disabled = false;
    emailInput.disabled = false;
    phoneInput.disabled = false;
    addressInput.disabled = false;
    cityInput.disabled = false;
    
    editProfileBtn.style.display = 'none';
    saveProfileBtn.style.display = 'inline-block';
    cancelEditBtn.style.display = 'inline-block';
    
    profileCard.classList.add('editing');
}

function disableEditMode() {
    firstNameInput.disabled = true;
    lastNameInput.disabled = true;
    emailInput.disabled = true;
    phoneInput.disabled = true;
    addressInput.disabled = true;
    cityInput.disabled = true;
    
    editProfileBtn.style.display = 'inline-block';
    saveProfileBtn.style.display = 'none';
    cancelEditBtn.style.display = 'none';
    
    profileCard.classList.remove('editing');
}

async function saveProfile() {
    try {
        if (!emailInput.value.includes('@') || !emailInput.value.includes('.')) {
            alert('გთხოვთ შეიყვანოთ სწორი ელ. ფოსტის მისამართი');
            return;
        }
        
        if (!firstNameInput.value.trim() || !lastNameInput.value.trim()) {
            alert('გთხოვთ შეავსოთ ყველა სავალდებულო ველი');
            return;
        }
        
        currentUserData.name.firstname = firstNameInput.value.trim();
        currentUserData.name.lastname = lastNameInput.value.trim();
        currentUserData.email = emailInput.value.trim();
        currentUserData.phone = phoneInput.value.trim();
        
        const addressParts = addressInput.value.trim().split(',');
        currentUserData.address.street = addressParts[0]?.trim() || currentUserData.address.street;
        currentUserData.address.number = addressParts[1]?.trim() || currentUserData.address.number;
        currentUserData.address.city = cityInput.value.trim();
        
        // Check if this is a new user (not in API database)
        const storedUserData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        if (storedUserData.isNewUser) {
            const updatedUserData = {
                id: currentUserData.id,
                name: `${currentUserData.name.firstname} ${currentUserData.name.lastname}`,
                email: currentUserData.email,
                username: currentUserData.username,
                phone: currentUserData.phone,
                address: currentUserData.address,
                registrationDate: storedUserData.registrationDate,
                isNewUser: true
            };
            
            localStorage.setItem('userData', JSON.stringify(updatedUserData));
            
            alert('პროფილი წარმატებით განახლდა!');
            
            // Update original data
            originalUserData = JSON.parse(JSON.stringify(currentUserData));
            
            // Update display
            displayUserProfile(currentUserData);
            disableEditMode();
        } else {
            const response = await fetch(`https://fakestoreapi.com/users/${currentUserData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(currentUserData)
            });
            
            if (response.ok) {
                const updatedUserData = {
                    id: currentUserData.id,
                    name: `${currentUserData.name.firstname} ${currentUserData.name.lastname}`,
                    email: currentUserData.email,
                    username: currentUserData.username
                };
                localStorage.setItem('userData', JSON.stringify(updatedUserData));
                
                alert('პროფილი წარმატებით განახლდა!');
                
                originalUserData = JSON.parse(JSON.stringify(currentUserData));
                
                displayUserProfile(currentUserData);
                disableEditMode();
            }
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        alert('პროფილის განახლება ვერ მოხერხდა');
    }
}

function cancelEdit() {
    currentUserData = JSON.parse(JSON.stringify(originalUserData));
    displayUserProfile(currentUserData);
    disableEditMode();
}

function logout() {
    if (confirm('დარწმუნებული ხართ, რომ გნებავთ გასვლა?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('authToken');
        localStorage.removeItem('username');
        localStorage.removeItem('userData');
        window.location.href = 'index.html';
    }
}

editProfileBtn.addEventListener('click', enableEditMode);
saveProfileBtn.addEventListener('click', saveProfile);
cancelEditBtn.addEventListener('click', cancelEdit);
logoutBtn.addEventListener('click', logout);

fetchUserProfile();