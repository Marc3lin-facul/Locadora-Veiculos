const express = require("express");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.locals.anoAtual = new Date().getFullYear();
  next();
});

app.get("/", (req, res) => {
  res.render("index", {
    page: "home",
    title: "Locadora Digital - Aluguel de Carros Online",
    campanhaAtiva: true,
  });
});

app.get("/frota", (req, res) => {
  res.render("frota", {
    page: "frota",
    title: "Nossa Frota - Locadora Digital",
  });
});

app.get("/reserva", (req, res) => {
  res.render("reserva", {
    page: "reserva",
    title: "Nova Reserva - Locadora Digital",
  });
});

app.get("/gestao", (req, res) => {
  res.render("gestao", {
    page: "gestao",
    title: "Painel de Gestão - Locadora Digital",
  });
});

app.get("/sobre", (req, res) => {
  res.render("sobre", {
    page: "sobre",
    title: "Sobre Nós - Locadora Digital",
  });
});

module.exports = app;
