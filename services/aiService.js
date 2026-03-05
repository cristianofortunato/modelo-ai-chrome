export class AIService {
    constructor() {
        this.session = null;
        this.abortController = null;
    }

    async downloadModel(onProgress) {
        try {
            const session = await LanguageModel.create({
                monitor(m) {
                    m.addEventListener('downloadprogress', (e) => {
                        const percent = ((e.loaded / e.total) * 100).toFixed(0);
                        if (onProgress) onProgress(percent);
                    });
                }
            });
            // "Acorda" o modelo para garantir a instalação
            await session.prompt('hello');
            session.destroy();
            return true;
        } catch (error) {
            console.error("Erro no downloadModel:", error);
            throw error;
        }
    }


    async checkRequirements() {
        if (!('LanguageModel' in self)) return ["⚠️ API LanguageModel não ativa."];
        const availability = await LanguageModel.availability();
        if (availability === 'downloadable') return ["NEED_DOWNLOAD"];
        if (availability === 'available') return null;
        return [`⚠️ Status: ${availability}`];
    }

    async getParams() {
        try {
            if ('LanguageModel' in self && typeof LanguageModel.params === 'function') {
                return await LanguageModel.params();
            }
            return { defaultTemperature: 0.7, defaultTopK: 40 };
        } catch (e) { return { defaultTemperature: 0.7, defaultTopK: 40 }; }
    }

    async* createSession(question, temperature, topK, file = null) {
    this.abortController?.abort();
    this.abortController = new AbortController();

    if (this.session) this.session.destroy();

    this.session = await LanguageModel.create({
            expectedInputs: [
                { type: "text", languages: ["en"] },
                { type: "image" },
            ],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
            temperature: temperature,
            topK: topK,
            initialPrompts: [
                {
                    role: 'system',
                    content: [{
                        type: "text",
                        value: `You are an AI assistant that responds clearly and objectively.
                        Always respond in plain text format instead of markdown.`
                    }]
                },
            ],
        });

    // Construindo o array de conteúdo seguindo estritamente a especificação
    const contentArray = [
        { 
            type: "text", 
            value: question // O campo OBRIGATÓRIO é 'value'
        }
    ];

    if (file) {
        const fileType = file.type.split('/')[0]; // 'image' ou 'audio'
        if (fileType === 'image' || fileType === 'audio') {
            contentArray.push({
                type: fileType,
                value: file // O objeto File/Blob vai aqui no 'value'
            });
            console.log(`Anexando ${fileType} ao prompt local...`);
        }
    }

    // A estrutura final enviada ao promptStreaming
    const messages = [
        {
            role: "user",
            content: contentArray
        }
    ];

    const responseStream = await this.session.promptStreaming(messages, {
        signal: this.abortController.signal,
    });

    for await (const chunk of responseStream) {
        if (this.abortController.signal.aborted) break;
        yield chunk;
    }
    }

    /*async* createSession(question, temperature, topK, file = null) {
        this.abortController?.abort();
        this.abortController = new AbortController();

        if (this.session) {
            this.session.destroy();
            this.session = null;
        }

        // CORREÇÃO: Especificando os idiomas para evitar o erro de 'No output language'
        this.session = await LanguageModel.create({
            temperature: parseFloat(temperature) || 0.7,
            topK: parseInt(topK) || 40,
            expectedInputLanguages: ['en'], // Define inglês como entrada esperada
            expectedOutputLanguage: 'en',  // Define inglês como saída (essencial agora!)
            systemPrompt: "You are a helpful and detailed assistant. Always respond in English."
        });

        const responseStream = await this.session.promptStreaming(question, {
            signal: this.abortController.signal,
        });

        for await (const chunk of responseStream) {
            if (this.isAborted()) break;
            yield chunk;
        }
         */
        /*
        this.abortController?.abort();
        this.abortController = new AbortController();

        // Destroy previous session and create new one with updated parameters
        if (this.session) {
            this.session.destroy();
        }

        this.session = await LanguageModel.create({
            expectedInputs: [
                { type: "text", languages: ["en"] },
                { type: "audio" },
                { type: "image" },
            ],
            expectedOutputs: [{ type: "text", languages: ["en"] }],
            temperature: temperature,
            topK: topK,
            initialPrompts: [
                {
                    role: 'system',
                    content: [{
                        type: "text",
                        value: `You are an AI assistant that responds clearly and objectively.
                        Always respond in plain text format instead of markdown.`
                    }]
                },
            ],
        });

        // Build content array with text and optional file
        const contentArray = [{ type: "text", value: question }];

        if (file) {
            const fileType = file.type.split('/')[0];
            if (fileType === 'image' || fileType === 'audio') {
                // Convert file to blob for proper handling
                const blob = new Blob([await file.arrayBuffer()], { type: file.type });
                contentArray.push({ type: fileType, value: blob });
                console.log(`Adding ${fileType} to prompt:`, file.name);
            }
        }

        const responseStream = await this.session.promptStreaming(
            [
                {
                    role: 'user',
                    content: contentArray,
                },
            ],
            {
                signal: this.abortController.signal,
            }
        );

        for await (const chunk of responseStream) {
            if (this.abortController.signal.aborted) {
                break;
            }
            yield chunk;
        }
    }
*/

   

    abort() { this.abortController?.abort(); }
    isAborted() { return this.abortController?.signal.aborted; }
}