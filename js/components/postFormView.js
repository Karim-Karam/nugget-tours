
import { state } from '../state.js';
import { navigateTo } from '../router.js';
import { logout } from './auth.js';

export function renderPostForm(container, postId = null) {
    state.editingPostId = postId ? parseInt(postId, 10) : null;
    const post = state.editingPostId ? state.posts.find(p => p.id === state.editingPostId) : null;
    const isEditing = !!post;

    container.innerHTML = `
        <div id="dashboard-page">
            <aside class="sidebar">
                 <div>
                    <h2>Dashboard</h2>
                    <nav>
                        <a href="#" class="nav-link active">Posts</a>
                    </nav>
                </div>
            </aside>
            <div class="dashboard-container">
                <header>
                    <h1 id="page-title">${isEditing ? 'Edit Post' : 'Add New Post'}</h1>
                    <button id="logout-btn" class="btn btn-secondary">Logout</button>
                </header>
                <main id="dashboard-main-content"></main>
            </div>
        </div>
    `;

    // Render the form inside the main content area
    const formContainer = document.getElementById('dashboard-main-content');
    formContainer.innerHTML = `
        <div class="form-container">
            <form id="post-form">
                <input type="hidden" id="post-id" value="${post ? post.id : ''}">
                <div class="form-group">
                    <label for="post-title">Title</label>
                    <input type="text" id="post-title" required minlength="3" value="${post ? post.title : ''}">
                    <p class="error-message" id="post-title-error">Title must be at least 3 characters.</p>
                </div>
                <div class="form-group">
                    <label for="post-body">Body</label>
                    <textarea id="post-body" required minlength="10">${post ? post.body : ''}</textarea>
                    <p class="error-message" id="post-body-error">Body must be at least 10 characters.</p>
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn">Save Post</button>
                    <button type="button" class="btn btn-secondary" id="cancel-edit-btn">Cancel</button>
                </div>
            </form>
        </div>
    `;

    // Attach event listeners for this view
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('cancel-edit-btn').addEventListener('click', () => navigateTo('/dashboard'));

    const postForm = document.getElementById('post-form');
    postForm.addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(e) {
    e.preventDefault();

    const titleInput = document.getElementById('post-title');
    const bodyInput = document.getElementById('post-body');
    const titleError = document.getElementById('post-title-error');
    const bodyError = document.getElementById('post-body-error');

    const isTitleValid = titleInput.checkValidity();
    const isBodyValid = bodyInput.checkValidity();

    titleError.style.display = isTitleValid ? 'none' : 'block';
    bodyError.style.display = isBodyValid ? 'none' : 'block';

    if (!isTitleValid || !isBodyValid) return;

    const postData = {
        title: titleInput.value.trim(),
        body: bodyInput.value.trim()
    };

    if (state.editingPostId) {
        // Update existing post in state
        const index = state.posts.findIndex(p => p.id === state.editingPostId);
        if (index > -1) {
            state.posts[index] = { ...state.posts[index], ...postData };
        }
    } else {
        // Create new post in state (add to the top of the list)
        const newId = Math.max(...state.posts.map(p => p.id)) + 1;
        state.posts.unshift({ id: newId, userId: 1, ...postData });
    }

    navigateTo('/dashboard');
}