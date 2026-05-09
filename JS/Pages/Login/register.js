// register.js - VERSÃO CORRIGIDA COM OS IDs CORRETOS
import { 
    auth, 
    createUserWithEmailAndPassword, 
    updateProfile 
} from "../../auth/firebase.js";

document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ register.js carregado");

    const cadastroForm = document.getElementById('cadastro-form');
    
    if (cadastroForm) {
        cadastroForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // Obter valores dos campos - COM OS IDs CORRETOS DO HTML
            const nome = document.getElementById('cadastro-nome').value;
            const email = document.getElementById('cadastro-email').value; // CORRIGIDO
            const telefone = document.getElementById('cadastro-phone').value;
            const password = document.getElementById('cadastro-password').value; // CORRIGIDO
            const confirmPassword = document.getElementById('cadastro-confirm-password').value;
            const terms = document.getElementById('terms').checked;

            console.log("🔧 Dados do formulário:");
            console.log("Nome:", nome);
            console.log("Email:", email);
            console.log("Telefone:", telefone);
            console.log("Senha length:", password.length);
            console.log("Termos aceitos:", terms);

            // Validações básicas
            if (!nome || !email || !password || !confirmPassword) {
                alert("❌ Preencha todos os campos obrigatórios!");
                return;
            }

            if (!terms) {
                alert("❌ Você deve aceitar os termos e condições!");
                return;
            }

            if (password !== confirmPassword) {
                alert("❌ Erro: As senhas não coincidem!");
                return;
            }
            
            if (password.length < 6) {
                alert("❌ Erro: A senha deve ter pelo menos 6 caracteres!");
                return;
            }

            // Botão de loading
            const submitBtn = cadastroForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Criando conta...";
            submitBtn.disabled = true;

            try {
                console.log("🚀 Tentando criar usuário no Firebase...");
                
                // Criar usuário no Firebase
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                
                console.log("✅ Usuário criado com sucesso!");
                console.log("UID:", user.uid);
                console.log("Email:", user.email);

                // Atualizar o perfil com o nome
                try {
                    await updateProfile(user, {
                        displayName: nome
                    });
                    console.log("✅ Nome adicionado ao perfil");
                } catch (profileError) {
                    console.warn("⚠️ Não foi possível adicionar nome ao perfil:", profileError);
                }

                // Salvar telefone no localStorage
                if (telefone) {
                    localStorage.setItem(`user_${user.uid}_phone`, telefone);
                }

                // Sucesso - mostrar mensagem
                alert("✅ Cadastro realizado com sucesso!\n\nFaça login com suas credenciais.");
                
                // Limpar formulário
                cadastroForm.reset();
                
                // Mudar para aba de login automaticamente
                const loginTab = document.querySelector('.tab-btn[data-target="login-form"]');
                if (loginTab) {
                    loginTab.click();
                }

            } catch (error) {
                console.error("❌ Erro no cadastro:", error);
                
                // Mensagens de erro específicas do Firebase
                let errorMessage = "Erro ao criar conta: ";
                
                switch (error.code) {
                    case 'auth/email-already-in-use':
                        errorMessage = "❌ Este e-mail já está em uso. Tente fazer login ou use outro e-mail.";
                        break;
                    case 'auth/invalid-email':
                        errorMessage = "❌ O formato do e-mail é inválido.";
                        break;
                    case 'auth/weak-password':
                        errorMessage = "❌ A senha é muito fraca. Use pelo menos 6 caracteres.";
                        break;
                    case 'auth/operation-not-allowed':
                        errorMessage = "❌ Cadastro por email/senha não está habilitado. Contate o suporte.";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "❌ Erro de conexão. Verifique sua internet.";
                        break;
                    default:
                        errorMessage = `❌ Erro: ${error.message}`;
                }
                
                alert(errorMessage);
                
                // Restaurar botão
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    } else {
        console.error("❌ Formulário de cadastro não encontrado!");
    }

    console.log("✅ register.js inicializado com sucesso");
});