import { AIService } from './services/aiService.js';
import { TranslationService } from './services/translationService.js';
import { View } from './views/view.js';
import { FormController } from './controllers/formController.js';

(async function main() {
    const aiService = new AIService();
    const translationService = new TranslationService();
    const view = new View();
    
    // Configura o ano no rodapé
    view.setYear();

    try {
        // 1. Verifica se os requisitos básicos e os modelos estão presentes
        const errors = await aiService.checkRequirements();

        if (errors) {
            if (errors.includes("NEED_DOWNLOAD")) {
                console.log("Redirecionando para a página de download...");
                window.location.href = 'configuracoes.html';
                return;
            }
            
            // Se forem outros erros (flags desativadas, etc), mostra na tela
            view.showError(errors);
            return;
        }

        // 2. Tenta buscar os parâmetros do modelo (Temperatura, TopK)
        // O aiService.getParams() agora está restaurado no arquivo de serviço
        const params = await aiService.getParams();
        
        if (params) {
            view.initializeParameters(params);
        } else {
            console.warn("Não foi possível carregar parâmetros dinâmicos. Usando padrões.");
        }

        // 3. Inicializa o Tradutor (Opcional: pode ser feito no Controller também)
        // Como o checkRequirements passou, o modelo já está disponível no disco
        await translationService.initialize();

        // 4. Configura o Controller e os Event Listeners
        const controller = new FormController(aiService, translationService, view);
        controller.setupEventListeners();

        console.log('🚀 Aplicação inicializada com sucesso.');

    } catch (error) {
        console.error('Erro crítico na inicialização:', error);
        view.showError([
            "Ocorreu um erro ao carregar a aplicação.",
            "Certifique-se de que está usando o Chrome mais recente e que as flags de IA estão ativas.",
            `Detalhes: ${error.message}`
        ]);
    }
})();