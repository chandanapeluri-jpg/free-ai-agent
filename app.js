const $ = (id) => document.getElementById(id);
let apiUrl = localStorage.getItem("agent_api") || "http://localhost:8000";
let provider = localStorage.getItem("agent_provider") || "ollama";
let history = JSON.parse(localStorage.getItem("agent_history") || "[]");
let busy = false;

$("apiUrl").value = apiUrl; $("provider").value = provider;
function saveHistory(){localStorage.setItem("agent_history",JSON.stringify(history.slice(-40)));}
function addMessage(role, content, persist=true){
  $("welcome")?.remove();
  const row=document.createElement("div"); row.className="message "+role;
  const avatar=document.createElement("div"); avatar.className="avatar"; avatar.textContent=role==="user"?"You":"✦";
  const body=document.createElement("div"); body.className="message-content";
  const p=document.createElement("p"); p.textContent=content; body.appendChild(p);
  row.append(avatar,body); $("chat").appendChild(row); $("chat").scrollTop=$("chat").scrollHeight;
  if(persist){history.push({role,content});saveHistory();}
  return row;
}
function renderHistory(){
  if(!history.length)return;
  $("welcome")?.remove();
  history.forEach(m=>addMessage(m.role,m.content,false));
}
async function checkHealth(){
  try{const r=await fetch(apiUrl+"/api/health");if(!r.ok)throw Error();$("status").textContent="Backend connected";$("status").className="status ok";}
  catch{$("status").textContent="Backend offline";$("status").className="status bad";}
}
async function sendMessage(text){
  if(busy||!text.trim())return;
  busy=true;$("send").disabled=true;addMessage("user",text);
  const pending=addMessage("assistant","Thinking…",false);
  try{
    const r=await fetch(apiUrl+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({messages:history,provider})});
    const data=await r.json();if(!r.ok)throw Error(data.detail||"Request failed");
    pending.querySelector(".message-content p").textContent=data.reply||"(No response)";
    history.push({role:"assistant",content:data.reply||"(No response)"});saveHistory();
  }catch(e){pending.classList.add("error");pending.querySelector(".message-content p").textContent="Error: "+e.message+"\n\nCheck that the backend is running and your selected AI provider is ready.";}
  finally{busy=false;$("send").disabled=false;$("prompt").focus();$("chat").scrollTop=$("chat").scrollHeight;}
}
$("composer").addEventListener("submit",e=>{e.preventDefault();const v=$("prompt").value.trim();if(!v)return;$("prompt").value="";$("prompt").style.height="auto";sendMessage(v);});
$("prompt").addEventListener("input",()=>{$("prompt").style.height="auto";$("prompt").style.height=Math.min($("prompt").scrollHeight,180)+"px";});
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.textContent)));
$("newChat").addEventListener("click",()=>{history=[];saveHistory();$("chat").innerHTML='<div class="welcome" id="welcome"><div class="welcome-icon">✦</div><h1>What can I help with?</h1><p>Ask a question, solve a problem, or use one of the built-in tools.</p><div class="suggestions"><button class="suggestion">Explain a difficult topic in simple words</button><button class="suggestion">Help me plan my study schedule</button></div></div>';document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>sendMessage(b.textContent)));$("sidebar").classList.remove("open");});
$("settingsOpen").onclick=()=>$("settings").classList.remove("hidden");
$("settingsClose").onclick=()=>$("settings").classList.add("hidden");
$("saveSettings").onclick=()=>{apiUrl=$("apiUrl").value.trim().replace(/\/$/,"");provider=$("provider").value;localStorage.setItem("agent_api",apiUrl);localStorage.setItem("agent_provider",provider);$("settings").classList.add("hidden");checkHealth();};
$("menuToggle").onclick=()=>$("sidebar").classList.toggle("open");
document.querySelector(".sidebar").id="sidebar";
document.querySelectorAll(".tool-link").forEach(b=>b.addEventListener("click",async()=>{
  const name=b.dataset.tool;let args={};
  if(name==="calculator"){const expression=prompt("Enter an arithmetic expression (example: 12*(8+2)):");if(!expression)return;args={expression};}
  if(name==="web_search"){const query=prompt("What should I search for?");if(!query)return;args={query};}
  try{const r=await fetch(apiUrl+"/api/tool",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,arguments:args})});const d=await r.json();if(!r.ok)throw Error(d.detail);addMessage("assistant",JSON.stringify(d,null,2));}
  catch(e){addMessage("assistant","Tool error: "+e.message);}
}));
renderHistory();checkHealth();setInterval(checkHealth,15000);
