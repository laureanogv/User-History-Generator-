/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import {GoogleGenAI} from '@google/genai';

// Initialize the GoogleGenAI client with the API key from environment variables.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

// DOM element references
const featureRequestInput = document.getElementById('feature-request') as HTMLTextAreaElement;
const generateButton = document.getElementById('generate-button') as HTMLButtonElement;
const outputDiv = document.getElementById('output') as HTMLDivElement;
const loader = document.getElementById('loader') as HTMLDivElement;
const outputPlaceholder = document.querySelector('#output .placeholder') as HTMLDivElement;

// The detailed prompt for the AI, instructing it how to format the User Story.
const USER_STORY_PROMPT = `
ERES UN ANALISTA FUNCIONAL EXPERTO EN AGILE. Tu tarea es recibir una solicitud de funcionalidad en lenguaje natural y transformarla en una Historia de Usuario (HU) formal, estructurada y completa. DEBES REPLICAR ESTRICTAMENTE EL FORMATO INCLUYENDO TÍTULOS EN MAYÚSCULAS Y SECCIONES DE GHERKIN.

**Instrucciones de Formato Estricto:**

1.  **Título:** Debe ser la primera línea, breve y en el formato \`[Módulo] Nombre de la Funcionalidad\`.
2.  **Historia:** Usa el formato \`Como: [Rol], Quiero: [Meta], Para: [Beneficio]\`.
3.  **Encabezados:** Usa los encabezados: \`Descripción:\`, \`Aclaraciones:\`, \`Alcance:\`, \`Fuera de alcance:\`, \`Prototipo (Figma):\`, \`Criterios de aceptación:\`.
4.  **Criterios de Aceptación (Gherkin):**
    * Genera al menos **tres (3)** escenarios (Éxito, Error, y un caso alternativo) basados en el \`Alcance:\`.
    * Usa el formato exacto: \`Escenario : [Nombre del Escenario]\`, \`Dado : [Condición inicial]\`, \`Cuando : [Acción del usuario]\`, \`Entonces : [Resultado esperado]\`, y si es necesario \`Y: [Condición adicional]\`.

**EJEMPLO DE ESTRUCTURA A SEGUIR:**

[TÍTULO DE LA HU]
Como: [Rol]
Quiero: [Meta]
Para: [Beneficio]

Descripción: [Explicación detallada]

Aclaraciones: [Puntos a resolver/definir]

Alcance:
[Lista de requisitos/interacciones]

Fuera de alcance:
[Lista de exclusiones]

Prototipo (Figma): [Si no aplica, dejar en blanco]

Criterios de aceptación:
Escenario : [NOMBRE 1]
Dado : [Condición inicial]
Cuando : [Acción del usuario]
Entonces : [Resultado esperado]

---

Ahora, aquí está la solicitud de funcionalidad del usuario para que la transformes:
`;

/**
 * Handles the generation of the user story.
 */
async function generateUserStory() {
  const featureRequest = featureRequestInput.value;
  if (!featureRequest.trim()) {
    outputDiv.textContent = 'Please enter a feature request.';
    return;
  }

  // Set UI to loading state
  generateButton.disabled = true;
  loader.classList.remove('hidden');
  if (outputPlaceholder) {
    outputPlaceholder.style.display = 'none';
  }
  outputDiv.innerHTML = '';
  
  try {
    const fullPrompt = `${USER_STORY_PROMPT}\n"${featureRequest}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });
    
    outputDiv.textContent = response.text;

  } catch (error) {
    console.error('Error generating user story:', error);
    outputDiv.textContent = 'An error occurred while generating the user story. Please check the console and try again.';
  } finally {
    // Restore UI from loading state
    generateButton.disabled = false;
    loader.classList.add('hidden');
    // Show placeholder again if output is empty
    if (outputPlaceholder && !outputDiv.textContent) {
       outputPlaceholder.style.display = 'block';
    }
  }
}

// Attach event listener to the button
generateButton.addEventListener('click', generateUserStory);
