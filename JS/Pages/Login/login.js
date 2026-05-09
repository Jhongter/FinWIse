// login.js - VERSÃO CORRIGIDA PARA LOGIN
import { 
    auth, 
    googleProvider, 
    signInWithEmailAndPassword, 
    signInWithPopup 
} from "../../auth/firebase.js";

document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ login.js carregado");

    // ========== LOGIN COM EMAIL/SENHA ==========
    const loginForm = document.getElementById('login-form');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            const rememberMe = document.getElementById('remember').checked;

            console.log("🔧 Tentando login:", email);

            // Validações básicas
            if (!email || !password) {
                alert("❌ Preencha todos os campos!");
                return;
            }

            // Botão de loading
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Entrando...";
            submitBtn.disabled = true;

            try {
                console.log("🚀 Tentando autenticar com Firebase...");
                
                // Fazer login
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;
                
                console.log("✅ Login realizado com sucesso!");
                console.log("Usuário:", user.email);
                console.log("UID:", user.uid);

                // Salvar token se "Lembrar-me" estiver marcado
                if (rememberMe) {
                    const token = await user.getIdToken();
                    localStorage.setItem('firebaseToken', token);
                    localStorage.setItem('userEmail', user.email);
                }

                // Mostrar mensagem de sucesso
                alert("✅ Login realizado com sucesso!\n\nRedirecionando para o dashboard...");
                
                // Redirecionar para dashboard
                setTimeout(() => {
                    window.location.href = '../Dashboard/dashboard.html';
                }, 2000);

            } catch (error) {
                console.error("❌ Erro no login:", error);
                
                // Mensagens de erro específicas
                let errorMessage = "Erro ao fazer login: ";
                
                switch (error.code) {
                    case 'auth/invalid-email':
                        errorMessage = "❌ O formato do e-mail é inválido.";
                        break;
                    case 'auth/user-disabled':
                        errorMessage = "❌ Esta conta foi desativada.";
                        break;
                    case 'auth/user-not-found':
                        errorMessage = "❌ E-mail não cadastrado.";
                        break;
                    case 'auth/wrong-password':
                        errorMessage = "❌ Senha incorreta.";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "❌ Erro de conexão. Verifique sua internet.";
                        break;
                    case 'auth/too-many-requests':
                        errorMessage = "❌ Muitas tentativas. Tente novamente mais tarde.";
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
    }

    // ========== LOGIN COM GOOGLE ==========
    const googleLoginBtn = document.getElementById('google-login');
    
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', async function() {
            console.log("🔧 Tentando login com Google...");
            
            // Efeito visual de loading
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fab fa-google"></i> Conectando...';
            this.disabled = true;

            try {
                const result = await signInWithPopup(auth, googleProvider);
                const user = result.user;
                
                console.log("✅ Login Google realizado com sucesso!");
                console.log("Usuário:", user.displayName);
                console.log("Email:", user.email);

                // Salvar token
                const token = await user.getIdToken();
                localStorage.setItem('firebaseToken', token);
                localStorage.setItem('userEmail', user.email);

                alert(`✅ Login realizado com sucesso!\n\nBem-vindo, ${user.displayName}!`);
                
                // Redirecionar para dashboard
                setTimeout(() => {
                    window.location.href = '../Dashboard/dashboard.html';
                }, 2000);

            } catch (error) {
                console.error("❌ Erro no login Google:", error);
                
                let errorMessage = "Erro ao fazer login com Google: ";
                
                switch (error.code) {
                    case 'auth/popup-closed-by-user':
                        errorMessage = "❌ Popup fechado. Tente novamente.";
                        break;
                    case 'auth/popup-blocked':
                        errorMessage = "❌ Popup bloqueado. Permita popups para este site.";
                        break;
                    case 'auth/unauthorized-domain':
                        errorMessage = "❌ Domínio não autorizado. Contate o suporte.";
                        break;
                    default:
                        errorMessage = `❌ Erro: ${error.message}`;
                }
                
                alert(errorMessage);
                
                // Restaurar botão
                this.innerHTML = originalText;
                this.disabled = false;
            }
        });
    }

    // ========== VERIFICAR SE USUÁRIO JÁ ESTÁ LOGADO ==========
    auth.onAuthStateChanged((user) => {
        if (user && window.location.pathname.includes('login.html')) {
            console.log("👤 Usuário já logado, redirecionando...");
            setTimeout(() => {
                window.location.href = '../Dashboard/dashboard.html';
            }, 1000);
        }
    });

    console.log("✅ login.js inicializado com sucesso");
});