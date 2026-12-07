(() => {
  "use strict";

  const app = document.querySelector("#app");
  const KEY = "archivo0212_progress_v2";
  const TOTAL = 6;
  const state = {
    step: Number(localStorage.getItem(KEY) || 0),
    hints: Number(localStorage.getItem(KEY + "_hints") || 0),
    solved: JSON.parse(localStorage.getItem(KEY + "_solved") || "[]"),
    sound: false
  };

  const stages = [
    { label: "INICIO", name: "Señal entrante" },
    { label: "FRAGMENTO 01", name: "La hora perdida" },
    { label: "FRAGMENTO 02", name: "Una elección" },
    { label: "FRAGMENTO 03", name: "Lo que quedó oculto" },
    { label: "FRAGMENTO 04", name: "La fecha" },
    { label: "FRAGMENTO 05", name: "La destinataria" },
    { label: "CIERRE", name: "El último archivo" }
  ];

  const hints = {
    1: ["No necesitas adivinar. Todos los datos están en el registro.", "Empieza a las 17:30. Hay seis bloques y cada uno dura doce minutos.", "6 × 12 = 72 minutos. Súmalos a las 17:30."],
    2: ["La respuesta no es un objeto. Es una acción.", "En el registro aparece una hora exacta: 18:42.", "Elige la opción que representa recibir una señal."],
    3: ["El archivo eliminado no desapareció del todo.", "Busca el elemento pequeño que parece una carpeta.", "Toca la papelera para recuperar la nota."],
    4: ["Los números están separados por una razón.", "No forman una operación: forman una fecha.", "Día 12, mes 02."],
    5: ["Ya tienes la fecha y el nombre del archivo.", "El código 0212 apunta al día y mes de alguien.", "La destinataria es Charlotte."]
  };

  function persist() {
    localStorage.setItem(KEY, String(state.step));
    localStorage.setItem(KEY + "_hints", String(state.hints));
    localStorage.setItem(KEY + "_solved", JSON.stringify(state.solved));
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[c]));
  }

  function shell(content, options = {}) {
    const step = Math.min(state.step, TOTAL);
    const progress = Math.round((step / TOTAL) * 100);
    return `
      <div class="site-shell">
        <header class="topbar">
          <a class="brand" href="#" data-action="home" aria-label="Volver al inicio"><span class="brand-mark">0212</span><span>ARCHIVO PERSONAL</span></a>
          <div class="top-meta">${state.step > 0 ? '<button class="back-toggle" data-action="back">← VOLVER</button>' : ""}<span class="live-dot"></span><span>CANAL PRIVADO</span><button class="sound-toggle" data-action="sound" aria-pressed="${state.sound}">${state.sound ? "SONIDO ON" : "SONIDO OFF"}</button></div>
        </header>
        <div class="progress-wrap" aria-label="Progreso del archivo">
          <div class="progress-copy"><span>RECUPERACIÓN</span><span>${progress}%</span></div>
          <div class="progress-track"><i style="width:${progress}%"></i></div>
        </div>
        <main class="main-layout">
          <aside class="side-rail">
            <div class="rail-top"><span class="eyebrow">ÍNDICE DE ARCHIVO</span><span class="rail-code">A—0212</span></div>
            <div class="rail-list">
              ${stages.map((s, i) => `<div class="rail-item ${i === step ? "active" : ""} ${state.solved.includes(i) ? "done" : ""}"><span class="rail-index">${String(i).padStart(2,"0")}</span><span><small>${s.label}</small><b>${s.name}</b></span><i>${state.solved.includes(i) ? "✓" : "·"}</i></div>`).join("")}
            </div>
            <div class="rail-foot"><span>ESTADO DEL SISTEMA</span><b><i class="live-dot"></i> ESTABLE</b></div>
          </aside>
          <section class="content-panel ${options.className || ""}">
            <div class="panel-top"><span class="eyebrow">${options.kicker || "ARCHIVO 0212 // RECUPERACIÓN"}</span><span class="panel-counter">${String(Math.min(step, TOTAL)).padStart(2,"0")} / 06</span></div>
            ${content}
          </section>
        </main>
        <footer class="footer"><span>NO TODO LO QUE SE PIERDE DESAPARECE.</span><span>EST. 0212 <b>•</b> ${new Date().getFullYear()}</span></footer>
      </div>`;
  }

  function button(label, action, cls = "button-primary") {
    return `<button class="${cls}" data-action="${action}">${label}<span aria-hidden="true">↗</span></button>`;
  }

  function hintBlock(step) {
    const count = Math.min(state.hints, 3);
    return `
      <div class="hint-area">
        <button class="hint-trigger" data-action="hint"><span>?</span> NECESITO UNA PISTA <i> ${count}/3 </i></button>
        <div class="hint-text" id="hint-text">${count ? escapeHTML(hints[step][count - 1]) : "Las pistas se revelan poco a poco. No hay prisa."}</div>
      </div>`;
  }

  function renderIntro() {
    state.step = 0;
    app.innerHTML = shell(`
      <div class="signal-line"><span class="signal-pulse"></span> SEÑAL DETECTADA <span class="signal-time">00:21:12</span></div>
      <h1 class="hero-title">Hay algo<br><em>que quedó</em><br>sin abrir.</h1>
      <p class="lead">Un archivo incompleto apareció en el sistema. No tiene remitente, no tiene explicación y parece haber sido preparado para una sola persona.</p>
      <div class="terminal-card">
        <div class="terminal-head"><span><i></i><i></i><i></i></span><b>RECOVERY_LOG.TXT</b><small>LECTURA PARCIAL</small></div>
        <div class="terminal-body"><p><span>01</span> Se detectaron fragmentos de una historia.</p><p><span>02</span> Algunos datos fueron ocultados.</p><p><span>03</span> La última parte sigue esperando.</p><div class="terminal-cursor">_</div></div>
      </div>
      <div class="intro-actions">${button("INICIAR RECUPERACIÓN", "start")}<span class="micro-note">TIEMPO ESTIMADO: EL QUE QUIERAS TOMARTE</span></div>
      <p class="tiny-note">No necesitas conocimientos técnicos. Solo observar.</p>
    `, {className:"intro-panel", kicker:"CONEXIÓN ESTABLECIDA"});
    typeIn();
  }

  function typeIn() {
    const title = document.querySelector(".hero-title");
    if (!title || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    title.classList.add("title-ready");
  }

  function renderOne() {
    app.innerHTML = shell(`
      <div class="chapter-number">01 <span>—</span> REGISTRO DE TIEMPO</div>
      <h1 class="page-title">La hora<br><em>perdida.</em></h1>
      <p class="body-copy">El registro comenzó a guardarse, pero se interrumpió antes de completar la última marca. Los bloques recuperados siguen intactos.</p>
      <div class="data-card">
        <div class="data-card-head"><span>REGISTRO_01.DAT</span><span class="tag">PARCIAL</span></div>
        <div class="data-grid"><div><small>INICIO</small><b>17:30</b></div><div><small>BLOQUES</small><b>06</b></div><div><small>POR BLOQUE</small><b>12 MIN</b></div></div>
        <div class="question-block"><small>PREGUNTA 01</small><p>¿A qué hora apareció el siguiente registro?</p><div class="answer-row"><input id="answer-time" inputmode="numeric" maxlength="5" placeholder="HH:MM" aria-label="Respuesta en formato horas y minutos"><button class="button-primary compact" data-action="check-time">COMPROBAR <span>↗</span></button></div><div class="feedback" id="feedback" role="status"></div></div>
      </div>
      ${hintBlock(1)}
    `, {kicker:"FRAGMENTO 01 // DATOS PARCIALES"});
  }

  function renderTwo() {
    const choices = [
      ["LEER","16:20","wrong"], ["ESCRIBIR","19:10","wrong"],
      ["ESCUCHAR","18:42","right"], ["DORMIR","23:51","wrong"]
    ];
    app.innerHTML = shell(`
      <div class="chapter-number">02 <span>—</span> DECISIÓN DE RUTA</div>
      <h1 class="page-title">Una señal<br><em>entre cuatro.</em></h1>
      <p class="body-copy">A las <strong>18:42</strong> ocurrió algo. El registro no guardó una descripción, solo cuatro acciones posibles.</p>
      <div class="choice-grid">${choices.map(([a,b]) => `<button class="choice-card" data-action="choose" data-value="${a}"><span class="choice-symbol">${a === "ESCUCHAR" ? "◖" : a === "LEER" ? "▤" : a === "ESCRIBIR" ? "／" : "◌"}</span><span><b>${a}</b><small>${b}</small></span><i>↗</i></button>`).join("")}</div>
      <div class="feedback" id="feedback" role="status"></div>
      ${hintBlock(2)}
    `, {kicker:"FRAGMENTO 02 // TRANSMISIÓN"});
  }

  function renderThree() {
    app.innerHTML = shell(`
      <div class="chapter-number">03 <span>—</span> OBJETO RECUPERADO</div>
      <h1 class="page-title">Lo que quedó<br><em>oculto.</em></h1>
      <p class="body-copy">La transmisión termina con una frase incompleta: <strong>“Lo dejé donde nadie mira”.</strong> El sistema encontró un escritorio antiguo. Hay un único elemento que no encaja.</p>
      <div class="desktop-card">
        <div class="desktop-bar"><span>ESCRITORIO / USUARIO</span><span>3 ELEMENTOS</span></div>
        <div class="desktop-icons">
          <div class="desktop-icon"><span class="folder-icon">▰</span><small>DOCUMENTOS</small></div>
          <div class="desktop-icon"><span class="folder-icon">▰</span><small>IMÁGENES</small></div>
          <button class="desktop-icon trash" data-action="recover"><span class="trash-icon">▤</span><small>PAPELERA</small><i>1</i></button>
        </div>
        <div class="desktop-status">1 ELEMENTO PENDIENTE DE RECUPERACIÓN</div>
      </div>
      <div class="feedback" id="feedback" role="status"></div>
      ${hintBlock(3)}
    `, {kicker:"FRAGMENTO 03 // ARCHIVO ELIMINADO"});
  }

  function renderFour() {
    app.innerHTML = shell(`
      <div class="chapter-number">04 <span>—</span> NOTA RECUPERADA</div>
      <h1 class="page-title">No leas los<br><em>números.</em></h1>
      <p class="body-copy">La papelera contenía una nota. No hay una contraseña ni una operación matemática. Solo dos números separados, colocados uno debajo del otro.</p>
      <div class="note-card">
        <div class="note-head"><span>NOTA_FINAL.TXT</span><span>RECUPERADA ✓</span></div>
        <div class="note-paper"><span class="note-date">SIN FECHA</span><p>Hay cosas que uno guarda<br>sin saber muy bien por qué.</p><div class="stacked-date"><b>12</b><b>02</b></div><p class="note-end">Todavía no.<br>No leas los números.<br><em>Mira dónde están.</em></p></div>
      </div>
      <div class="question-block standalone"><small>PREGUNTA 04</small><p>¿Qué fecha forman los números?</p><div class="answer-row"><input id="answer-date" inputmode="numeric" maxlength="5" placeholder="DD/MM" aria-label="Fecha en formato día y mes"><button class="button-primary compact" data-action="check-date">COMPROBAR <span>↗</span></button></div><div class="feedback" id="feedback" role="status"></div></div>
      ${hintBlock(4)}
    `, {kicker:"FRAGMENTO 04 // PATRÓN"});
  }

  function renderFive() {
    app.innerHTML = shell(`
      <div class="chapter-number">05 <span>—</span> IDENTIFICACIÓN</div>
      <h1 class="page-title">La pieza que<br><em>faltaba.</em></h1>
      <p class="body-copy">Ya tienes la hora, la señal y la fecha. No hace falta buscar más lejos: el nombre del archivo siempre estuvo en la primera pantalla.</p>
      <div class="identity-card">
        <div class="identity-top"><span>COINCIDENCIA DE ARCHIVO</span><span class="tag">3/3 DATOS</span></div>
        <div class="identity-row"><small>HORA</small><b>18:42</b><i>✓</i></div>
        <div class="identity-row"><small>ACCIÓN</small><b>ESCUCHAR</b><i>✓</i></div>
        <div class="identity-row"><small>FECHA</small><b>12 / 02</b><i>✓</i></div>
        <div class="identity-target"><small>DESTINATARIA DETECTADA</small><strong>CHARLOTTE<span>.</span></strong></div>
      </div>
      <p class="body-copy closing-copy">Ahora el nombre 0212 tiene sentido. Pero todavía falta saber quién preparó todo esto.</p>
      ${button("REVELAR REMITENTE", "reveal")}
      ${hintBlock(5)}
    `, {kicker:"FRAGMENTO 05 // IDENTIDAD"});
  }

  function renderReveal() {
    app.innerHTML = shell(`
      <div class="chapter-number">06 <span>—</span> REMITENTE IDENTIFICADO</div>
      <div class="reveal-mark">L<span>.</span></div>
      <h1 class="page-title">No era un<br><em>archivo perdido.</em></h1>
      <p class="body-copy">Era una forma de dejar algo preparado. Cada pista, cada fragmento y cada detalle estaban ahí por una razón.</p>
      <div class="sender-card"><small>ARCHIVO CREADO POR</small><strong>LUIS BARRETO</strong><span>IDENTIDAD CONFIRMADA ✓</span></div>
      <p class="body-copy">Y si llegaste hasta aquí, ya sabes que esto no era una prueba cualquiera.</p>
      ${button("ABRIR EL ÚLTIMO ARCHIVO", "last")}
      <button class="text-button" data-action="restart">VOLVER A RECORRER EL ARCHIVO</button>
    `, {kicker:"CIERRE // REMITENTE"});
  }

  function renderLast() {
    app.innerHTML = shell(`
      <div class="chapter-number">ARCHIVO FINAL <span>—</span> SOLO PARA TI</div>
      <h1 class="page-title">Una última<br><em>puerta.</em></h1>
      <p class="body-copy">Este archivo no se abre con una fecha cualquiera. La pista está en quien estuvo detrás de todo el recorrido.</p>
      <div class="lock-card"><div class="lock-symbol">⌑</div><small>MENSAJE_PERSONAL.DAT</small><p>Introduce la fecha de nacimiento del remitente para desbloquear el mensaje.</p><div class="answer-row"><input id="answer-lock" inputmode="numeric" maxlength="10" placeholder="DD/MM/AAAA" aria-label="Fecha de nacimiento del remitente"><button class="button-primary compact" data-action="unlock">ABRIR <span>↗</span></button></div><div class="feedback" id="feedback" role="status"></div></div>
      <button class="text-button" data-action="restart">REINICIAR RECORRIDO</button>
    `, {kicker:"ARCHIVO FINAL // CIFRADO"});
  }

  function renderMessage() {
    app.innerHTML = shell(`
      <div class="final-screen">
        <div class="final-orbit"><span>0212</span><i></i></div>
        <div class="chapter-number">IDENTIDAD CONFIRMADA // ACCESO CONCEDIDO</div>
        <h1 class="final-title">Para<br><em>Charlotte.</em></h1>
        <div class="letter-card">
          <div class="letter-top"><span>UNA NOTA DE LUIS</span><span>♡</span></div>
          <p>Si llegaste hasta aquí, gracias por tomarte el tiempo de descubrir cada parte.</p>
          <p>No quería hacer una página cualquiera ni dejar un mensaje de la forma de siempre. Quería crear algo que pudieras explorar, que tuviera pequeños detalles y que al final te sacara una sonrisa.</p>
          <p>No hay ninguna respuesta que tengas que dar. Solo quería que supieras que esto lo hice pensando en ti.</p>
          <div class="signature">— Luis</div>
        </div>
        <p class="final-footnote">FIN DEL ARCHIVO <span>·</span> 0212</p>
        <button class="text-button" data-action="restart">VOLVER AL INICIO</button>
      </div>
    `, {className:"final-panel", kicker:"MENSAJE DESBLOQUEADO"});
  }

  function mark(step) {
    if (!state.solved.includes(step)) state.solved.push(step);
    state.hints = 0;
    state.step = step + 1;
    persist();
  }

  function feedback(message, good = false) {
    const el = document.querySelector("#feedback");
    if (el) {
      el.textContent = message;
      el.className = "feedback " + (good ? "success" : "error");
    }
  }

  function go(step) {
    state.step = step;
    state.hints = 0;
    persist();
    render();
  }

  function render() {
    if (state.step <= 0) renderIntro();
    else if (state.step === 1) renderOne();
    else if (state.step === 2) renderTwo();
    else if (state.step === 3) renderThree();
    else if (state.step === 4) renderFour();
    else if (state.step === 5) renderFive();
    else if (state.step === 6) renderReveal();
    else if (state.step === 7) renderLast();
    else renderMessage();
  }

  let audioContext;
  function toggleSound() {
    state.sound = !state.sound;
    if (state.sound) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) throw new Error("Audio no disponible");
        audioContext = audioContext || new AudioCtx();
        if (audioContext.state === "suspended") audioContext.resume();
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(174.61, audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(261.63, audioContext.currentTime + .7);
        gain.gain.setValueAtTime(.0001, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(.035, audioContext.currentTime + .08);
        gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + 1.2);
        osc.connect(gain).connect(audioContext.destination);
        osc.start();
        osc.stop(audioContext.currentTime + 1.25);
      } catch (e) { state.sound = false; }
    }
    const b = document.querySelector(".sound-toggle");
    if (b) { b.textContent = state.sound ? "SONIDO ON" : "SONIDO OFF"; b.setAttribute("aria-pressed", String(state.sound)); }
  }

  app.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;

    if (action === "home") { event.preventDefault(); go(0); }
    if (action === "back") { go(Math.max(0, state.step - 1)); }
    if (action === "start") { mark(0); render(); }
    if (action === "sound") toggleSound();
    if (action === "hint") {
      const max = (hints[state.step] || []).length;
      state.hints = Math.min(state.hints + 1, max);
      persist();
      const hint = document.querySelector("#hint-text");
      const trigger = document.querySelector(".hint-trigger i");
      if (hint) hint.textContent = hints[state.step][state.hints - 1];
      if (trigger) trigger.textContent = state.hints + "/3";
    }
    if (action === "check-time") {
      const value = document.querySelector("#answer-time")?.value.trim();
      if (value === "18:42") { mark(1); render(); }
      else feedback("Ese dato no coincide. Revisa el intervalo entre bloques.");
    }
    if (action === "choose") {
      if (target.dataset.value === "ESCUCHAR") { mark(2); render(); }
      else feedback("La señal no coincide con esa acción. Inténtalo otra vez.");
    }
    if (action === "recover") { mark(3); render(); }
    if (action === "check-date") {
      const value = document.querySelector("#answer-date")?.value.trim().replace("-", "/");
      if (value === "12/02" || value === "12/2") { mark(4); render(); }
      else feedback("No es una operación. Observa el orden de los números.");
    }
    if (action === "reveal") { mark(5); render(); }
    if (action === "last") { go(7); }
    if (action === "unlock") {
      const value = document.querySelector("#answer-lock")?.value.trim();
      if (value === "11/06/2006" || value === "11-06-2006") { go(8); }
      else feedback("La fecha no abre este archivo. Busca la pista en el remitente.");
    }
    if (action === "restart") {
      localStorage.removeItem(KEY); localStorage.removeItem(KEY + "_hints"); localStorage.removeItem(KEY + "_solved");
      state.step = 0; state.hints = 0; state.solved = []; render();
    }
  });

  app.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    const id = event.target.id;
    if (id === "answer-time") document.querySelector('[data-action="check-time"]')?.click();
    if (id === "answer-date") document.querySelector('[data-action="check-date"]')?.click();
    if (id === "answer-lock") document.querySelector('[data-action="unlock"]')?.click();
  });

  render();
})();