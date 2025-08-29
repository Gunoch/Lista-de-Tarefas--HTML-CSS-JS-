/*
  
  Objetivo: praticar manipulação de Arrays, DOM e localStorage no navegador.

  Funcionalidades:
  - Adicionar tarefa
  - Marcar/Desmarcar como concluída
  - Editar texto da tarefa
  - Remover tarefa
  - Apagar concluídas / Apagar todas

  Formato dos dados (contrato):
  - tasks: Array de objetos, cada um com:
      { text: string, done: boolean }

  Ciclo de atualização (padrão simples):
  1) Usuário faz uma ação (ex.: clicar, digitar, confirmar)
  2) Alteramos o array tasks (ex.: adicionar, atualizar, remover)
  3) save() — gravamos no localStorage para persistir
  4) render() — reconstruímos a lista no HTML com o novo estado

  Por que re-renderizar tudo?
  - Para iniciantes é mais fácil recomeçar a lista do zero do que atualizar item por item.
  - Em projetos maiores existe otimização, mas aqui priorizamos clareza.

  Observação sobre segurança/display:
  - Usamos p.textContent (não innerHTML) ao mostrar o texto da tarefa, evitando interpretar HTML.
  - Em aulas futuras podemos falar de sanitização/escape caso precise de HTML dinâmico.
*/

/* -----------------------------
   SELETORES (pegam elementos)
   ----------------------------- */
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const counter = document.getElementById('task-counter');
const clearDoneBtn = document.getElementById('clear-done');
const clearAllBtn = document.getElementById('clear-all');

/* -----------------------------
  ESTADO DA APLICAÇÃO
  ----------------------------- */
// Tentamos ler tarefas salvas anteriormente do localStorage.
// Se não existir nada salvo, usamos um array vazio [].
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

/* -----------------------------
  PERSISTÊNCIA
  ----------------------------- */
// Salva o array "tasks" no navegador (como texto JSON)
// Obs.: localStorage guarda apenas strings; por isso usamos JSON.stringify.
const save = () => localStorage.setItem('tasks', JSON.stringify(tasks));

// Atualiza o contador na interface (quantas tarefas existem)
// Ex.: 1 tarefa | 2 tarefas (singular/plural)
const updateCounter = () => {
  const total = tasks.length;
  counter.textContent = `${total} ${total === 1 ? 'tarefa' : 'tarefas'}`;
};

// Desenha a lista do zero com base no array "tasks" (renderização simples)
// Passos:
//  - Limpa a <ul>
//  - Para cada tarefa, cria elementos (li, checkbox, texto, botões)
//  - Conecta eventos nos botões/checkbox daquele item
//  - Por fim, atualiza o contador
const render = () => {
  list.innerHTML = '';
  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];

  // Criamos um <li> representando uma tarefa
    const li = document.createElement('li');
    li.className = 'task-item' + (t.done ? ' is-done' : '');

  // Checkbox: marca se está concluída
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-check';
    checkbox.checked = t.done;

  // Texto da tarefa (somente exibição)
    const p = document.createElement('p');
    p.className = 'task-text';
    p.textContent = t.text;

  // Botões de ação: Editar e Remover
    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn edit';
    editBtn.textContent = 'Editar';

    const removeBtn = document.createElement('button');
    removeBtn.className = 'icon-btn remove';
    removeBtn.textContent = 'Remover';

    actions.appendChild(editBtn);
    actions.appendChild(removeBtn);
    li.appendChild(checkbox);
    li.appendChild(p);
    li.appendChild(actions);

  // Eventos simples por item (cada item cuida de si mesmo)
  // Importante: usamos "let i" no for, então cada listener captura o índice correto.
  // 1) Marcar/Desmarcar concluída
    checkbox.addEventListener('change', function () {
      tasks[i].done = checkbox.checked;
      save();
      render();
    });

  // 2) Editar texto (usamos prompt por simplicidade)
  // Observação: se cancelar (null) ou enviar vazio, ignoramos.
    editBtn.addEventListener('click', function () {
      var novo = prompt('Editar tarefa:', tasks[i].text);
      if (novo && novo.trim()) {
        tasks[i].text = novo.trim();
        save();
        render();
      }
    });

  // 3) Remover a tarefa (splice remove 1 item na posição i)
  // Como removemos pelo índice, os índices seguintes mudam — por isso renderizamos depois.
    removeBtn.addEventListener('click', function () {
      tasks.splice(i, 1);
      save();
      render();
    });

    list.appendChild(li);
  }
  updateCounter();
};

// Quando o formulário for enviado, adicionamos uma nova tarefa
// Passos:
//  - e.preventDefault() evita recarregar a página
//  - pegamos o texto, ignoramos se vier vazio
//  - colocamos a nova tarefa no início do array (unshift)
//  - salvamos e redesenhamos
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const value = input.value.trim();
  if (!value) return;
  tasks.unshift({ text: value, done: false });
  input.value = '';
  input.focus();
  save();
  render();
});

// Eventos por item são criados dentro de render()

// Remove apenas as tarefas que já estão concluídas
// Dica: filter cria um novo array mantendo apenas as que NÃO estão concluídas
clearDoneBtn.addEventListener('click', () => {
  tasks = tasks.filter(t => !t.done);
  save();
  render();
});

// Remove todas as tarefas (pedindo confirmação antes)
// confirm() retorna true/false, assim evitamos apagar por engano.
clearAllBtn.addEventListener('click', () => {
  if (!confirm('Tem certeza que deseja apagar todas as tarefas?')) return;
  tasks = [];
  save();
  render();
});

// Início: desenhamos a lista com o que estava salvo (se houver)
// Se for a primeira vez que abre a página, "tasks" estará vazio e a lista aparecerá vazia.
render();
/* Fim do arquivo app.js */
