import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DataTreinos from "../../data/DataTreinos";
import "./treinonoDia.scss";

function IconeCheck() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="caixa__check">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function IconeVoltar() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

function IconeSeta() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

// O progresso é salvo por dia e zera sozinho no dia seguinte
function carregarFeitos(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? [];
  } catch {
    return [];
  }
}

export default function TreinoDia() {
  const { dia } = useParams();
  const treino = DataTreinos[dia];

  const chave = `bora-treinar:${dia}:${new Date().toLocaleDateString("sv-SE")}`;
  const [feitos, setFeitos] = useState(() => carregarFeitos(chave));
  const [aberto, setAberto] = useState(null);

  useEffect(() => {
    setFeitos(carregarFeitos(chave));
  }, [chave]);

  // Esc fecha a janela e a página de trás não rola enquanto ela está aberta
  useEffect(() => {
    if (!aberto) return;

    const aoTeclar = (e) => {
      if (e.key === "Escape") setAberto(null);
    };

    document.addEventListener("keydown", aoTeclar);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = "";
    };
  }, [aberto]);

  if (!treino) {
    return (
      <main className="treino">
        <h1 className="treino__titulo">Treino não encontrado</h1>
        <p>Não existe treino cadastrado para "{dia}".</p>
        <Link to="/" className="botao botao--principal">
          Voltar para a semana
        </Link>
      </main>
    );
  }

  const grupos = Object.entries(treino).map(([grupo, exercicios]) => ({
    grupo,
    itens: exercicios.map((ex) => ({ ...ex, id: `${grupo}:${ex.nome}` })),
  }));

  const ids = grupos.flatMap((g) => g.itens.map((ex) => ex.id));
  const total = ids.length;
  const concluidos = ids.filter((id) => feitos.includes(id)).length;
  const porcentagem = total ? (concluidos / total) * 100 : 0;

  const alternar = (id) => {
    const novo = feitos.includes(id) ? feitos.filter((i) => i !== id) : [...feitos, id];
    setFeitos(novo);
    try {
      localStorage.setItem(chave, JSON.stringify(novo));
    } catch {
      // sem armazenamento disponível: o progresso vale só nesta sessão
    }
  };

  const abertoFeito = aberto ? feitos.includes(aberto.id) : false;

  return (
    <main className="treino">
      <header className="barra">
        <div className="barra__linha">
          <Link to="/" className="barra__voltar" aria-label="Voltar para a semana">
            <IconeVoltar />
          </Link>
          <span className="barra__texto">
            {concluidos} de {total} feitos
          </span>
        </div>
        <div
          className="barra__trilho"
          role="progressbar"
          aria-label="Progresso do treino"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={concluidos}
        >
          <div className="barra__preenchimento" style={{ width: `${porcentagem}%` }} />
        </div>
      </header>

      <h1 className="treino__titulo">{dia}</h1>

      {total > 0 && concluidos === total && (
        <p className="concluido">Treino concluído. Bom trabalho.</p>
      )}

      {grupos.map(({ grupo, itens }) => (
        <section key={grupo} className="grupo">
          <h2 className="grupo__titulo">{grupo}</h2>

          <ul className="grupo__lista">
            {itens.map((ex) => {
              const feito = feitos.includes(ex.id);

              return (
                <li key={ex.id} className={`exercicio${feito ? " exercicio--feito" : ""}`}>
                  <button
                    type="button"
                    className="exercicio__check"
                    aria-pressed={feito}
                    aria-label={`${feito ? "Desmarcar" : "Marcar como feito"}: ${ex.nome}`}
                    onClick={() => alternar(ex.id)}
                  >
                    <span className="caixa">
                      <IconeCheck />
                    </span>
                  </button>

                  <button type="button" className="exercicio__nome" onClick={() => setAberto(ex)}>
                    <span>{ex.nome}</span>
                    <IconeSeta />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {aberto && (
        <div className="sheet" onClick={() => setAberto(null)}>
          <div
            className="sheet__painel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-titulo"
            onClick={(e) => e.stopPropagation()}
          >
            {aberto.image && (
              <img
                src={aberto.image}
                alt={`Demonstração: ${aberto.nome}`}
                className="sheet__img"
              />
            )}

            <h2 id="sheet-titulo" className="sheet__titulo">
              {aberto.nome}
            </h2>

            <button
              type="button"
              className="botao botao--principal"
              aria-pressed={abertoFeito}
              onClick={() => alternar(aberto.id)}
            >
              {abertoFeito ? "Desmarcar" : "Marcar como feito"}
            </button>

            <button
              type="button"
              className="botao botao--texto"
              autoFocus
              onClick={() => setAberto(null)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </main>
  );
}