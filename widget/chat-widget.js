/* ========================================
   WIDGET DE CHAT - SKINCARE BOT
   Copiar este JS en el theme de Tienda Nube
   ======================================== */

(function() {
  'use strict';

  // ⚠️ IMPORTANTE: Cambiar esta URL por la del backend en producción
  const API_URL = 'https://TU-BACKEND-URL.com'; // Ej: https://skincare-bot.railway.app

  // Estado del chat
  let historial = [];
  let isLoading = false;

  // Crear el HTML del widget
  function createWidget() {
    const widgetHTML = `
      <div id="skincare-chat-widget">
        <!-- Botón flotante -->
        <button id="skincare-chat-button" aria-label="Abrir chat de ayuda">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
        </button>

        <!-- Ventana del chat -->
        <div id="skincare-chat-window">
          <div id="skincare-chat-header">
            <div>
              <h3>✨ Asesora de Skincare</h3>
              <p>¿En qué puedo ayudarte hoy?</p>
            </div>
            <button id="skincare-chat-close" aria-label="Cerrar chat">×</button>
          </div>
          
          <div id="skincare-chat-messages">
            <div class="skincare-message bot">
              ¡Hola! 👋 Soy tu asesora de skincare. 
              Contame qué preocupaciones tenés sobre tu piel y te ayudo a encontrar los productos ideales para vos.
            </div>
          </div>

          <div id="skincare-chat-input-area">
            <input 
              type="text" 
              id="skincare-chat-input" 
              placeholder="Escribí tu consulta..." 
              autocomplete="off"
            />
            <button id="skincare-chat-send" aria-label="Enviar mensaje">
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Insertar el widget en el body
    document.body.insertAdjacentHTML('beforeend', widgetHTML);

    // Configurar event listeners
    setupEventListeners();
  }

  // Configurar eventos
  function setupEventListeners() {
    const chatButton = document.getElementById('skincare-chat-button');
    const chatWindow = document.getElementById('skincare-chat-window');
    const closeButton = document.getElementById('skincare-chat-close');
    const input = document.getElementById('skincare-chat-input');
    const sendButton = document.getElementById('skincare-chat-send');

    // Abrir/cerrar chat
    chatButton.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
      if (chatWindow.classList.contains('open')) {
        input.focus();
      }
    });

    closeButton.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });

    // Enviar mensaje
    sendButton.addEventListener('click', sendMessage);
    
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
  }

  // Enviar mensaje
  async function sendMessage() {
    const input = document.getElementById('skincare-chat-input');
    const sendButton = document.getElementById('skincare-chat-send');
    const mensaje = input.value.trim();

    if (!mensaje || isLoading) return;

    // Mostrar mensaje del usuario
    addMessage(mensaje, 'user');
    input.value = '';

    // Deshabilitar mientras se procesa
    isLoading = true;
    sendButton.disabled = true;

    // Mostrar indicador de typing
    const typingId = showTyping();

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          mensaje: mensaje,
          historial: historial
        })
      });

      if (!response.ok) {
        throw new Error('Error en la respuesta del servidor');
      }

      const data = await response.json();
      
      // Actualizar historial
      historial = data.historial;

      // Quitar typing y mostrar respuesta
      removeTyping(typingId);
      addMessage(data.respuesta, 'bot');

    } catch (error) {
      console.error('Error:', error);
      removeTyping(typingId);
      addMessage('Ups, hubo un problema. ¿Podés intentar de nuevo? 🙏', 'bot');
    } finally {
      isLoading = false;
      sendButton.disabled = false;
    }
  }

  // Agregar mensaje al chat
  function addMessage(texto, tipo) {
    const messagesContainer = document.getElementById('skincare-chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `skincare-message ${tipo}`;
    messageDiv.textContent = texto;
    messagesContainer.appendChild(messageDiv);
    
    // Scroll al último mensaje
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Mostrar indicador de typing
  function showTyping() {
    const messagesContainer = document.getElementById('skincare-chat-messages');
    const typingDiv = document.createElement('div');
    const typingId = 'typing-' + Date.now();
    typingDiv.id = typingId;
    typingDiv.className = 'skincare-message bot typing';
    typingDiv.textContent = 'Escribiendo...';
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return typingId;
  }

  // Quitar indicador de typing
  function removeTyping(typingId) {
    const typingDiv = document.getElementById(typingId);
    if (typingDiv) {
      typingDiv.remove();
    }
  }

  // Inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
