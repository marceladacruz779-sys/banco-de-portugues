// Importação das ferramentas, API e estilos.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../../services/api";
import styles from "./styles.module.css";

// Página de login.
export default function Login() {
  // Armazena os dados digitados e as mensagens exibidas.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate(); //permite trocar de pagina

  // Exibe mensagens temporárias na tela.
  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  // Realiza a autenticação do usuário.
  const handleLogin = async (event) => {
    event.preventDefault();     // Sem isso a página recarregaria.

    // Verifica se os campos foram preenchidos.
    if (!email || !password) {
      showMessage("Preencha e-mail e senha.");
      return;
    }



    try {
        // Faz uma requisição POST para o backend.
      const response = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },

        // Envia email e senha para o servidor.
        body: JSON.stringify({ email, password }),
      });


     // Descobre qual o tipo de resposta recebida.
      const contentType = response.headers.get("content-type");
      let data;

      // Se a resposta for JSON.
      if (contentType?.includes("application/json")) {
        data = await response.json();
      }
      
      // Se não for JSON, converte
      else {
        const text = await response.text();
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = { mensagem: text };
        }
      }

      // Verifica se o login foi realizado com sucesso.
      if (!response.ok) {
        throw new Error(data.mensagem || "Falha no login");
      }


       // Salva o token JWT no navegador.
      localStorage.setItem("jwtToken", data.token);

      navigate("/");
    } catch (error) {
      // Exibe mensagens caso ocorra algum erro.
      if (error instanceof TypeError) {
        showMessage(
          "Não foi possível conectar ao servidor. Inicie o servidor com node app.js",
        );
      } else {
        showMessage(error.message);
      }
    }
  };

  // Estrutura visual da página de login.
  return (
    <main className={styles.page}>
      <section className={styles.content}>
        <h1 className={styles.title}>Login</h1>

        <section className={styles.panel}>
          <h2>Insira seu email e senha</h2>
          {/* Exibe mensagens de aviso ou erro. */}
          {message && <div className={styles.message}>{message}</div>}

          {/* Formulário para inserir os dados de acesso. */}
          <form className={styles.form} onSubmit={handleLogin}>
            <div className={styles.formRow}>
              <span className="material-symbols-outlined">person</span>
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                required
                placeholder="meu.email@.com.br"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <div className={styles.formRow}>
              <span className="material-symbols-outlined">key</span>
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                required
                placeholder="senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>

            {/* Botão para enviar os dados do formulário. */}
            <div className={styles.buttonRow}>
              <button className={styles.submit} type="submit">
                Entrar
              </button>
            </div>
          </form>
        </section>
      </section>
    </main>
  );
}
