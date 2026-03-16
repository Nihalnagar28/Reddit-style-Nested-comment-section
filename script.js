
class CommentNode {
    constructor(id, text, parent = null) {
        this.id = id;
        this.text = text;
        this.parent = parent;
        this.children = [];
    }
}

class CommentTree {
    constructor() {
        this.root = [];
        this.idCounter = 1;
    }
    addComment(text, parentId = null) {
        const node = new CommentNode(this.idCounter++, text, parentId);
        if (parentId === null) {
            this.root.push(node);
        } else {
            const parent = this.findNode(this.root, parentId);
            if (parent) {
                parent.children.push(node);
            }
        }
        return node;
    }
    findNode(nodes, id) {
        for (const node of nodes) {
            if (node.id === id) return node;
            const found = this.findNode(node.children, id);
            if (found) return found;
        }
        return null;
    }
    deleteComment(id) {
        const deleteFromArray = (arr) => {
            for (let i = arr.length - 1; i >= 0; i--) {
                if (arr[i].id === id) {
                    arr.splice(i, 1);
                    return true;
                }
                if (arr[i].children && arr[i].children.length > 0) {
                    if (deleteFromArray(arr[i].children)) {
                        return true;
                    }
                }
            }
            return false;
        };
        deleteFromArray(this.root);
    }
    editComment(id, newText) {
        const node = this.findNode(this.root, id);
        if (node) {
            node.text = newText;
            return true;
        }
        return false;
    }
}

const commentTree = new CommentTree();
const commentsSection = document.getElementById('comments-section');
const newCommentForm = document.getElementById('new-comment-form');
const commentInput = document.getElementById('comment-input');

function renderComments(nodes, container, level = 0) {
    nodes.forEach(node => {
        const div = document.createElement('div');
        div.className = 'comment' + (level > 0 ? ' nested' : '');
        div.innerHTML = `
            <div class="meta">Comment #${node.id}</div>
            <div class="comment-content">
                <span class="comment-text">${node.text}</span>
                <div class="comment-actions">
                    <button class="edit-btn" data-id="${node.id}">Edit</button>
                    <button class="delete-btn" data-id="${node.id}">Delete</button>
                    <button class="reply-btn" data-id="${node.id}">Reply</button>
                </div>
            </div>
            <div class="edit-form-container"></div>
            <div class="reply-form-container"></div>
        `;
        container.appendChild(div);
        if (node.children.length > 0) {
            renderComments(node.children, div, level + 1);
        }
    });
}

function refreshComments() {
    commentsSection.innerHTML = '';
    renderComments(commentTree.root, commentsSection);
}

newCommentForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const text = commentInput.value.trim();
    if (text) {
        commentTree.addComment(text);
        commentInput.value = '';
        refreshComments();
    }
});

commentsSection.addEventListener('click', function(e) {
    const target = e.target;
    const commentId = parseInt(target.getAttribute('data-id'));
    const commentDiv = target.closest('.comment');

    if (target.classList.contains('reply-btn')) {
        const replyContainer = commentDiv.querySelector('.reply-form-container');
        let replyForm = replyContainer.querySelector('.reply-form');
        
        if (!replyForm) {
            replyForm = document.createElement('form');
            replyForm.className = 'reply-form';
            replyForm.innerHTML = `
                <input type="text" class="reply-input" placeholder="Reply..." required>
                <button type="submit">Reply</button>
                <button type="button" class="cancel-btn">Cancel</button>
            `;
            
            replyForm.addEventListener('submit', function(ev) {
                ev.preventDefault();
                const input = replyForm.querySelector('.reply-input');
                const replyText = input.value.trim();
                if (replyText) {
                    commentTree.addComment(replyText, commentId);
                    refreshComments();
                }
            });

            replyForm.querySelector('.cancel-btn').addEventListener('click', () => {
                replyContainer.innerHTML = '';
            });

            replyContainer.appendChild(replyForm);
        }
    }
    
    else if (target.classList.contains('edit-btn')) {
        const editContainer = commentDiv.querySelector('.edit-form-container');
        const commentText = commentDiv.querySelector('.comment-text').textContent;
        
        editContainer.innerHTML = `
            <form class="edit-form">
                <input type="text" class="edit-input" value="${commentText}" required>
                <button type="submit">Save</button>
                <button type="button" class="cancel-btn">Cancel</button>
            </form>
        `;

        const editForm = editContainer.querySelector('.edit-form');
        editForm.addEventListener('submit', function(ev) {
            ev.preventDefault();
            const input = editForm.querySelector('.edit-input');
            const newText = input.value.trim();
            if (newText) {
                commentTree.editComment(commentId, newText);
                refreshComments();
            }
        });

        editForm.querySelector('.cancel-btn').addEventListener('click', () => {
            editContainer.innerHTML = '';
        });
    }
    
    else if (target.classList.contains('delete-btn')) {
        if (confirm('Are you sure you want to delete this comment?')) {
            commentTree.deleteComment(commentId);
            refreshComments();
        }
    }
});

refreshComments();
