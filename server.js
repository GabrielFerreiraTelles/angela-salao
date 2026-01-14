// Servidor HTTP simples para desenvolvimento local
import http from 'http';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import os from 'os';

const PORT = 8000;

const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    // Tratar favicon.ico - retornar 204 No Content para evitar erro 404
    if (req.url === '/favicon.ico') {
        res.writeHead(204, { 'Content-Type': 'image/x-icon' });
        res.end();
        return;
    }

    // Remove query string
    let filePath = '.' + req.url.split('?')[0];
    
    // Default to agendamento.html
    if (filePath === './' || filePath === './index.html') {
        filePath = './agendamento.html';
    }
    
    // Corrigir caminhos que começam com ./js/ ou ./css/
    if (filePath.startsWith('./js/') || filePath.startsWith('./css/')) {
        // Já está correto
    }

    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - Arquivo não encontrado</h1>', 'utf-8');
            } else {
                res.writeHead(500);
                res.end(`Erro do servidor: ${error.code}`, 'utf-8');
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

// Função para obter IP local
function getLocalIPAddress() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Ignorar endereços internos e não-IPv4
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

server.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIPAddress();
    const localUrl = `http://localhost:${PORT}`;
    const networkUrl = `http://${localIP}:${PORT}`;
    
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🚀 SERVIDOR RODANDO!`);
    console.log(`${'='.repeat(60)}`);
    console.log(`\n💻 ACESSO LOCAL:`);
    console.log(`📄 AGENDAMENTO: ${localUrl}/agendamento.html`);
    console.log(`⚙️  ADMIN: ${localUrl}/admin.html`);
    console.log(`\n📱 ACESSO PELA REDE (Celular/Tablet):`);
    console.log(`📄 AGENDAMENTO: ${networkUrl}/agendamento.html`);
    console.log(`⚙️  ADMIN: ${networkUrl}/admin.html`);
    console.log(`\n${'='.repeat(60)}`);
    console.log(`⚠️  IMPORTANTE: Acesse pelo link acima!`);
    console.log(`❌ NÃO abra o arquivo HTML diretamente do explorador!`);
    console.log(`\n📱 Para acessar pelo celular:`);
    console.log(`   1. Certifique-se que está na mesma rede Wi-Fi`);
    console.log(`   2. Acesse: ${networkUrl}/agendamento.html`);
    console.log(`\nPressione Ctrl+C para parar o servidor\n`);
    
    // Abrir automaticamente no navegador
    const startUrl = `${localUrl}/agendamento.html`;
    const command = process.platform === 'win32' 
        ? `start ${startUrl}`
        : process.platform === 'darwin'
        ? `open ${startUrl}`
        : `xdg-open ${startUrl}`;
    
    exec(command, (error) => {
        if (error) {
            console.log(`\nNavegador não abriu automaticamente.`);
            console.log(`Por favor, abra manualmente: ${startUrl}\n`);
        }
    });
});

