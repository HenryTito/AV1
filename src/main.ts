import readlineSync from "readline-sync";
import { Aeronave } from "./models/aeronave";
import { Peca } from "./models/peca";
import { EtapaProducao } from "./models/etapasproducao";
import { Teste } from "./models/teste";
import { Funcionario } from "./models/funcionario";
import { Relatorio } from "./models/relatorio";

import { AeronaveService } from "./services/aeronaveService";
import { PecaService } from "./services/pecaService";
import { EtapaService } from "./services/etapaService";
import { TesteService } from "./services/testeService";
import { FuncionarioService } from "./services/funcionarioService";

import { TipoAeronave } from "./enums/TipoAeronave";
import { TipoPeca } from "./enums/TipoPeca";
import { StatusPeca } from "./enums/StatusPeca";
import { TipoTeste } from "./enums/TipoTeste";
import { ResultadoTeste } from "./enums/ResultadoTeste";
import { Permissao } from "./enums/NivelPermissao";

//Seguinte, estes comentarios nao sao para o código em si, mas para me ajudar a me organizar durante o processo de criação, pois tem muita coisa kk

const aeronaves = new AeronaveService();
const pecas = new PecaService();
const etapas = new EtapaService();
const testes = new TesteService();
const funcionarios = new FuncionarioService();
let usuarioAtual: Funcionario | null = null;


process.on("SIGINT", () => {
  console.log("\nEncerrando o sistema. Até logo!");
  process.exit(0);
});

// Area de login
function autenticarUsuario(): boolean {
  console.log("\n=== Login de Acesso ===");
  const user = readlineSync.question("Usuário: ");
  const pass = readlineSync.question("Senha: ", { hideEchoBack: true });
  const validado = funcionarios.autenticar(user, pass);

  if (validado) {
    usuarioAtual = validado;
    console.log(`\nOlá, ${validado.nome}! Permissão: ${validado.nivelPermissao}`);
    return true;
  }

  console.log("Credenciais inválidas. Tente novamente!");
  return false;
}

// Area Permissao
const niveis: Record<Permissao, number> = {
  [Permissao.OPERADOR]: 1,
  [Permissao.ENGENHEIRO]: 2,
  [Permissao.ADMINISTRADOR]: 3,
};

function acessoLiberado(nivelMinimo: Permissao): boolean {
  if (!usuarioAtual) return false;
  return niveis[usuarioAtual.nivelPermissao] >= niveis[nivelMinimo];
}

// menu
function menuPrincipal() {
  do {
    console.log("\n=== AERO CODE SYSTEM ===");
    console.log("1 - Funcionários");
    console.log("2 - Aeronaves");
    console.log("3 - Peças");
    console.log("4 - Testes");
    console.log("5 - Relatórios");
    console.log("0 - Sair");

    const escolha = readlineSync.question("Selecione uma opção: ");

    switch (escolha) {
      case "1": gerenciarFuncionarios(); break;
      case "2": gerenciarAeronaves(); break;
      case "3": gerenciarPecas(); break;
      case "4": gerenciarTestes(); break;
      case "5": gerarRelatorios(); break;
      case "0": 
        usuarioAtual = null;
        console.log("Sessão encerrada."); 
        return;
      default:
        console.log("Opção inválida!");
    }
  } while (true);
}

// funcionarios
function gerenciarFuncionarios() {
  let opcao: string;
  do {
    console.log("\n--- Menu de Funcionários ---");
    console.log("1 - Novo Funcionário");
    console.log("2 - Listar Todos");
    console.log("0 - Voltar");

    opcao = readlineSync.question("Escolha: ");

    if (opcao === "1") {
      if (!acessoLiberado(Permissao.ADMINISTRADOR)) return console.log("Acesso negado!");

      const id = readlineSync.question("ID: ");
      const nome = readlineSync.question("Nome: ");
      const telefone = readlineSync.question("Telefone: ");
      const endereco = readlineSync.question("Endereço: ");
      const usuario = readlineSync.question("Usuário: ");
      const senha = readlineSync.question("Senha: ", { hideEchoBack: true });
      const nivelIdx = readlineSync.keyInSelect(Object.values(Permissao), "Nível de Permissão:", { cancel: false });
      const novo = new Funcionario(id, nome, telefone, endereco, usuario, senha, Object.values(Permissao)[nivelIdx]);
      funcionarios.cadastrar(novo);
    }

    if (opcao === "2") {
      const lista = funcionarios.listar();
      lista.length
        ? lista.forEach(f => console.log(`${f.id} - ${f.nome} (${f.nivelPermissao})`))
        : console.log("Nenhum funcionário encontrado.");
    }

  } while (opcao !== "0");
}

// aeronaves
function gerenciarAeronaves() {
  let opcao: string;
  do {
    console.log("\n--- Menu de Aeronaves ---");
    console.log("1 - Cadastrar");
    console.log("2 - Listar");
    console.log("3 - Etapas de Produção");
    console.log("0 - Voltar");

    opcao = readlineSync.question("Escolha: ");

    if (opcao === "1") {
      if (!acessoLiberado(Permissao.ENGENHEIRO)) return console.log("Permissão insuficiente!");
      const codigo = readlineSync.question("Código: ");
      const modelo = readlineSync.question("Modelo: ");
      const tipoIdx = readlineSync.keyInSelect(Object.values(TipoAeronave), "Tipo:", { cancel: false });
      const capacidade = Number(readlineSync.question("Capacidade: "));
      const alcance = Number(readlineSync.question("Alcance: "));
      const cliente = readlineSync.question("Cliente: ");
      const dataEntrega = readlineSync.question("Entrega (dd/mm/aaaa): ");
      const nova = new Aeronave(codigo, modelo, Object.values(TipoAeronave)[tipoIdx], capacidade, alcance, cliente, dataEntrega);
      aeronaves.cadastrar(nova);
    }

    if (opcao === "2") {
      const lista = aeronaves.listar();
      lista.length ? lista.forEach(a => console.log(a.detalhes())) : console.log("Nenhuma aeronave cadastrada.");
    }

    if (opcao === "3") menuEtapas();

  } while (opcao !== "0");
}

// etapas
function menuEtapas() {
  let opcao: string;
  do {
    console.log("\n--- Etapas de Produção ---");
    console.log("1 - Adicionar Etapa");
    console.log("2 - Iniciar Etapa");
    console.log("3 - Finalizar Etapa");
    console.log("4 - Listar Etapas");
    console.log("5 - Associar Funcionário");
    console.log("6 - Ver Funcionários da Etapa");
    console.log("0 - Voltar");
    opcao = readlineSync.question("Escolha: ");

    const listaAeronaves = aeronaves.listar();
    if (["1","2","3","4","5","6"].includes(opcao) && listaAeronaves.length === 0) {
      console.log("Nenhuma aeronave disponível!");
      continue;
    }

    switch (opcao) {
      case "1": cadastrarEtapa(listaAeronaves); break;
      case "2": alterarStatusEtapa(listaAeronaves, "iniciar"); break;
      case "3": alterarStatusEtapa(listaAeronaves, "finalizar"); break;
      case "4": listarEtapasAeronave(listaAeronaves); break;
      case "5": associarFuncionarioEtapa(listaAeronaves); break;
      case "6": listarFuncionariosEtapa(listaAeronaves); break;
    }
  } while (opcao !== "0");
}

function cadastrarEtapa(aeronavesLista: Aeronave[]) {
  if (!acessoLiberado(Permissao.ENGENHEIRO)) return console.log("Sem permissão!");
  const idx = selecionarAeronave(aeronavesLista);
  if (idx === -1) return;

  const nome = readlineSync.question("Nome da etapa: ");
  const prazoStr = readlineSync.question("Prazo (dd/mm/aaaa): ");
  const [d, m, a] = prazoStr.split("/").map(Number);
  const ordem = Number(readlineSync.question("Ordem da etapa: "));
  const etapa = new EtapaProducao(nome, new Date(a, m - 1, d));
  etapas.cadastrarEtapa(etapa, aeronavesLista[idx].codigo, ordem);
}

function alterarStatusEtapa(aeronavesLista: Aeronave[], acao: "iniciar" | "finalizar") {
  if (!acessoLiberado(Permissao.OPERADOR)) return console.log("Acesso negado!");
  const idx = selecionarAeronave(aeronavesLista);
  if (idx === -1) return;
  const nome = readlineSync.question(`Etapa a ${acao}: `);
  acao === "iniciar"
    ? etapas.iniciarEtapaValidacao(nome, aeronavesLista[idx].codigo)
    : etapas.finalizarEtapaValidacao(nome, aeronavesLista[idx].codigo);
}

function listarEtapasAeronave(aeronavesLista: Aeronave[]) {
  const idx = selecionarAeronave(aeronavesLista);
  if (idx === -1) return;
  const lista = etapas.listarEtapasAeronave(aeronavesLista[idx].codigo);
  lista.length
    ? lista.forEach(e => console.log(`${e.nome} | ${e.status} | Prazo: ${e.prazoConclusao.toLocaleDateString()}`))
    : console.log("Nenhuma etapa cadastrada.");
}

function associarFuncionarioEtapa(aeronavesLista: Aeronave[]) {
  if (!acessoLiberado(Permissao.ENGENHEIRO)) return console.log("Acesso negado!");
  const idxAeronave = selecionarAeronave(aeronavesLista);
  if (idxAeronave === -1) return;

  const etapasDaAeronave = etapas.listarEtapasAeronave(aeronavesLista[idxAeronave].codigo);
  const etapa = selecionarEtapa(etapasDaAeronave);
  if (!etapa) return;

  const listaFuncs = funcionarios.listar();
  const func = selecionarFuncionario(listaFuncs);
  if (!func) return;

  etapas.associarFuncionario(aeronavesLista[idxAeronave].codigo, etapa.nome, func);
}

function listarFuncionariosEtapa(aeronavesLista: Aeronave[]) {
  const idxAeronave = selecionarAeronave(aeronavesLista);
  if (idxAeronave === -1) return;
  const etapa = selecionarEtapa(etapas.listarEtapasAeronave(aeronavesLista[idxAeronave].codigo));
  if (!etapa) return;

  const funcList = etapa.listarFuncionarios();
  funcList.length
    ? funcList.forEach(f => console.log(`ID: ${f.id} | Nome: ${f.nome}`))
    : console.log("Nenhum funcionário associado a esta etapa.");
}

// peças
function gerenciarPecas() {
  let opcao: string;
  do {
    console.log("\n--- Menu de Peças ---");
    console.log("1 - Cadastrar");
    console.log("2 - Atualizar Status");
    console.log("3 - Listar");
    console.log("0 - Voltar");
    opcao = readlineSync.question("Escolha: ");

    switch (opcao) {
      case "1":
        if (!acessoLiberado(Permissao.OPERADOR)) return console.log("Acesso negado!");
        const nome = readlineSync.question("Nome: ");
        const tipoIdx = readlineSync.keyInSelect(Object.values(TipoPeca), "Tipo:", { cancel: false });
        const fornecedor = readlineSync.question("Fornecedor: ");
        const statusIdx = readlineSync.keyInSelect(Object.values(StatusPeca), "Status:", { cancel: false });
        pecas.cadastrar(new Peca(nome, Object.values(TipoPeca)[tipoIdx], fornecedor, Object.values(StatusPeca)[statusIdx]));
        break;

      case "2":
        const n = readlineSync.question("Nome da peça: ");
        const peca = pecas.buscarPorNome(n);
        if (!peca) return console.log("Peça não encontrada!");
        const novoStatusIdx = readlineSync.keyInSelect(Object.values(StatusPeca), "Novo Status:", { cancel: false });
        pecas.atualizarStatus(n, Object.values(StatusPeca)[novoStatusIdx]);
        break;

      case "3":
        const lista = pecas.listar();
        lista.length
          ? lista.forEach(p => console.log(`${p.nome} - ${p.tipo} (${p.status})`))
          : console.log("Nenhuma peça cadastrada.");
        break;
    }
  } while (opcao !== "0");
}

// testes
function gerenciarTestes() {
  let opcao: string;
  do {
    console.log("\n--- Menu de Testes ---");
    console.log("1 - Novo Teste");
    console.log("2 - Listar");
    console.log("0 - Voltar");
    opcao = readlineSync.question("Escolha: ");

    if (opcao === "1") {
      if (!acessoLiberado(Permissao.ENGENHEIRO)) return console.log("Acesso negado!");
      const tipoIdx = readlineSync.keyInSelect(Object.values(TipoTeste), "Tipo:", { cancel: false });
      const resultadoIdx = readlineSync.keyInSelect(Object.values(ResultadoTeste), "Resultado:", { cancel: false });
      testes.cadastrar(new Teste(Object.values(TipoTeste)[tipoIdx], Object.values(ResultadoTeste)[resultadoIdx]));
    }

    if (opcao === "2") {
      const lista = testes.listar();
      lista.length
        ? lista.forEach((t, i) => console.log(`${i + 1}. ${t.tipo} - ${t.resultado}`))
        : console.log("Nenhum teste registrado.");
    }

  } while (opcao !== "0");
}

// relatorios
function gerarRelatorios() {
  if (!acessoLiberado(Permissao.ENGENHEIRO)) return console.log("Acesso negado!");
  const listaAeronaves = aeronaves.listar();
  if (!listaAeronaves.length) return console.log("Nenhuma aeronave cadastrada!");

  const idx = selecionarAeronave(listaAeronaves);
  if (idx === -1) return;

  const rel = new Relatorio();
  rel.gerarRelatorio(listaAeronaves[idx], pecas.listar(), etapas.listarEtapasAeronave(listaAeronaves[idx].codigo), testes.listar());
  if (readlineSync.keyInYN("Deseja salvar o relatório em arquivo?"))
    rel.salvarEmArquivo(listaAeronaves[idx], pecas.listar(), etapas.listarEtapasAeronave(listaAeronaves[idx].codigo), testes.listar());
}

// seletores
function selecionarAeronave(aeronaves: Aeronave[]): number {
  aeronaves.forEach((a, i) => console.log(`${i + 1}. ${a.codigo} - ${a.modelo}`));
  const escolha = Number(readlineSync.question("Escolha (0 para cancelar): ")) - 1;
  return escolha >= 0 && escolha < aeronaves.length ? escolha : -1;
}

function selecionarEtapa(etapas: EtapaProducao[]): EtapaProducao | null {
  etapas.forEach((e, i) => console.log(`${i + 1}. ${e.nome} (${e.status})`));
  const idx = Number(readlineSync.question("Selecione (0 cancela): ")) - 1;
  return idx >= 0 && idx < etapas.length ? etapas[idx] : null;
}

function selecionarFuncionario(funcs: Funcionario[]): Funcionario | null {
  funcs.forEach((f, i) => console.log(`${i + 1}. ${f.nome} [${f.id}]`));
  const idx = Number(readlineSync.question("Selecione (0 cancela): ")) - 1;
  return idx >= 0 && idx < funcs.length ? funcs[idx] : null;
}


// inicializacao; Esta parte cria um ADM por padrao no início da execução. Para mudar o tipo de "Login", é só criar outro funcionario com outro cargo, sair e logar com os respectivos usuário e nome
if (funcionarios.listar().length === 0) {
  funcionarios.cadastrar(
    new Funcionario("1", "Administrador", "000000000", "Endereço padrão", "admin", "1234", Permissao.ADMINISTRADOR)
  );
  
}
console.log("Usuário padrão criado: admin / 1234");

while (!usuarioAtual) {
  if (!autenticarUsuario() && !readlineSync.keyInYN("Tentar novamente?")) process.exit(0);
}

menuPrincipal();
