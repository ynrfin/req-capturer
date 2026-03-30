let ws;
let reconnectAttempts = 0;
let maxReconnectAttempts = 5;
let baseReconnectDelay = 1000;

function initWebSocket() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = function() {
        console.log('WebSocket connected');
        updateStatus('connected');
        reconnectAttempts = 0;
    };
    
    ws.onmessage = function(event) {
        const request = JSON.parse(event.data);
        renderRequest(request);
    };
    
    ws.onclose = function() {
        console.log('WebSocket disconnected');
        updateStatus('disconnected');
        attemptReconnect();
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
}

function attemptReconnect() {
    if (reconnectAttempts < maxReconnectAttempts) {
        const delay = baseReconnectDelay * Math.pow(2, reconnectAttempts);
        console.log(`Attempting to reconnect in ${delay}ms (attempt ${reconnectAttempts + 1}/${maxReconnectAttempts})`);
        
        setTimeout(() => {
            reconnectAttempts++;
            initWebSocket();
        }, delay);
    } else {
        console.log('Max reconnection attempts reached');
    }
}

function updateStatus(status) {
    const statusDot = document.querySelector('.status-dot');
    const statusText = document.querySelector('.status-text');
    
    statusDot.classList.remove('connected', 'disconnected');
    statusDot.classList.add(status);
    
    statusText.textContent = status === 'connected' ? 'Connected' : 'Disconnected';
}

function renderRequest(request) {
    const container = document.getElementById('requestsContainer');
    const emptyState = container.querySelector('.empty-state');
    
    if (emptyState) {
        emptyState.remove();
    }
    
    const card = document.createElement('div');
    card.className = 'request-card';
    
    const methodClass = `method-${request.method}`;
    const timestamp = new Date(request.timestamp).toLocaleTimeString();
    
    card.innerHTML = `
        <div class="request-header" onclick="toggleDetails('${request.id}')">
            <div>
                <span class="request-method ${methodClass}">${request.method}</span>
                <span class="request-path">${request.path}</span>
            </div>
            <span class="request-timestamp">${timestamp}</span>
        </div>
        <div class="request-details" id="details-${request.id}" style="display: none;">
            ${renderHeaders(request.headers)}
            ${renderQueryParams(request.queryParams)}
            ${renderBody(request.body, request.bodyType)}
            ${request.response ? renderSeparator() : ''}
            ${request.response ? renderResponseHeaders(request.response.headers, request.response.statusCode) : ''}
            ${request.response ? renderResponseBody(request.response.body) : ''}
        </div>
    `;
    
    container.insertBefore(card, container.firstChild);
}

function toggleDetails(id) {
    const details = document.getElementById(`details-${id}`);
    if (details) {
        details.style.display = details.style.display === 'none' ? 'block' : 'none';
    }
}

function renderHeaders(headers) {
    if (!headers || Object.keys(headers).length === 0) return '';

    let html = '<div class="details-section"><div class="details-title">' +
        '<span class="details-icon request-icon">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">' +
        '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 11V5"/><path d="M12 5l-4 4"/><path d="M16 9l-4-4"/>' +
        '<path d="M4 20h16"/>' +
        '<path d="M8 20v-4"/><path d="M12 20v-8"/><path d="M16 20v-6"/>' +
        '</g></svg></span>Headers</div><div class="details-content">';

    for (const [key, values] of Object.entries(headers)) {
        const value = Array.isArray(values) ? values.join(', ') : values;
        html += `<div class="key-value-pair"><span class="key">${key}:</span><span class="value">${escapeHtml(value)}</span></div>`;
    }

    html += '</div></div>';
    return html;
}

function renderQueryParams(params) {
    if (!params || Object.keys(params).length === 0) return '';

    let html = '<div class="details-section"><div class="details-title">' +
        '<span class="details-icon request-icon">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">' +
        '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 11V5"/><path d="M12 5l-4 4"/><path d="M16 9l-4-4"/>' +
        '<path d="M4 20h16"/>' +
        '<path d="M8 20v-4"/><path d="M12 20v-8"/><path d="M16 20v-6"/>' +
        '</g></svg></span>Query Parameters</div><div class="details-content">';

    for (const [key, values] of Object.entries(params)) {
        const value = Array.isArray(values) ? values.join(', ') : values;
        html += `<div class="key-value-pair"><span class="key">${key}:</span><span class="value">${escapeHtml(value)}</span></div>`;
    }

    html += '</div></div>';
    return html;
}

function renderBody(body, bodyType) {
    if (!body || body.length === 0) return '';

    let bodyContent;
    if (bodyType === 'json') {
        try {
            const parsed = JSON.parse(body);
            bodyContent = JSON.stringify(parsed, null, 2);
        } catch (e) {
            bodyContent = body;
        }
    } else {
        bodyContent = body;
    }

    return `
        <div class="details-section">
            <div class="details-title">
                <span class="details-icon request-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                        <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 11V5"/><path d="M12 5l-4 4"/><path d="M16 9l-4-4"/>
                            <path d="M4 20h16"/>
                            <path d="M8 20v-4"/><path d="M12 20v-8"/><path d="M16 20v-6"/>
                        </g>
                    </svg>
                </span>
                Body (${bodyType})
            </div>
            <div class="details-content">${escapeHtml(bodyContent)}</div>
        </div>
    `;
}

function renderSeparator() {
    return `
        <div class="details-separator">
            <div class="separator-line"></div>
        </div>
    `;
}

function renderResponseHeaders(headers, statusCode) {
    if (!headers || Object.keys(headers).length === 0) return '';

    let html = '<div class="details-section">' +
        '<div class="details-title">' +
        '<span class="details-icon response-icon">' +
        '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" style="transform: scaleY(-1);">' +
        '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 13v6"/><path d="M12 19l4-4"/><path d="M8 15l4 4"/>' +
        '<path d="M4 4h16"/>' +
        '<path d="M8 4v4"/><path d="M12 4v8"/><path d="M16 4v6"/>' +
        '</g></svg></span>' +
        `Response Headers <span class="status-code status-${statusCode}">${statusCode}</span></div>` +
        '<div class="details-content">';

    for (const [key, values] of Object.entries(headers)) {
        const value = Array.isArray(values) ? values.join(', ') : values;
        html += `<div class="key-value-pair"><span class="key">${key}:</span><span class="value">${escapeHtml(value)}</span></div>`;
    }

    html += '</div></div>';
    return html;
}

function renderResponseBody(body) {
    if (!body || body.length === 0) return '';

    let bodyContent;
    try {
        const parsed = JSON.parse(body);
        bodyContent = JSON.stringify(parsed, null, 2);
    } catch (e) {
        bodyContent = body;
    }

    return `
        <div class="details-section">
            <div class="details-title">
                <span class="details-icon response-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" style="transform: scaleY(-1);">
                        <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 13v6"/><path d="M12 19l4-4"/><path d="M8 15l4 4"/>
                            <path d="M4 4h16"/>
                            <path d="M8 4v4"/><path d="M12 4v8"/><path d="M16 4v6"/>
                        </g>
                    </svg>
                </span>
                Response Body
            </div>
            <div class="details-content">${escapeHtml(bodyContent)}</div>
        </div>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addHeaderRow(name = '', value = '') {
    const container = document.getElementById('headersContainer');
    const row = document.createElement('div');
    row.className = 'header-row';
    
    row.innerHTML = `
        <input type="text" class="header-name" placeholder="Header Name" value="${escapeHtml(name)}">
        <input type="text" class="header-value" placeholder="Header Value" value="${escapeHtml(value)}">
        <button type="button" onclick="removeHeaderRow(this)">×</button>
    `;
    
    container.appendChild(row);
}

function removeHeaderRow(button) {
    button.parentElement.remove();
}

document.getElementById('addHeaderBtn').addEventListener('click', () => {
    addHeaderRow();
});

document.getElementById('clearBtn').addEventListener('click', () => {
    const container = document.getElementById('requestsContainer');
    container.innerHTML = `
        <div class="empty-state">
            <h3>No requests yet</h3>
            <p>Send a request to any endpoint to see it here</p>
        </div>
    `;
});

document.getElementById('responseForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const statusCode = document.getElementById('statusCode').value;
    const body = document.getElementById('responseBody').value;
    
    const headers = {};
    const headerRows = document.querySelectorAll('.header-row');
    
    headerRows.forEach(row => {
        const name = row.querySelector('.header-name').value.trim();
        const value = row.querySelector('.header-value').value.trim();
        if (name && value) {
            headers[name] = value;
        }
    });
    
    const response = await fetch('/send-response', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            statusCode: parseInt(statusCode),
            headers: headers,
            body: body,
        }),
    });
    
    if (response.ok()) {
        updateResponseStatus(true, parseInt(statusCode));
    }
});

document.getElementById('clearResponseBtn').addEventListener('click', async () => {
    const response = await fetch('/clear-response', {
        method: 'POST',
    });
    
    if (response.ok()) {
        updateResponseStatus(false);
    }
});

async function loadResponseConfig() {
    const response = await fetch('/response-config');
    if (response.ok()) {
        const config = await response.json();
        if (config.active) {
            document.getElementById('statusCode').value = config.statusCode;
            document.getElementById('responseBody').value = config.body;
            
            const headersContainer = document.getElementById('headersContainer');
            headersContainer.innerHTML = '';
            
            for (const [name, value] of Object.entries(config.headers)) {
                addHeaderRow(name, value);
            }
            
            updateResponseStatus(true, config.statusCode);
        }
    }
}

function updateResponseStatus(active, statusCode) {
    const statusDiv = document.getElementById('responseStatus');
    const clearBtn = document.getElementById('clearResponseBtn');
    const statusText = document.getElementById('responseStatusText');
    
    if (active) {
        statusDiv.style.display = 'flex';
        clearBtn.style.display = 'block';
        statusText.textContent = `Active: ${statusCode}`;
    } else {
        statusDiv.style.display = 'none';
        clearBtn.style.display = 'none';
    }
}

document.getElementById('howToBtn').addEventListener('click', () => {
    const section = document.getElementById('howToSection');
    section.classList.toggle('expanded');
});

window.addEventListener('load', () => {
    const serverAddress = document.getElementById('serverAddress');
    serverAddress.textContent = window.location.protocol + '//' + window.location.host;
    
    initWebSocket();
    loadResponseConfig();
    
    const container = document.getElementById('requestsContainer');
    container.innerHTML = `
        <div class="empty-state">
            <h3>No requests yet</h3>
            <p>Send a request to any endpoint to see it here</p>
        </div>
    `;
});
