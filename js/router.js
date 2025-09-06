import { renderLoginView, isAuthenticated } from './components/auth.js';
import { renderDashboard } from './components/postsView.js';
import { renderPostForm } from './components/postFormView.js';

const appContainer = document.getElementById('app');

const routes = [
    { path: /^\/post\/edit\/(\d+)$/, view: (params) => renderPostForm(appContainer, params[0]) },
    { path: /^\/post\/add$/, view: () => renderPostForm(appContainer) },
    { path: /^\/dashboard$/, view: () => renderDashboard(appContainer) },
    { path: /^\/login$/, view: () => renderLoginView(appContainer) },
    { path: /^\/$/, view: () => renderLoginView(appContainer) }
];

export function navigateTo(path) {
    if (!isAuthenticated() && !path.startsWith('/login') && path !== '/') {
        path = '/login';
    }
    history.pushState(null, null, path);
    handleRouting();
}

function handleRouting() {
    const path = window.location.pathname;


    const match = routes.find(route => route.path.test(path));

    if (match) {
        const params = path.match(match.path)?.slice(1);
        match.view(params);
    } else {
        if (isAuthenticated()) {
            navigateTo('/dashboard');
        } else {
            navigateTo('/login');
        }
    }
}

window.addEventListener('popstate', handleRouting);
export function initializeRouter() {
    document.body.addEventListener("click", e => {
        if (e.target.matches("[data-link]")) {
            e.preventDefault();
            navigateTo(e.target.getAttribute("href"));
        }
    });
    handleRouting();
}