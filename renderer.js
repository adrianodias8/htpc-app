const grid = document.getElementById('app-grid');
const addModal = document.getElementById('add-app-modal');
const appNameInput = document.getElementById('app-name-input');
const appListContainer = document.getElementById('app-list-container');
const confirmAddBtn = document.getElementById('confirm-add');
const cancelAddBtn = document.getElementById('cancel-add');

// State
const defaultApps = [];

let apps = JSON.parse(localStorage.getItem('htpc-apps')) || [...defaultApps];
// Ensure 'add' tile is always at the end and not duplicated in storage if possible, 
// but easier to just append it for rendering.
apps = apps.filter(a => a.type !== 'add');
apps.push({ type: 'add' });

function saveApps() {
    const appsToSave = apps.filter(a => a.type !== 'add');
    localStorage.setItem('htpc-apps', JSON.stringify(appsToSave));
}

let focusedIndex = 0;
let isModalOpen = false;

// Initialization
function render() {
    grid.innerHTML = '';
    apps.forEach((app, index) => {
        const tile = document.createElement('div');
        tile.className = `tile ${index === focusedIndex ? 'focused' : ''}`;

        if (app.type === 'add') {
            tile.classList.add('tile-add');
            tile.innerHTML = `
                <div class="tile-icon">➕</div>
                <div class="tile-label">Add App</div>
            `;
        } else {
            let iconContent;
            if (app.icon && app.icon.startsWith('data:')) {
                iconContent = `<img src="${app.icon}" class="tile-icon-img" alt="${app.name}" />`;
            } else {
                iconContent = `<div class="tile-icon">${app.icon || '📱'}</div>`;
            }

            tile.innerHTML = `
                ${iconContent}
                <div class="tile-label">${app.name}</div>
            `;
        }

        tile.onclick = () => activateTile(index);
        grid.appendChild(tile);
    });

    // Ensure focused tile is in view
    const focusedTile = grid.children[focusedIndex];
    if (focusedTile) {
        focusedTile.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function activateTile(index) {
    const app = apps[index];
    if (app.type === 'add') {
        openModal();
    } else {
        // Launch App
        window.electronAPI.launchApp(app.name)
            .then(msg => console.log(msg))
            .catch(err => alert(`Error: ${err}`));
    }
}

function handleKey(e) {
    if (isModalOpen) {
        if (e.key === 'Escape') closeModal();
        if (e.key === 'Enter') confirmAdd();
        return;
    }

    const columns = getColumnsCount();

    switch (e.key) {
        case 'ArrowRight':
            focusedIndex = (focusedIndex + 1) % apps.length;
            break;
        case 'ArrowLeft':
            focusedIndex = (focusedIndex - 1 + apps.length) % apps.length;
            break;
        case 'ArrowDown':
            if (focusedIndex + columns < apps.length) focusedIndex += columns;
            break;
        case 'ArrowUp':
            if (focusedIndex - columns >= 0) focusedIndex -= columns;
            break;
        case 'Enter':
            activateTile(focusedIndex);
            break;
        case 'Escape':
            window.electronAPI.quit();
            break;
        case 'm':
        case 'M':
            window.electronAPI.minimize();
            break;
        case 'Delete':
        case 'Backspace':
            removeApp(focusedIndex);
            break;
    }
    render();
}

function getColumnsCount() {
    const gridStyle = window.getComputedStyle(grid);
    return gridStyle.gridTemplateColumns.split(' ').length;
}

function removeApp(index) {
    const app = apps[index];
    // Don't allow removing the "Add App" tile
    if (app.type === 'add') return;

    // Remove from array
    apps.splice(index, 1);

    // Adjust focus if needed
    if (focusedIndex >= apps.length) {
        focusedIndex = apps.length - 1;
    }

    // Save and re-render
    saveApps();
    render();
}

// Modal Logic
async function openModal() {
    isModalOpen = true;
    addModal.classList.remove('hidden');
    // appNameInput.focus(); // No longer using text input primarily

    // Load apps
    appListContainer.innerHTML = 'Loading apps...';
    try {
        const systemApps = await window.electronAPI.getApps();
        renderAppList(systemApps);
    } catch (err) {
        appListContainer.innerHTML = 'Failed to load apps.';
        console.error(err);
    }
}

function renderAppList(systemApps) {
    appListContainer.innerHTML = '';
    const ul = document.createElement('ul');
    ul.className = 'app-list';

    // Sort alphabetically
    systemApps.sort((a, b) => a.name.localeCompare(b.name));

    systemApps.forEach(app => {
        const li = document.createElement('li');
        li.textContent = app.name;
        li.tabIndex = 0; // Make focusable
        li.onclick = () => selectApp(app);
        li.onkeydown = (e) => {
            if (e.key === 'Enter') selectApp(app);
        };
        ul.appendChild(li);
    });
    appListContainer.appendChild(ul);

    // Focus first item
    if (ul.firstChild) ul.firstChild.focus();
}

async function selectApp(appData) {
    // Fetch icon using new shell-based extraction
    let icon = '📱';
    try {
        const iconData = await window.electronAPI.getAppIcon(appData.path);
        if (iconData) {
            icon = iconData;
        }
    } catch (e) {
        console.warn('Could not fetch icon, using fallback:', e);
    }

    // Add to apps
    // Add before the last 'add' tile
    apps.splice(apps.length - 1, 0, { name: appData.name, icon: icon });
    saveApps();
    closeModal();
    render();
}

function closeModal() {
    isModalOpen = false;
    addModal.classList.add('hidden');
    appNameInput.value = '';
    // Return focus to grid
    render();
}

function confirmAdd() {
    const name = appNameInput.value.trim();
    if (name) {
        // Add before the last 'add' tile
        apps.splice(apps.length - 1, 0, { name, icon: '📱' });
        saveApps();
        closeModal();
        render();
    }
}

// Event Listeners
document.addEventListener('keydown', handleKey);
// confirmAddBtn.onclick = confirmAdd; // Deprecated manual add for now, or keep as fallback?
// Keeping manual add hidden or optional would be good, but for now we replace with list selection.
cancelAddBtn.onclick = closeModal;

// Initial Render
render();
