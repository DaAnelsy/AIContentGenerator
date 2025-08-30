import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ContentGenerator = () => {
  const [formData, setFormData] = useState({
    type: 'post_social',
    topic: '',
    tone: 'profesional',
    length: 'medio'
  });
  
  const [templates, setTemplates] = useState({});
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    // Cargar templates disponibles
    const loadTemplates = async () => {
      try {
        const response = await axios.get('/api/templates');
        setTemplates(response.data);
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    };
    
    loadTemplates();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.topic.trim()) {
      setError('Por favor ingresa un tema');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');
    setCopySuccess(false);

    try {
      const response = await axios.post('/api/generate', formData);
      
      if (response.data.success) {
        setResult(response.data.content);
      } else {
        setError(response.data.error || 'Error al generar contenido');
      }
    } catch (error) {
      setError(
        error.response?.data?.error || 
        'Error de conexión. Verifica que el servidor esté funcionando.'
      );
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  return (
    <div className="generator-card">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="topic">
            <i className="fas fa-lightbulb"></i> Tema o Palabra Clave
          </label>
          <input
            type="text"
            id="topic"
            name="topic"
            className="form-control"
            value={formData.topic}
            onChange={handleInputChange}
            placeholder="Ej: marketing digital, inteligencia artificial, recetas saludables..."
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="type">
              <i className="fas fa-file-alt"></i> Tipo de Contenido
            </label>
            <select
              id="type"
              name="type"
              className="form-control"
              value={formData.type}
              onChange={handleInputChange}
            >
              {Object.entries(templates).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tone">
              <i className="fas fa-palette"></i> Tono
            </label>
            <select
              id="tone"
              name="tone"
              className="form-control"
              value={formData.tone}
              onChange={handleInputChange}
            >
              <option value="profesional">Profesional</option>
              <option value="casual">Casual</option>
              <option value="creativo">Creativo</option>
              <option value="persuasivo">Persuasivo</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="length">
              <i className="fas fa-ruler"></i> Longitud
            </label>
            <select
              id="length"
              name="length"
              className="form-control"
              value={formData.length}
              onChange={handleInputChange}
            >
              <option value="corto">Corto</option>
              <option value="medio">Medio</option>
              <option value="largo">Largo</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn" disabled={loading}>
          {loading ? (
            <>
              <div className="loading"></div>
              Generando...
            </>
          ) : (
            <>
              <i className="fas fa-magic"></i>
              Generar Contenido
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="error-message">
          <i className="fas fa-exclamation-circle"></i> {error}
        </div>
      )}

      {result && (
        <div className="result-section">
          <div className="result-header">
            <h3>
              <i className="fas fa-check-circle"></i> Contenido Generado
            </h3>
            <button onClick={copyToClipboard} className="copy-btn">
              <i className="fas fa-copy"></i> Copiar
            </button>
          </div>
          
          {copySuccess && (
            <div className="success-message">
              <i className="fas fa-check"></i> ¡Contenido copiado al portapapeles!
            </div>
          )}
          
          <div className="result-content">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContentGenerator;