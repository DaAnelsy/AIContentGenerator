from flask import Flask, request, jsonify
from flask_cors import CORS
import openai
from config import Config
import json

app = Flask(__name__)
CORS(app)
app.config.from_object(Config)

# Configurar OpenAI
openai.api_key = app.config['OPENAI_API_KEY']

@app.route('/')
def home():
    return jsonify({
        "message": "AI Content Generator API",
        "status": "running"
    })

@app.route('/api/generate', methods=['POST'])
def generate_content():
    try:
        data = request.json
        content_type = data.get('type', 'general')
        topic = data.get('topic', '')
        tone = data.get('tone', 'profesional')
        length = data.get('length', 'medio')
        
        if not topic:
            return jsonify({"error": "El tema es requerido"}), 400
        
        # Crear prompt basado en el tipo de contenido
        prompt = create_prompt(content_type, topic, tone, length)
        
        # Llamada a OpenAI
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "Eres un experto en marketing digital y creación de contenido."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        generated_content = response.choices[0].message.content
        
        return jsonify({
            "success": True,
            "content": generated_content,
            "type": content_type,
            "topic": topic
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

def create_prompt(content_type, topic, tone, length):
    """Crear prompt personalizado según el tipo de contenido"""
    
    tone_map = {
        'profesional': 'profesional y formal',
        'casual': 'casual y amigable',
        'creativo': 'creativo e innovador',
        'persuasivo': 'persuasivo y convincente'
    }
    
    length_map = {
        'corto': '50-100 palabras',
        'medio': '100-200 palabras',
        'largo': '200-300 palabras'
    }
    
    base_prompt = f"Tema: {topic}\nTono: {tone_map.get(tone, tone)}\nLongitud: {length_map.get(length, length)}\n\n"
    
    if content_type == 'post_social':
        return base_prompt + "Crea un post para redes sociales atractivo y engaging. Incluye hashtags relevantes."
    
    elif content_type == 'titulo_blog':
        return base_prompt + "Genera 5 títulos llamativos para un artículo de blog sobre este tema."
    
    elif content_type == 'descripcion_producto':
        return base_prompt + "Escribe una descripción de producto persuasiva que destaque beneficios y características."
    
    elif content_type == 'email_marketing':
        return base_prompt + "Crea el contenido para un email de marketing, incluyendo asunto y cuerpo del mensaje."
    
    elif content_type == 'meta_description':
        return base_prompt + "Genera una meta descripción SEO optimizada (máximo 160 caracteres)."
    
    else:
        return base_prompt + "Genera contenido relevante y útil sobre este tema."

@app.route('/api/templates', methods=['GET'])
def get_templates():
    """Devolver plantillas disponibles"""
    templates = {
        'post_social': 'Post para Redes Sociales',
        'titulo_blog': 'Títulos de Blog',
        'descripcion_producto': 'Descripción de Producto',
        'email_marketing': 'Email Marketing',
        'meta_description': 'Meta Descripción SEO'
    }
    
    return jsonify(templates)

if __name__ == '__main__':
    app.run(debug=True, port=5000)