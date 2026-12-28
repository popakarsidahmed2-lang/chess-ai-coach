(() => {
  const $ = id => document.getElementById(id);
  if (!window.Chess) { alert("Could not load chess.js. Check your internet connection."); return; }
  const game = new Chess();
  const files = "abcdefgh";
  const glyphs = {wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
  let selected = null, legal = [], engine = null, engineReady = false, lastEval = null, lastBest = "";
  let apiKey = "", tab = "play", review = [], reviewIndex = 0;
  const history = () => game.history({verbose:true});
  function render() {
    const board = game.board(), flipped = document.body.classList.contains("flipped");
    $("board").innerHTML = "";
    for (let r=0;r<8;r++) for(let c=0;c<8;c++) {
      const rank = flipped ? r : 7-r, file = flipped ? 7-c : c, sq = files[file]+(rank+1);
      const el = document.createElement("div"); el.className = "square "+(((rank+file)%2===0)?"light":"dark");
      if (selected===sq) el.classList.add("selected");
      if (legal.includes(sq)) el.classList.add("legal");
      const p=board[7-rank][file]; if(p){const span=document.createElement("span");span.className="piece";span.textContent=glyphs[p.color+p.type];el.appendChild(span);}
      el.addEventListener("click",()=>clickSquare(sq)); $("board").appendChild(el);
    }
    const h=history(); $("moves").innerHTML=h.length?h.map((m,i)=>`${i%2===0?`<span class="muted">${Math.floor(i/2)+1}.</span> `:` `}<span class="move ${i===h.length-1?"current":""}">${escapeHtml(m.san)}</span>`).join(""):"No moves yet.";
    if(game.isGameOver()) $("bestLine").textContent=game.isCheckmate()?"Checkmate.":game.isDraw()?"Draw.":"Game over.";
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function clickSquare(sq) {
    if(game.isGameOver() || (tab==="play" && game.turn()!=="w")) return;
    if(selected && legal.includes(sq)) {
      const from=selected; selected=null; legal=[];
      try { game.move({from,to:sq,promotion:"q"}); } catch(e) {}
      render(); updateEngine();
      if(tab==="play" && !game.isGameOver()) setTimeout(engineMove,180);
      return;
    }
    const piece=game.get(sq);
    if(piece && piece.color===game.turn()){selected=sq;legal=game.moves({square:sq,verbose:true}).map(m=>m.to);} else {selected=null;legal=[];}
    render();
  }
  function initEngine() {
    const status=$("engineStatus");
    try {
      const src="importScripts('https://cdn.jsdelivr.net/npm/stockfish@16.0.0/src/stockfish-16.0.0-lite-single.js');";
      const url=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));
      engine=new Worker(url); URL.revokeObjectURL(url);
      engine.onmessage=e=>{
        const line=String(e.data||"");
        if(line==="uciok"){engine.postMessage("isready");}
        if(line==="readyok"){engineReady=true;status.classList.add("ready");status.innerHTML="<i></i> Engine ready";updateEngine();}
        const cp=line.match(/\bscore cp (-?\d+)/), mate=line.match(/\bscore mate (-?\d+)/), bm=line.match(/\bbestmove ([a-h][1-8][a-h][1-8][qrbn]?)/);
        if(cp){lastEval=Number(cp[1])/100;showEval(lastEval);}
        if(mate){lastEval=Number(mate[1])>0?99:-99;showEval(lastEval);}
        if(bm){lastBest=bm[1];$("bestLine").textContent="Engine suggestion: "+lastBest;}
      };
      engine.onerror=()=>{status.innerHTML="<i></i> Engine unavailable";$("bestLine").textContent="Stockfish could not load. Check internet or try hosting the files over HTTPS.";};
      engine.postMessage("uci");
    } catch(e){status.textContent="Engine unavailable";}
  }
  function showEval(v){$("evalText").textContent=(v>0?"+":"")+v.toFixed(2);$("evalBar").style.width=Math.max(2,Math.min(98,50+v*5))+"%";}
  function updateEngine(){if(!engineReady)return;engine.postMessage("stop");engine.postMessage("position fen "+game.fen());engine.postMessage("go depth 12");}
  function engineMove(){
    if(!engineReady||game.isGameOver())return;
    engine.postMessage("stop");engine.postMessage("position fen "+game.fen());engine.postMessage("go depth "+$("difficulty").value);
    const handler=e=>{const m=String(e.data||"").match(/\bbestmove ([a-h][1-8][a-h][1-8][qrbn]?)/);if(m){engine.removeEventListener("message",handler);const u=m[1];try{game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]||"q"});render();updateEngine();}catch(err){}}};
    engine.addEventListener("message",handler);
  }
  function addBubble(text,who){const el=document.createElement("div");el.className="bubble "+who;el.textContent=text;$("chat").appendChild(el);$("chat").scrollTop=$("chat").scrollHeight;}
  async function askCoach(question){
    if(!question.trim())return; addBubble(question,"user"); $("question").value="";
    if(!apiKey){addBubble("Add your Gemini API key in the settings below before chatting.","coach");return;}
    const context=`Current position FEN: ${game.fen()}\nMoves played: ${game.history().join(" ")}\nGame status: ${game.isGameOver()?"finished":"in progress"}\nLatest engine evaluation: ${lastEval===null?"not available":lastEval}\nEngine suggestion (only reveal if user asks): ${lastBest||"not available"}`;
    addBubble("Thinking…","coach"); const pending=$("chat").lastChild;
    try{
      const res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({system_instruction:{parts:[{text:"You are a patient, practical chess coach. Explain ideas clearly for a beginner. Use the supplied position context. During a live game, do not reveal the engine's best move unless the user explicitly asks for it. Do not pretend you analyzed information that is not supplied."}]},contents:[{role:"user",parts:[{text:context+"\n\nQuestion: "+question}]}],generationConfig:{temperature:0.6}})});
      const data=await res.json(); if(!res.ok)throw new Error(data.error?.message||"Gemini request failed");
      pending.textContent=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"I couldn't generate a response.";
    }catch(e){pending.textContent="Coach error: "+e.message;}
  }
  $("chatForm").addEventListener("submit",e=>{e.preventDefault();askCoach($("question").value);});
  document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>askCoach(b.dataset.prompt)));
  $("saveKey").onclick=()=>{apiKey=$("apiKey").value.trim();$("keyStatus").textContent=apiKey?"Key ready for this tab":"No key entered";};
  $("newGame").onclick=()=>{game.reset();selected=null;legal=[];lastEval=null;lastBest="";$("evalText").textContent="Ready";$("bestLine").textContent="New game. Your move.";render();updateEngine();};
  $("undo").onclick=()=>{game.undo();if(tab==="play"&&game.turn()==="b")game.undo();selected=null;legal=[];render();updateEngine();};
  $("flip").onclick=()=>{document.body.classList.toggle("flipped");render();};
  $("copyPgn").onclick=async()=>{try{await navigator.clipboard.writeText(game.pgn());$("copyPgn").textContent="Copied";setTimeout(()=>$("copyPgn").textContent="Copy PGN",1200);}catch(e){$("copyPgn").textContent="Copy unavailable";}};
  $("loadPgn").onclick=()=>{const ok=game.loadPgn($("pgnInput").value);if(!ok){$("analysisOutput").textContent="Could not read that PGN. Check its format.";return;}selected=null;legal=[];tab="analysis";document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab==="analysis"));render();updateEngine();$("analysisOutput").textContent="PGN loaded. Use Analyze game to review each position.";};
  $("analyzeGame").onclick=async()=>{
    if(!game.history().length){$("analysisOutput").textContent="Load a PGN first.";return;}
    if(!engineReady){$("analysisOutput").textContent="Stockfish is not ready yet.";return;}
    $("analysisOutput").textContent="The current build can load and replay PGNs, but automated per-move accuracy scoring is not implemented yet. Ask the coach about the loaded game or a specific position.";
  };
  document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));});
  render();initEngine();
})();