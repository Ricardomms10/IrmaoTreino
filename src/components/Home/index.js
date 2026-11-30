import React from "react";
import { Link } from "react-router-dom";
import DataDay from "../DataTreino/DataDay";
import "./home.scss";

const DIAS_SEMANA = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];

const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const urlDoTreino = (item) => `/treino/${encodeURIComponent(item.dia.toLowerCase())}`;

function IconeSeta() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export default function Home() {
  const agora = new Date();
  const hoje = DIAS_SEMANA[agora.getDay()];
  const dataFormatada = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(agora);

  const treinoHoje = DataDay.find((item) => normalizar(item.dia).startsWith(hoje));
  const outrosDias = DataDay.filter((item) => item !== treinoHoje);

  return (
    <main className="home">
      <header className="home__topo">
        <h1 className="home__titulo">Bora treinar</h1>
        <p className="home__data">{dataFormatada}</p>
      </header>

      {treinoHoje && (
        <Link to={urlDoTreino(treinoHoje)} className="hero">
          <img src={treinoHoje.imagem} alt="" className="hero__img" />
          <p className="hero__sub">Treino de hoje</p>
          <h2 className="hero__dia">{treinoHoje.dia}</h2>
          <span className="hero__acao">
            Começar treino
            <IconeSeta />
          </span>
        </Link>
      )}

      <ul className="semana">
        {outrosDias.map((item) => (
          <li key={item.dia}>
            <Link to={urlDoTreino(item)} className="dia">
              <span className="dia__nome">{item.dia}</span>
              <span className="dia__foto">
                <img src={item.imagem} alt="" loading="lazy" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}