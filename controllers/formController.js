export class FormController {
    constructor(aiService, translationService, view) {
        this.aiService = aiService;
        this.translationService = translationService;
        this.view = view;
        this.isGenerating = false;
        this.isInitialized = false;
    }

    setupEventListeners() {
        // 1. Sliders de Temperatura e TopK
        this.view.onTemperatureChange((e) => this.view.updateTemperatureDisplay(e.target.value));
        this.view.onTopKChange((e) => this.view.updateTopKDisplay(e.target.value));
        
        // 2. Handlers de Arquivo (Preview e Clique)
        this.view.onFileChange((event) => {
            console.log("Arquivo selecionado, gerando preview...");
            this.view.handleFilePreview(event);
        });

        // Corrigido para usar o ID 'file-upload-btn' do seu HTML
        this.view.onFileButtonClick((e) => {
            if (e) {
                e.preventDefault();
                e.stopImmediatePropagation(); // Evita abrir 2 vezes
            }
            console.log("Botão de arquivo clicado!");
            this.view.triggerFileInput();
        });

        // 3. Envio do Formulário
        this.view.onFormSubmit(async (event) => {
            event.preventDefault();
            if (this.isGenerating) {
                this.stopGeneration();
                return;
            }
            await this.handleSubmit();
        });
    }

    async handleSubmit() {
        /*const question = this.view.getQuestionText();
        if (!question.trim()) return;

        // --- CAPTURA DOS DADOS (Incluindo o File) ---
        const file = this.view.getFile(); 
        const temperature = this.view.getTemperature();
        const topK = this.view.getTopK();

        console.log('Iniciando sessão com:', { question, temperature, topK, hasFile: !!file });

        this.toggleButton(true);
        this.view.setOutput('Iniciando...');

        try {
            if (!this.isInitialized) {
                await this.translationService.initialize();
                this.isInitialized = true;
            }

            // PASSANDO O 'FILE' COMO 4º PARÂMETRO
            const stream = await this.aiService.createSession(
                question,
                temperature,
                topK,
                file 
            );

            let aiResponseBuffer = '';
            this.view.setOutput(''); 

            for await (const chunk of stream) {
                if (this.aiService.isAborted()) break;
                
                // Mantendo a lógica de chunk acumulativo (append)
                aiResponseBuffer += chunk; 
                this.view.setOutput(aiResponseBuffer);
            }

            // Tradução final do buffer acumulado
            if (aiResponseBuffer && !this.aiService.isAborted()) {
                this.view.setOutput(aiResponseBuffer + "\n\n(Traduzindo...)");
                const translated = await this.translationService.translateToPortuguese(aiResponseBuffer);
                this.view.setOutput(translated);
            }

        } catch (error) {
            console.error('Erro no processamento:', error);
            this.view.setOutput(`Erro: ${error.message}`);
        } finally {
            this.toggleButton(false);
        }
    */
   const question = this.view.getQuestionText();

        if (!question.trim()) {
            return;
        }

        // Get parameters from form
        const temperature = this.view.getTemperature();
        const topK = this.view.getTopK();
        const file = this.view.getFile();

        console.log('Using parameters:', { temperature, topK });

        // Change button to stop mode
        this.toggleButton(true);

        this.view.setOutput('Processing your question...');

        try {
            const aiResponseChunks = await this.aiService.createSession(
                question,
                temperature,
                topK,
                file
            );

            this.view.setOutput('');

            let fullResponse = '';
            for await (const chunk of aiResponseChunks) {
                if (this.aiService.isAborted()) {
                    break;
                }
                console.log('Received chunk:', chunk);
                fullResponse += chunk;
                this.view.setOutput(fullResponse);
            }

            // Translate the full response to Portuguese
            if (fullResponse && !this.aiService.isAborted()) {
                this.view.setOutput('Traduzindo resposta...');
                const translatedResponse = await this.translationService.translateToPortuguese(fullResponse);
                this.view.setOutput(translatedResponse);
            }
        } catch (error) {
            console.error('Error during AI generation:', error);
            this.view.setOutput(`Erro: ${error.message}`);
        }

        this.toggleButton(false);
    }
        

    stopGeneration() {
        this.aiService.abort();
        this.toggleButton(false);
    }

    toggleButton(isGen) {
        this.isGenerating = isGen;
        isGen ? this.view.setButtonToStopMode() : this.view.setButtonToSendMode();
    }
}