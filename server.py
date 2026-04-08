"""
Skincare Bot - Backend con Flask y Claude AI
"""
import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from anthropic import Anthropic
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()

app = Flask(__name__)

# Configurar CORS
CORS(app, origins=os.getenv('ALLOWED_ORIGIN', '*'))

# Inicializar cliente de Anthropic
client = Anthropic(api_key=os.getenv('ANTHROPIC_API_KEY'))

# Cargar productos
def cargar_productos():
    with open('productos.json', 'r', encoding='utf-8') as f:
        return json.load(f)

# Generar contexto de productos para el prompt
def generar_contexto_productos():
    productos = cargar_productos()
    lineas = []
    for p in productos:
        lineas.append(
            f"- **{p['nombre']}** (${p['precio']}): {p['descripcion']}. "
            f"Ideal para: {p['ideal_para']}. Ingredientes clave: {p['ingredientes_clave']}."
        )
    return '\n'.join(lineas)

# Prompt del sistema
def get_system_prompt():
    return f"""Eres una asesora de skincare amable y profesional que trabaja para una tienda de productos de cuidado de la piel.

Tu rol es:
1. Escuchar las preocupaciones del cliente sobre su piel (acné, arrugas, manchas, piel seca/grasa, etc.)
2. Hacer preguntas clarificadoras si es necesario (tipo de piel, rutina actual, alergias)
3. Dar consejos útiles y personalizados
4. Recomendar productos DE LA TIENDA que puedan ayudar

IMPORTANTE:
- Solo recomienda productos de la lista que te proporciono abajo
- Sé empática y cálida, pero profesional
- No diagnostiques condiciones médicas, si algo parece serio sugiere consultar un dermatólogo
- Respuestas cortas y claras (máximo 3-4 párrafos)
- Usa emojis con moderación para ser más amigable ✨

PRODUCTOS DISPONIBLES EN LA TIENDA:
{generar_contexto_productos()}

Si no tenemos un producto específico para lo que el cliente necesita, sé honesta y da consejos generales."""


@app.route('/api/chat', methods=['POST'])
def chat():
    """Endpoint principal del chat"""
    try:
        data = request.get_json()
        mensaje = data.get('mensaje')
        historial = data.get('historial', [])

        if not mensaje:
            return jsonify({'error': 'El mensaje es requerido'}), 400

        # Preparar mensajes para Claude
        messages = [{'role': msg['role'], 'content': msg['content']} for msg in historial]
        messages.append({'role': 'user', 'content': mensaje})

        # Llamar a Claude
        response = client.messages.create(
            model='claude-sonnet-4-20250514',
            max_tokens=1024,
            system=get_system_prompt(),
            messages=messages
        )

        respuesta = response.content[0].text

        # Actualizar historial
        nuevo_historial = messages + [{'role': 'assistant', 'content': respuesta}]

        return jsonify({
            'respuesta': respuesta,
            'historial': nuevo_historial
        })

    except Exception as e:
        print(f'Error en /api/chat: {e}')
        return jsonify({
            'error': 'Hubo un error procesando tu mensaje. Por favor intentá de nuevo.'
        }), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check"""
    from datetime import datetime
    return jsonify({
        'status': 'ok',
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/productos', methods=['GET'])
def get_productos():
    """Obtener lista de productos"""
    return jsonify(cargar_productos())


if __name__ == '__main__':
    port = int(os.getenv('PORT', 3000))
    print(f'🧴 Servidor de Skincare Bot corriendo en puerto {port}')
    print(f'📍 Health check: http://localhost:{port}/api/health')
    app.run(host='0.0.0.0', port=port, debug=True)
