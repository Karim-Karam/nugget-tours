
import { state } from '../state.js';
import { fetchPosts } from '../api.js';
import { logout } from './auth.js';
import { navigateTo } from '../router.js';

// --- MAIN RENDER FUNCTION ---
export async function renderDashboard(container) {

    container.innerHTML = `
        <div id="dashboard-page">
            <aside class="sidebar">
                <div>
                    <h2>Dashboard</h2>
                    <nav>
                        <a href="#" class="nav-link active" data-target="posts-view">Posts</a>
                    </nav>
                </div>
            </aside>
            <div class="dashboard-container">
                <header>
                    <h1 id="page-title">Posts</h1>
                    <button id="logout-btn" class="btn btn-secondary">Logout</button>
                </header>
                <main id="dashboard-main-content">
                    </main>
            </div>
        </div>
    `;


    renderPostsListView(document.getElementById('dashboard-main-content'));


    document.getElementById('logout-btn').addEventListener('click', logout);


    if (state.posts.length === 0 && !state.isLoading) {
        try {
            state.isLoading = true;
            render();
            const postsData = await fetchPosts();
            state.posts = postsData;
        } catch (error) {
            state.error = `Failed to fetch posts: ${error.message}. Please try again later.`;
        } finally {
            state.isLoading = false;
            render();
        }
    } else {
        render();
    }
}


function renderPostsListView(container) {
    container.innerHTML = `
        <div class="toolbar">
            <div class="search-container">
                <span class="search-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                </span>
                <input type="search" id="search-input" placeholder="Search by title or body..." value="${state.searchQuery}">
            </div>
            <button id="add-post-btn" class="btn">Add New Post</button>
        </div>
        <div class="table-container">
            <table>
                <thead>
                    <tr>
                        <th class="sortable" data-sort="id">ID <span class="sort-icon"></span></th>
                        <th class="sortable" data-sort="title">Title <span class="sort-icon"></span></th>
                        <th>Body</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="posts-table-body"></tbody>
            </table>
            <div id="message-container" class="message-container" style="display: none;"></div>
        </div>
        <div class="pagination-controls">
            <div class="page-size-selector">
                <label for="page-size">Items per page:</label>
                <select id="page-size">
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                </select>
            </div>
            <div class="pagination-info">
                <span id="page-info"></span>
            </div>
            <div class="pagination-buttons">
                <button id="prev-page-btn" class="btn btn-secondary" disabled>Previous</button>
                <button id="next-page-btn" class="btn btn-secondary" disabled>Next</button>
            </div>
        </div>
    `;

    // Set the selected page size from state
    document.getElementById('page-size').value = state.pageSize;
    setupEventListeners();
}

// --- CORE LOGIC & RENDERING --- (Moved from the original file)
function render() {
    updateMessageContainer();

    // Filter
    let processedPosts = state.posts;
    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        processedPosts = state.posts.filter(
            post => post.title.toLowerCase().includes(query) || post.body.toLowerCase().includes(query)
        );
    }
    state.filteredPosts = processedPosts;

    // Sort
    state.filteredPosts.sort((a, b) => {
        const valA = state.sortColumn === 'title' ? a.title.toLowerCase() : a.id;
        const valB = state.sortColumn === 'title' ? b.title.toLowerCase() : b.id;
        if (valA < valB) return state.sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return state.sortDirection === 'asc' ? 1 : -1;
        return 0;
    });
    updateSortIcons();

    // Paginate
    const startIndex = (state.currentPage - 1) * state.pageSize;
    const paginatedPosts = state.filteredPosts.slice(startIndex, startIndex + state.pageSize);

    // Render UI
    renderTable(paginatedPosts);
    renderPagination();
}

function renderTable(postsToRender) {
    const tableBody = document.getElementById('posts-table-body');
    if (!tableBody || document.getElementById('message-container').style.display === 'block') {
        if (tableBody) tableBody.innerHTML = '';
        return;
    }
    tableBody.innerHTML = postsToRender.map(post => `
        <tr>
            <td>${post.id}</td>
            <td>${post.title}</td>
            <td>${post.body.substring(0, 80)}${post.body.length > 80 ? '...' : ''}</td>
            <td><button class="edit-btn" data-id="${post.id}">Edit</button></td>
        </tr>
    `).join('');
}

function renderPagination() {
    const pageInfo = document.getElementById('page-info');
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');

    if (!pageInfo) return;

    const totalItems = state.filteredPosts.length;
    const totalPages = Math.ceil(totalItems / state.pageSize) || 1;

    if (totalItems === 0) {
        pageInfo.textContent = 'Showing 0 of 0 items';
    } else {
        const startItem = (state.currentPage - 1) * state.pageSize + 1;
        const endItem = Math.min(startItem + state.pageSize - 1, totalItems);
        pageInfo.textContent = `Showing ${startItem}-${endItem} of ${totalItems} items`;
    }
    prevPageBtn.disabled = state.currentPage <= 1;
    nextPageBtn.disabled = state.currentPage >= totalPages;
}

function updateSortIcons() {
    document.querySelectorAll('.sortable').forEach(header => {
        const icon = header.querySelector('.sort-icon');
        if (header.dataset.sort === state.sortColumn) {
            header.classList.add('active');
            icon.innerHTML = state.sortDirection === 'asc' ? '&#9650;' : '&#9660;';
        } else {
            header.classList.remove('active');
            icon.innerHTML = '';
        }
    });
}

function updateMessageContainer() {
    const container = document.getElementById('message-container');
    if (!container) return;

    if (state.isLoading) {
        container.style.display = 'block';
        container.innerHTML = '<h3>Loading posts...</h3>';
        return;
    }
    if (state.error) {
        container.style.display = 'block';
        container.innerHTML = `<h3>Error</h3><p>${state.error}</p>`;
        return;
    }
    if (state.filteredPosts.length === 0 && state.searchQuery) {
        container.style.display = 'block';
        container.innerHTML = `<h3>No Results</h3><p>Your search for "${state.searchQuery}" did not match any posts.</p>`;
        return;
    }
    if (state.posts.length === 0) {
        container.style.display = 'block';
        container.innerHTML = `<h3>No Posts Available</h3>`;
        return;
    }
    container.style.display = 'none';
}


// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Search
    document.getElementById('search-input').addEventListener('input', e => {
        state.searchQuery = e.target.value;
        state.currentPage = 1;
        render();
    });

    // Add Post Button
    document.getElementById('add-post-btn').addEventListener('click', () => {
        navigateTo('/post/add');
    });

    // Sorting
    document.querySelectorAll('.sortable').forEach(header => {
        header.addEventListener('click', e => {
            const newSortColumn = e.currentTarget.dataset.sort;
            if (state.sortColumn === newSortColumn) {
                state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                state.sortColumn = newSortColumn;
                state.sortDirection = 'asc';
            }
            render();
        });
    });

    // Edit Post (Event Delegation)
    document.getElementById('posts-table-body').addEventListener('click', e => {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.dataset.id;
            navigateTo(`/post/edit/${id}`);
        }
    });

    // Pagination
    document.getElementById('page-size').addEventListener('change', e => {
        state.pageSize = parseInt(e.target.value, 10);
        state.currentPage = 1;
        render();
    });
    document.getElementById('prev-page-btn').addEventListener('click', () => {
        if (state.currentPage > 1) {
            state.currentPage--;
            render();
        }
    });
    document.getElementById('next-page-btn').addEventListener('click', () => {
        const totalPages = Math.ceil(state.filteredPosts.length / state.pageSize);
        if (state.currentPage < totalPages) {
            state.currentPage++;
            render();
        }
    });
}