/**
 * Placar do Poeira e Pólvora.
 * Cole este código em Extensões > Apps Script, dentro da planilha, e implante como app da Web.
 * Cada aparelho ocupa uma linha, sempre com o melhor resultado.
 * A linha abaixo limita a permissão do script a esta planilha.
 * @OnlyCurrentDoc
 */
const ABA = 'Placar';
const COLUNAS = ['Atualizado em', 'Apelido', 'Pontos', 'Onda', 'Código do aparelho'];
const MAX_LINHAS = 5000;
const TOPO = 50;

function doGet(e) {
  const id = e && e.parameter ? String(e.parameter.id || '') : '';
  return responder(ranking(ler(aba()), id));
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (erro) { return responder({ erro: 'Pedido inválido' }); }
  const id = String((d && d.id) || ''), nome = limparNome(d && d.nome), pontos = Number(d && d.pontos), onda = Number(d && d.onda);
  if (!/^[a-z0-9-]{16,40}$/.test(id) || !nome) return responder({ erro: 'Apelido inválido' });
  if (!Number.isInteger(pontos) || !Number.isInteger(onda) || pontos < 1 || onda < 1 || onda > 500 || pontos > onda * 60000) {
    return responder({ erro: 'Pontuação inválida' });
  }
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(10000)) return responder({ erro: 'Placar ocupado' });
  try {
    const s = aba(), linhas = ler(s), i = linhas.findIndex(l => l.id === id);
    if (i < 0) {
      if (linhas.length >= MAX_LINHAS) return responder({ erro: 'Placar cheio' });
      gravar(s, linhas.length + 2, [new Date(), nome, pontos, onda, id]);
      linhas.push({ nome: nome, pontos: pontos, onda: onda, id: id });
    } else {
      const l = linhas[i];
      if (pontos > l.pontos) { l.pontos = pontos; l.onda = onda; }
      else if (l.nome === nome) return responder(ranking(linhas, id));
      l.nome = nome;
      gravar(s, i + 2, [new Date(), l.nome, l.pontos, l.onda, id]);
    }
    SpreadsheetApp.flush();
    return responder(ranking(linhas, id));
  } finally {
    trava.releaseLock();
  }
}

/** Só letras, números, espaço, ponto, hífen e _. Assim nenhum apelido vira fórmula na planilha. */
function limparNome(n) {
  return String(n || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim().slice(0, 12);
}

function aba() {
  const p = SpreadsheetApp.getActiveSpreadsheet();
  let s = p.getSheetByName(ABA);
  if (!s) {
    s = p.insertSheet(ABA);
    s.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}

function ler(s) {
  const n = s.getLastRow() - 1;
  if (n < 1) return [];
  return s.getRange(2, 1, n, COLUNAS.length).getValues().map(v => ({ nome: String(v[1]), pontos: Number(v[2]) || 0, onda: Number(v[3]) || 0, id: String(v[4]) }));
}

function gravar(s, linha, valores) {
  s.getRange(linha, 1, 1, valores.length).setNumberFormats([['dd/mm/yyyy hh:mm', '@', '#,##0', '0', '@']]).setValues([valores]);
}

/** O código do aparelho nunca sai da planilha: quem pede só descobre qual linha é a sua. */
function ranking(linhas, id) {
  const l = linhas.filter(x => x.pontos > 0 && x.nome).sort((a, b) => b.pontos - a.pontos);
  const i = id ? l.findIndex(x => x.id === id) : -1;
  return {
    total: l.length,
    posicao: i + 1,
    topo: l.slice(0, TOPO).map(x => ({ nome: x.nome, pontos: x.pontos, onda: x.onda, eu: !!id && x.id === id }))
  };
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
