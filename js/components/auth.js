
import { navigateTo } from '../router.js';
import { resetState } from '../state.js';

const TOKEN_KEY = 'authToken';

// --- Auth Logic ---
export function isAuthenticated() {
    return sessionStorage.getItem(TOKEN_KEY) === 'true';
}

export function login() {
    sessionStorage.setItem(TOKEN_KEY, 'true');
    navigateTo('/dashboard');
}

export function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    resetState();
    navigateTo('/login');
}

// --- Auth View ---
export function renderLoginView(container) {
    container.innerHTML = `
        <div id="login-page" class="page active">
            <div class="login-card">
                <h1>Welcome Back</h1>
                <p>Please enter your credentials to sign in.</p>
                <form id="login-form">
                    <div class="form-group">
                        <label for="email">Email</label>
                        <input type="email" id="email" name="email" required>
                        <p class="error-message" id="email-error">Please enter a valid email address.</p>
                    </div>
                    <div class="form-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" name="password" required minlength="6">
                        <p class="error-message" id="password-error">Password must be at least 6 characters long.</p>
                    </div>
                    <button type="submit" class="btn" id="login-btn">Login</button>
                </form>
            </div>
        </div>
    `;

    // --- Event Listeners for this view ---
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('email-error');
    const passwordError = document.getElementById('password-error');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const isEmailValid = emailInput.checkValidity();
        const isPasswordValid = passwordInput.checkValidity();

        emailError.style.display = isEmailValid ? 'none' : 'block';
        passwordError.style.display = isPasswordValid ? 'none' : 'block';

        if (isEmailValid && isPasswordValid) {
            login();
        }
    });
}