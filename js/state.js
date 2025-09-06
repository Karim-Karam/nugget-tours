export const state = {
    posts: [],
    filteredPosts: [],
    currentPage: 1,
    pageSize: 10,
    sortColumn: 'id',
    sortDirection: 'asc',
    searchQuery: '',
    isLoading: false,
    error: null,
    editingPostId: null,
};

export function resetState() {
    state.posts = [];
    state.filteredPosts = [];
    state.currentPage = 1;
    state.searchQuery = '';
    state.editingPostId = null;
    state.isLoading = false;
    state.error = null;
}